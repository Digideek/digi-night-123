"""The Brood Mother (Dec 4, Isaac: "make a brood mother slime sprite special to it"; then "way more unique... purple, glowing,
angry and sickly and oozing... zombie-ish"): the Blight Fall's boss (event-sim.js). A virus-ridden zombie slime. Drawn with the lords' toolkit (lord_round2.py) at twice the pixels.
   python3 broodmother.py preview out.png        a still and a strip of frames
   python3 broodmother.py <game folder>           the sheet + its js/up-atlas-index.js entry"""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import lord_round2 as L
from lord_round2 import (Art, XX, YY, W, H, UW, RES, BASE, CX, ramp, sample, blob, body, eyes, maw, dot, drips, shadow,
                         lumpy, noise, curve, taper, inm, layer_onto, little_slime)

NI, NW = 16, 26


def mother(ph=0.0):
    """Dec 4, round 2 (Isaac: "way more unique... purple, glowing, angry and sickly and oozing... zombie-ish, taken over by
    a virus"): rotting purple-grey flesh torn open on a glowing virus core, one bloodshot glowing eye and one dead one, a
    slack broken jaw, glowing purple ooze, boils, virus particles drifting round her. ph: 0..1, her pulse."""
    a = Art(); R = ramp("#120c16", "#2a2030", "#463a4c", "#62566a", "#827690", "#aea2b8")
    VIR = (230, 90, 255); HOT = (255, 200, 255)
    rng = np.random.default_rng(101)
    pulse = 0.5 + 0.5 * math.sin(2 * math.pi * ph)
    m = lumpy(blob(48, 64, squash=0.16), 102, amp=4.5, cell=10)
    # a sag: the flesh slumps lower on her left
    m &= ~((XX < CX - 20) & (YY < BASE - 48 + (CX - XX) * 0.25))
    m = ndi.binary_opening(m, iterations=2)
    top, h, w = body(a, m, R, tex=0.06, texcell=7, gloss=False, seed=103, sss=(150, 90, 170))
    # rot: mottled darker and greener patches
    a.paint(m & (noise(104, 5) > 0.62), (40, 46, 36), 0.45)
    a.paint(m & (noise(105, 3) > 0.7), (20, 14, 24), 0.5)
    # wounds: torn holes with the glowing virus core showing through, ragged rims
    for (x, y, rx, ry) in ((-20, 0.3, 7, 5), (22, 0.62, 8, 5.5), (-30, 0.72, 5, 4), (12, 0.2, 4.5, 3.5)):
        x, y = CX + x, top + h * y
        wm = lumpy((((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2 <= 1), int(x * 7 + y), 1.2, 4) & m
        d = np.clip(1 - np.sqrt(((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2), 0, 1)
        a.paint(wm, np.array(VIR, float) * (0.45 + 0.55 * d[..., None] * (0.7 + 0.3 * pulse)) + np.array(HOT, float) * 0.25 * (d[..., None] ** 3), 1.0)
        rim = ndi.binary_dilation(wm, iterations=RES) & ~wm & m; a.paint(rim, (70, 30, 60), 0.9)
        g = np.exp(-(((XX - x) / (rx * 2.2)) ** 2 + ((YY - y) / (ry * 2.2)) ** 2)) * m * 0.35 * (0.7 + 0.3 * pulse)
        a.rgb = a.rgb * (1 - g[..., None]) + np.array(VIR, float) * g[..., None]
    # veins of virus running under the skin
    for i in range(8):
        L.walk_line(a, CX + rng.uniform(-w * 0.9, w * 0.9), top + rng.uniform(h * 0.15, h * 0.95), rng.uniform(0, 6.28), 20, (200, 80, 230), 0.35, rng, 0.55, m, 0.06)
    # boils
    for i in range(9):
        x, y, r = CX + rng.uniform(-w * 0.85, w * 0.85), top + rng.uniform(h * 0.15, h * 0.9), rng.uniform(1.2, 2.6)
        bm = (((XX - x) ** 2 + (YY - y) ** 2) <= r * r) & m
        if not bm.any(): continue
        a.paint(bm, (170, 70, 190)); dot(a, x - r * 0.35, y - r * 0.35, r * 0.35, (255, 200, 255))
    # eyes: the left one bloodshot and glowing, the right one dead and clouded, sitting lower
    ey = top + h * 0.4
    xl, xr = CX - 15, CX + 14
    el = (((XX - xl) / 7) ** 2 + ((YY - ey) / 5) ** 2 <= 1) & m
    a.paint(el, (255, 220, 240))
    for i in range(6): L.walk_line(a, xl + rng.uniform(-5, 5), ey + rng.uniform(-3, 3), rng.uniform(0, 6.28), 5, (200, 30, 60), 0.5, rng, 0.8, el)
    ir = (((XX - xl) / 3.2) ** 2 + ((YY - ey) / 3.2) ** 2 <= 1)
    a.paint(ir, VIR); a.paint(((XX - xl) ** 2 + (YY - ey) ** 2) <= 1.1, (20, 0, 20)); a.put(xl - 1, ey - 1.2, HOT)
    bl = np.exp(-(((XX - xl) / 9) ** 2 + ((YY - ey) / 7) ** 2)) * (m & ~el) * 0.4 * (0.7 + 0.3 * pulse)
    a.rgb = a.rgb * (1 - bl[..., None]) + np.array(VIR, float) * bl[..., None]
    er = (((XX - xr) / 6) ** 2 + ((YY - ey - 2.5) / 4.2) ** 2 <= 1) & m
    a.paint(er, (176, 180, 170)); a.paint(er & (((XX - xr - 0.8) ** 2 + (YY - ey - 2.8) ** 2) <= 4.5), (210, 214, 200), 0.8)
    # heavy angry brows: thick ridges of flesh slanting down hard toward the middle
    for (x0, yb, sx) in ((xl, ey - 6.0, -1), (xr, ey - 3.2, 1)):
        pts = [(x0 + sx * 8 - sx * k * 0.5, yb - 4 + k * 0.5 * 0.55) for k in range(34)]   # outer end high, inner end low
        taper(a, pts, 1.6, 2.6, (16, 8, 20), (58, 44, 64), (90, 76, 98))
    # a slack, crooked jaw hanging open, broken teeth, glowing drool
    my = top + h * 0.66
    jaw = (((XX - CX - 3) / 20) ** 2 + ((YY - my - (XX - CX) * 0.12) / 8) ** 2 <= 1) & (YY > my - 3 + (XX - CX) * 0.12) & m
    dep = np.clip(1 - (((XX - CX - 3) / 20) ** 2 + ((YY - my) / 8) ** 2), 0, 1)
    a.paint(jaw, np.array((60, 10, 70), float) * (1 - 0.7 * dep[..., None]))
    a.paint(jaw & (dep > 0.55), VIR, 0.35)
    for i, x in enumerate(np.arange(CX - 15, CX + 21, 4.5)):
        if rng.random() < 0.3: continue                          # gaps where teeth broke off
        y0 = my - 3 + (x - CX) * 0.12; Lt = rng.uniform(1.5, 4.5)
        for k in np.arange(0, Lt, 0.5):
            for dx in np.arange(-1.0 * (1 - k / Lt), 1.0 * (1 - k / Lt) + 0.01, 0.5):
                if inm(jaw, x + dx, y0 + k): a.put(x + dx, y0 + k, (196, 190, 160) if dx < 0 else (150, 140, 120))
    a.paint(ndi.binary_dilation(jaw, iterations=RES) & ~jaw & m, (30, 16, 34), 0.8)
    # glowing ooze: running from wounds and mouth, pooling round her base
    ooze = np.zeros((H, W), bool)
    for (x, y) in ((CX - 20, top + h * 0.36), (CX + 22, top + h * 0.68), (CX - 2, my + 5), (CX + 10, my + 4), (CX - 30, top + h * 0.76)):
        Lz = rng.uniform(6, 16)
        for k in np.arange(0, Lz, 0.5):
            r = 1.3 * (1 - 0.4 * k / Lz) + 0.4 * math.sin(k)
            ooze |= ((XX - x - math.sin(k * 0.5) * 0.6) ** 2 + (YY - y - k) ** 2) <= r * r
        ooze |= ((XX - x) ** 2 + (YY - y - Lz) ** 2) <= 2.0 ** 2
    pool = lumpy((((XX - CX) / 50) ** 2 + ((YY - BASE - 1) / 3.6) ** 2 <= 1), 106, 2, 6) & (YY >= BASE - 3)
    ooze |= pool
    a.paint(ooze, np.array(VIR, float) * (0.75 + 0.25 * pulse))
    a.paint(ooze & ~ndi.binary_erosion(ooze, iterations=1), (110, 30, 140), 0.8)
    gy, gx = np.gradient(ndi.gaussian_filter(ooze.astype(float), RES)); a.paint(ooze & ((-gx - gy) > 0.05), HOT, 0.8)
    a.outline((14, 6, 18))
    # virus particles drifting round her: spiked glowing spheres (not part of her body)
    for i in range(9):
        ang = i / 9 * 2 * math.pi + ph * 2 * math.pi * 0.25; rr = 46 + 6 * math.sin(i * 1.7)
        x, y = CX + math.cos(ang) * rr, BASE - 34 + math.sin(ang) * 24 - 6
        s = 1.4 + 0.4 * ((i * 37) % 3)
        g = np.exp(-(((XX - x) / (s * 2.4)) ** 2 + ((YY - y) / (s * 2.4)) ** 2)) * 0.45; g = np.where(g > 0.03, g, 0) * (a.a < 0.5)
        a.rgb = a.rgb * (1 - g[..., None]) + np.array(VIR, float) * g[..., None]; a.a = np.maximum(a.a, g)
        dot(a, x, y, s, (180, 60, 220)); dot(a, x - s * 0.3, y - s * 0.3, s * 0.4, HOT)
        for k in range(6):
            sa = k / 6 * 2 * math.pi + i
            a.put(x + math.cos(sa) * (s + 1.0), y + math.sin(sa) * (s + 1.0), (220, 120, 255))
    return a, top


def hop(u, hh):
    Lf = 3 + hh * 0.08
    if u < 0.14: return 0.15 * math.sin(math.pi * u / 0.28), 0.0
    if u < 0.70:
        p = (u - 0.14) / 0.56
        return -0.08 * math.sin(math.pi * min(1, p * 1.6)) * (1 - p), Lf * math.sin(math.pi * p)
    if u < 0.88: return 0.18 * math.sin(math.pi * (u - 0.70) / 0.18), 0.0
    return -0.03 * math.sin(math.pi * (u - 0.88) / 0.12), 0.0


def frames():
    """16 breathing frames and a heavy 26-frame hop: squash and lift applied to each breath's drawing"""
    out, PAD = [], 10 * RES
    cache = {}
    for anim, N in (("idle", NI), ("walk", NW)):
        for k in range(N):
            u = k / N
            ph = round((u if anim == "idle" else u * 2) % 1.0 * 8) / 8          # 8 breath drawings, reused
            if ph not in cache: cache[ph] = mother(ph)
            art, top = cache[ph]
            img = np.array(art.image())
            sq, lift = (0.035 * math.sin(2 * math.pi * u), 0.0) if anim == "idle" else hop(u, BASE - top)
            sx, sy = 1 + sq, 1 - sq
            b2 = np.array(Image.fromarray(img, "RGBA").resize((max(1, round(W * sx)), max(1, round(H * sy))), Image.NEAREST))
            fr = np.zeros((H + PAD, W, 4), np.uint8)
            dx = round(CX * RES - CX * RES * sx); dy = PAD + round(BASE * RES - BASE * RES * sy) - round(lift * RES)
            hh, ww = b2.shape[:2]
            y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(fr.shape[0], dy + hh), min(W, dx + ww)
            src = b2[y0 - dy:y1 - dy, x0 - dx:x1 - dx]; al = src[..., 3:4] > 0
            fr[y0:y1, x0:x1] = np.where(al, src, fr[y0:y1, x0:x1])
            out.append(fr)
    a = np.zeros(out[0].shape[:2], bool)
    for fr in out: a |= fr[..., 3] > 24
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]; c = CX * RES
    half = min(c, max(c - xs.min(), xs.max() - c) + 1)
    art0, top0 = cache[0.0] if 0.0 in cache else mother(0.0)
    return [fr[ys.min():ys.max() + 1, c - half:c + half + 1] for fr in out], int((BASE - top0) * RES), int(104 * RES)


def save_sheet(atlas, path):
    Image.fromarray(atlas, "RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(path, optimize=True)   # 120 KB, not 750


def build_game(game):
    fr, bh, bw = frames(); Hh, Ww = fr[0].shape[:2]; rows = 2; cols = (len(fr) + 1) // 2
    atlas = np.zeros((rows * (Hh + 1) - 1, cols * (Ww + 1) - 1, 4), np.uint8)
    for k, im in enumerate(fr): atlas[(k // cols) * (Hh + 1):(k // cols) * (Hh + 1) + Hh, (k % cols) * (Ww + 1):(k % cols) * (Ww + 1) + Ww] = im
    save_sheet(atlas, os.path.join(game, "assets", "sprites", "atlases-slimes", "broodmother.png"))
    rec = {"image": "assets/sprites/atlases-slimes/broodmother.png", "w": Ww, "h": Hh, "idle": NI, "walk": NW, "fps": 12, "wfps": 30,
           "cols": cols, "rows": rows, "gap": 1, "bh": bh, "bw": bw, "sv": 1, "hd": 2 * RES, "custom": "broodmother.py",
           "slime": {"element": "poison", "size": "giant", "rarity": "legendary", "body": "Brood Mother"}}
    p_ = os.path.join(game, "js", "up-atlas-index.js"); lines = open(p_).read().split("\n")
    for j, ln in enumerate(lines):
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            idx = json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")); idx["broodmother"] = rec
            lines[j] = "  global.UP_ATLAS_INDEX = " + json.dumps(idx, separators=(",", ":")) + ";"
    open(p_, "w").write("\n".join(lines))
    print("broodmother", Ww, Hh, "bh", bh)


def preview(path):
    art, top = mother(0.0)
    still = art.image().resize((UW * 4, UW * 4), Image.NEAREST)
    fr, bh, bw = frames()
    pick = [0, 4, 8, 12, 16, 22, 28, 34]
    Hh, Ww = fr[0].shape[:2]
    out = Image.new("RGB", (max(UW * 4, len(pick) * (Ww + 6)) + 20, UW * 4 + Hh + 40), (34, 30, 46))
    out.paste(still, (10, 10), still)
    for i, k in enumerate(pick):
        im = Image.fromarray(fr[k], "RGBA"); out.paste(im, (10 + i * (Ww + 6), UW * 4 + 30), im)
    out.save(path)


if __name__ == "__main__":
    if sys.argv[1] == "preview": preview(sys.argv[2])
    else: build_game(sys.argv[1])
