"""Crystal slime, round 2 (Dec 4, Isaac: "I like the shard halo and the amethyst crest... combine those two and make the
upper half of the slime crystallic, like as if quartz were starting to grow out of it. I want the bottom half to be slime
and the top half to be a crystal, and I want it to perfectly phase into each other").
Kept OUT of the game folder on purpose: the Crystal form is a secret (anything in slime-time/ can be downloaded).
How the phase works: one body, shaded twice (smooth jelly, and cut facets). Going up, the facets' shading, their lit
edges and the crystal colours fade in over a wide band with an uneven, grown edge, so there is no line anywhere.
   python3 crystal_round2.py out.png"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from crystal_concepts import (W, H, BASE, XX, YY, LIGHT, ramp, sample, blob, facets, Art, sparkle, shard, eyes, mouth,
                              ground_shadow)

SCALE = 4
CX = W // 2
SHADOW = True


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def value_noise(seed, cell):
    """smooth noise 0..1 over the canvas (for an uneven grown edge)"""
    rng = np.random.default_rng(seed)
    g = rng.random((H // cell + 3, W // cell + 3))
    big = ndi.zoom(g, cell, order=3)[:H, :W]
    return (big - big.min()) / (big.max() - big.min() + 1e-9)


def phased(art, mask, GEL, CRY, cx, top, h, band=(0.38, 0.62), rough=0.22, seed=1, veins=False, n=46, glow=None):
    """the body: jelly below, crystal above, phasing through `band` (0 = top .. 1 = ground) with an uneven edge"""
    y = np.clip((YY - top) / h, 0, 1)
    noise = value_noise(seed, 7)
    edge = y + (noise - 0.5) * rough * 2
    if veins:   # crystal creeping down in veins first
        v = value_noise(seed + 9, 4)
        edge = edge - np.clip(v - 0.6, 0, 1) * 0.9
    wgt = 1 - smoothstep(band[0], band[1], edge)       # 1 = crystal, 0 = jelly
    wgt = np.where(mask, wgt, 0)
    # jelly: a smooth dome normal, soft and glossy
    w = max(1, (np.nonzero(mask)[1].max() - np.nonzero(mask)[1].min()) / 2)
    nx = (XX - cx) / (w * 1.15); ny = (YY - (top + h * 0.55)) / (h * 1.1) - 0.15
    nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0.05, 1))
    N = np.stack([nx, ny, nz], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    smooth = (N @ LIGHT) * 0.5 + 0.5
    lab, fsh, fedge = facets(mask, n, seed, cx, top + h * 0.5)
    shade = smooth * (1 - wgt) + fsh * wgt                # facets sharpen in as it goes up
    gcol = sample(GEL, smooth ** 1.2)
    ccol = sample(CRY, np.clip(shade, 0, 1) ** 1.5)
    col = gcol * (1 - wgt[..., None]) + ccol * wgt[..., None]
    yy = np.clip((YY - top) / h, 0, 1)
    col = col * (1 - 0.12 * yy[..., None] ** 2)
    # see-through jelly: lighter in its depth, like light passing through it
    d = ndi.distance_transform_edt(mask); dn = np.clip(d / max(1, d.max()), 0, 1)
    col = col * (1 - 0.25 * (dn * (1 - wgt))[..., None]) + np.array((235, 248, 255), float) * 0.25 * (dn * (1 - wgt))[..., None]
    if glow is not None:
        g = np.exp(-(((XX - cx) / 15) ** 2 + ((YY - top - h * 0.45) / 11) ** 2)) * wgt
        col = col * (1 - 0.5 * g[..., None]) + np.array(glow, float) * 0.5 * g[..., None]
    art.paint(mask, col)
    # facet edges, only as strong as the crystal is there
    art.paint(fedge & mask & (fsh > 0.45), CRY[-1], 0)
    lit = (fedge & mask).astype(float) * wgt
    art.rgb = art.rgb * (1 - 0.55 * lit[..., None] * (fsh > 0.45)[..., None]) + CRY[-1] * 0.55 * lit[..., None] * (fsh > 0.45)[..., None]
    art.rgb = art.rgb * (1 - 0.45 * lit[..., None] * (fsh <= 0.45)[..., None]) + CRY[1] * 0.45 * lit[..., None] * (fsh <= 0.45)[..., None]
    # tiny sparkle glints only on the crystal part
    rng = np.random.default_rng(seed + 3)
    ys, xs = np.nonzero(mask & (wgt > 0.75))
    for i in rng.choice(len(xs), min(6, len(xs)), replace=False): art.put(xs[i], ys[i], (255, 255, 255), 0.9)
    # jelly gloss: the wet crescent low on the left (the slime half), and a bubble or two
    gx, gy = cx - w * 0.55, top + h * 0.66
    g1 = (((XX - gx) / (w * 0.22)) ** 2 + ((YY - gy) / (h * 0.12)) ** 2 <= 1) & mask
    g2 = (((XX - gx - 1.5) / (w * 0.22)) ** 2 + ((YY - gy - 1.5) / (h * 0.12)) ** 2 <= 1)
    art.paint(g1 & ~g2 & (wgt < 0.5), (255, 255, 255), 0.75)
    for bx, by, br in ((cx + w * 0.55, top + h * 0.78, 1.6), (cx + w * 0.4, top + h * 0.9, 1.0)):
        bm = ((XX - bx) ** 2 + (YY - by) ** 2 <= br ** 2) & mask
        art.paint(bm, GEL[-1], 0.6)
    rim = mask & ~ndi.binary_erosion(mask, iterations=1)
    art.paint(rim & (XX > cx + 3), GEL[-2], 0.7)
    return wgt


def crown(art, cx, top, CRY, edge, spec):
    """the crest: quartz points growing up out of the crystal top, their roots buried in it (drawn first, body after)"""
    from crystal_concepts import spire
    for dx, hh, ww, ln in spec:
        spire(art, cx + dx, top + 9 + abs(dx) * 0.22, hh, ww, CRY, edge, ln)


def grow_sprouts(art, mask, CRY, edge, top, h, n, seed):
    """small quartz points pushing out of the upper body, leaning outward, away from the face"""
    from crystal_concepts import spire
    rng = np.random.default_rng(seed + 77)
    rim = mask & ~ndi.binary_erosion(mask, iterations=1) & (YY < top + h * 0.42)
    ys, xs = np.nonzero(rim)
    if not len(xs): return
    for i in rng.choice(len(xs), min(n, len(xs)), replace=False):
        x, y = xs[i], ys[i]
        if abs(x - CX) < 7: continue
        lean = -0.55 if x < CX else 0.55
        spire(art, x - lean * 2, y + 4, rng.uniform(6, 11), rng.uniform(2, 3), CRY, edge, lean)


def halo(art, cx, cy, R, rx, ry, n, front, size=4, tilt=0.0):
    for i in range(n):
        ang = i / n * 2 * math.pi + 0.3
        x, y = cx + math.cos(ang) * rx, cy + math.sin(ang) * ry + math.cos(ang) * tilt
        if (math.sin(ang) >= 0) == front:
            shard(art, x, y, size + (i % 2), 1.35 + 0.25 * math.cos(ang), R, (40, 30, 80))


def build(GEL, CRY, SH, edge, *, w=33, h=58, band=(0.36, 0.62), rough=0.22, seed=1, veins=False, crest=None,
          halo_at=0.76, halo_r=(42, 9), halo_n=8, halo_tilt=0.0, glow=None, face="line", star=False, eye_col=(24, 18, 40), sprouts=0):
    a = Art()
    if SHADOW: ground_shadow(a, CX, w)
    m = blob(CX, w, h); ys, xs = np.nonzero(m); top = ys.min(); hh = BASE - top
    hy = top + hh * halo_at
    halo(a, CX, hy, SH, halo_r[0], halo_r[1], halo_n, front=False, tilt=halo_tilt)
    if crest: crown(a, CX, top, CRY, edge, crest)
    body = Art(); phased(body, m, GEL, CRY, CX, top, hh, band, rough, seed, veins, glow=glow)
    a.paint(m, body.rgb)
    if sprouts: grow_sprouts(a, m, CRY, edge, top, hh, sprouts, seed)
    a.outline(edge)
    ey = top + hh * 0.55
    eyes(a, CX, ey, 22, 6, 4, col=eye_col, glint=(170, 140, 255) if not star else None, star=star)
    mouth(a, CX, ey + 10, face, eye_col)
    halo(a, CX, hy, SH, halo_r[0], halo_r[1], halo_n, front=True, tilt=halo_tilt)
    return a


GEL_CLEAR = ramp("#24507e", "#3f88c8", "#78bcec", "#b2deff", "#e0f4ff", "#ffffff")
CRY_QUARTZ = ramp("#3a4a6e", "#6f86b5", "#a9c3ea", "#d8ecff", "#f4fbff", "#ffffff")
CRY_AME = ramp("#2b1640", "#5a2d86", "#8a52c4", "#b98ae8", "#e2c8ff", "#fbf2ff")
CRY_LILAC = ramp("#3a2a64", "#6a58a8", "#a08ad8", "#cdbcf4", "#ece4ff", "#ffffff")
SH_CLEAR = ramp("#3a4c7a", "#7093d0", "#b4d4ff", "#e8f4ff", "#ffffff")
SH_AME = ramp("#3a1a5a", "#7a4ab8", "#b48ae8", "#e8d4ff", "#ffffff")
CREST_A = [(-14, 12, 3, 0.25), (-6, 18, 3.5, 0.08), (2, 22, 4, -0.02), (10, 16, 3.5, -0.12), (17, 10, 3, -0.3)]
CREST_B = [(-10, 14, 3.5, 0.2), (-2, 24, 4.5, 0.02), (7, 17, 3.5, -0.14), (14, 9, 2.5, -0.32)]
CREST_C = [(-16, 9, 2.5, 0.4), (-9, 15, 3, 0.18), (-1, 26, 4.5, 0.0), (7, 19, 3.5, -0.1), (14, 13, 3, -0.25), (19, 7, 2.5, -0.45)]

V = [
    ("A. Clear Quartz", "clear jelly growing into clear quartz",
     lambda: build(GEL_CLEAR, CRY_QUARTZ, SH_CLEAR, (40, 52, 92), crest=CREST_A, seed=3, glow=(230, 245, 255))),
    ("B. Amethyst Rising", "clear jelly turning amethyst on top",
     lambda: build(GEL_CLEAR, CRY_AME, SH_AME, (40, 22, 70), crest=CREST_A, seed=11, glow=(220, 170, 255))),
    ("C. Creeping Veins", "amethyst creeping down in veins",
     lambda: build(GEL_CLEAR, CRY_AME, SH_AME, (40, 22, 70), crest=CREST_B, seed=5, veins=True, band=(0.3, 0.66), rough=0.3, glow=(220, 170, 255))),
    ("D. Crowned Halo", "the shard ring floats round its crest",
     lambda: build(GEL_CLEAR, CRY_LILAC, SH_CLEAR, (40, 32, 80), crest=CREST_A, seed=8, halo_at=0.05, halo_r=(26, 7), halo_n=9, glow=(240, 230, 255))),
    ("E. Tall Crest", "a taller, wilder crest",
     lambda: build(GEL_CLEAR, CRY_AME, SH_CLEAR, (40, 22, 70), crest=CREST_C, seed=21, band=(0.4, 0.66), glow=(220, 170, 255))),
    ("F. Starlit Quartz", "lilac quartz, star eyes, tilted ring",
     lambda: build(GEL_CLEAR, CRY_LILAC, SH_AME, (40, 32, 80), crest=CREST_B, seed=29, halo_tilt=4.0, star=True, eye_col=(60, 40, 120), face="dot", glow=(255, 240, 255))),
]


def sheet(path):
    cols, rows = 3, 2
    cw, ch = W * SCALE, H * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, rows * ch + 110), (24, 26, 40)); d = ImageDraw.Draw(out)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
        ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 32)
    except Exception:
        f1 = f2 = ft = ImageFont.load_default()
    d.text((out.width // 2, 34), "Crystal round 2: slime below, quartz growing out on top, crest + shard halo", fill=(235, 240, 255), font=ft, anchor="mm")
    for i, (name, says, fn) in enumerate(V):
        cx, cy = 20 + (i % cols) * cw, 80 + (i // cols) * ch
        out.paste(Image.new("RGB", (cw - 12, ch - 12), (34, 38, 58)), (cx + 6, cy + 6))
        img = fn().image().resize((W * SCALE, H * SCALE), Image.NEAREST); out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + H * SCALE + 6), name, fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + H * SCALE + 38), says, fill=(170, 180, 210), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__" and not (len(sys.argv) > 2 and sys.argv[2] == "grid"):
    sheet(sys.argv[1] if len(sys.argv) > 1 else "crystal_round2.png")


# ---------------------------------------------------------------- round 3: every form, in every colour
COLOURS = {
    "Amethyst":     (ramp("#2b1640", "#5a2d86", "#8a52c4", "#b98ae8", "#e2c8ff", "#fbf2ff"), ramp("#3a1a5a", "#7a4ab8", "#b48ae8", "#e8d4ff", "#ffffff"), (40, 22, 70), (220, 170, 255)),
    "Clear Quartz": (ramp("#3a4a6e", "#6f86b5", "#a9c3ea", "#d8ecff", "#f4fbff", "#ffffff"), ramp("#3a4c7a", "#7093d0", "#b4d4ff", "#e8f4ff", "#ffffff"), (40, 52, 92), (230, 245, 255)),
    "Rose Quartz":  (ramp("#5c2a3c", "#9c4f6a", "#d4889f", "#f2b9c8", "#ffe2ea", "#fff7f9"), ramp("#6a2a44", "#b0607e", "#e8a4b8", "#ffd8e4", "#ffffff"), (70, 26, 46), (255, 220, 232)),
    "Citrine":      (ramp("#4a2a04", "#8a5409", "#c98a16", "#f0bf3c", "#ffe7a0", "#fffbe8"), ramp("#5a3606", "#a8700e", "#e8b030", "#ffe49a", "#ffffff"), (60, 34, 4), (255, 236, 170)),
    "Emerald":      (ramp("#04301f", "#0b5c3a", "#16955c", "#3fcf86", "#9cf2c3", "#ecfff4"), ramp("#06402a", "#12784a", "#38c07a", "#a0f0c8", "#ffffff"), (4, 34, 22), (190, 255, 220)),
    "Sapphire":     (ramp("#0b1a4a", "#14307f", "#2457c0", "#4f8be8", "#9cc6ff", "#e6f2ff"), ramp("#0e2260", "#2050b0", "#4f8be8", "#b0d4ff", "#ffffff"), (8, 14, 44), (140, 190, 255)),
}
FORMS = {
    "A": dict(crest=CREST_A, seed=3, sprouts=6),
    "B": dict(crest=CREST_A, seed=11, sprouts=7),
    "C": dict(crest=CREST_B, seed=5, veins=True, band=(0.3, 0.66), rough=0.3, sprouts=6),
    "D": dict(crest=CREST_A, seed=8, halo_at=0.05, halo_r=(26, 7), halo_n=9, sprouts=6),
    "E": dict(crest=CREST_C, seed=21, band=(0.4, 0.66), sprouts=8),
    "F": dict(crest=CREST_B, seed=29, halo_tilt=4.0, star=True, face="dot", sprouts=7),
}
FORM_NAMES = {"A": "Pure", "B": "Rising", "C": "Veined", "D": "Crowned", "E": "Tall Crest", "F": "Starlit"}


def crystal(form, colour):
    CRY, SH, edge, glow = COLOURS[colour]
    kw = dict(FORMS[form]); star = kw.get("star")
    return build(GEL_CLEAR, CRY, SH, edge, glow=glow, eye_col=(60, 40, 120) if star else (24, 18, 40), **kw)


def grid(path, scale=2):
    cols = list(COLOURS); rows = list(FORMS)
    cw, ch = W * scale, H * scale + 8
    out = Image.new("RGB", (200 + len(cols) * cw, 110 + len(rows) * ch), (24, 26, 40)); d = ImageDraw.Draw(out)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
        ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    except Exception:
        f1 = ft = ImageFont.load_default()
    d.text((out.width // 2, 28), "Crystal forms (rows) x colours (columns): one picked at random when it changes", fill=(235, 240, 255), font=ft, anchor="mm")
    for j, c in enumerate(cols): d.text((200 + j * cw + cw // 2, 80), c, fill=(255, 255, 255), font=f1, anchor="mm")
    for i, f in enumerate(rows):
        d.text((100, 110 + i * ch + ch // 2), FORM_NAMES[f], fill=(255, 255, 255), font=f1, anchor="mm")
        for j, c in enumerate(cols):
            img = crystal(f, c).image().resize((W * scale, H * scale), Image.NEAREST)
            out.paste(Image.new("RGB", (cw - 6, ch - 6), (34, 38, 58)), (200 + j * cw + 3, 100 + i * ch + 3))
            out.paste(img, (200 + j * cw, 100 + i * ch), img)
    out.save(path)


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "grid":
    grid(sys.argv[1])
