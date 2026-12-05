"""Crystal slime game sheets (Dec 4, Isaac: "I want them all to be in there... random what color and what style you get
every time"). 6 forms x 6 colours = 36 looks, each a sheet of 16 resting frames and 26 hop frames (the same layout as the
other slimes), the shard halo turning round it. Kept OUT of the game folder: the Crystal is a secret.
   python3 crystal_line.py <game folder>      writes the sheets and their js/up-atlas-index.js entries
Ids are plain on purpose (qz + form letter + colour number), so nothing named "crystal" sits in the game's files."""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import crystal_round2 as R
from crystal_concepts import W, H, BASE, XX, YY, Art, shard

NI, NW = 16, 26
FORM_KEYS = list(R.FORMS)                      # A..F
COLOUR_KEYS = list(R.COLOURS)                  # Amethyst..Sapphire
FORM_WORD = {"A": "Pure", "B": "Rising", "C": "Veined", "D": "Crowned", "E": "Spired", "F": "Starlit"}
PAD = 14                                       # room above for the hop


def sid(f, c): return "qz" + f.lower() + str(COLOUR_KEYS.index(c) + 1)


def hop(u, h):
    L = 5 + h * 0.12
    if u < 0.12: return 0.13 * math.sin(math.pi * u / 0.24), 0.0
    if u < 0.70:
        p = (u - 0.12) / 0.58
        return -0.09 * math.sin(math.pi * min(1, p * 1.6)) * (1 - p), L * math.sin(math.pi * p)
    if u < 0.86: return 0.16 * math.sin(math.pi * (u - 0.70) / 0.16), 0.0
    return -0.03 * math.sin(math.pi * (u - 0.86) / 0.14), 0.0


def body_and_halo(f, c):
    """the body (with crest, sprouts and face) drawn once, without its halo; and how its halo sits"""
    kw = dict(R.FORMS[f]); CRY, SH, edge, glow = R.COLOURS[c]; star = kw.get("star")
    halo = dict(at=kw.pop("halo_at", 0.76), r=kw.pop("halo_r", (42, 9)), n=kw.pop("halo_n", 8), tilt=kw.pop("halo_tilt", 0.0))
    R.SHADOW = False   # the game draws its own shadow under every slime
    art = R.build(R.GEL_CLEAR, CRY, SH, edge, glow=glow, eye_col=(60, 40, 120) if star else (24, 18, 40), halo_n=0, **kw)
    img = np.array(art.image())
    m = R.blob(R.CX, kw.get("w", 33), kw.get("h", 58)); ys, xs = np.nonzero(m)
    top, bw = ys.min(), xs.max() - xs.min() + 1
    return img, halo, SH, top, BASE - top, bw


def halo_layer(SH, cy, halo, phase, front):
    cy = H // 2
    a = Art()
    n = halo["n"]
    for i in range(n):
        ang = i / n * 2 * math.pi + phase
        x, y = R.CX + math.cos(ang) * halo["r"][0], cy + math.sin(ang) * halo["r"][1] + math.cos(ang) * halo["tilt"]
        if (math.sin(ang) >= 0) == front:
            shard(a, x, y, 4 + (i % 2), 1.35 + 0.25 * math.cos(ang), SH, (40, 30, 80))
    return np.array(a.image())


def over(dst, src, dx=0, dy=0):
    h, w = src.shape[:2]
    y0, x0 = max(0, dy), max(0, dx); y1, x1 = min(dst.shape[0], dy + h), min(dst.shape[1], dx + w)
    s = src[y0 - dy:y1 - dy, x0 - dx:x1 - dx]; al = s[..., 3:4] > 0
    dst[y0:y1, x0:x1] = np.where(al, s, dst[y0:y1, x0:x1])


def frames(f, c):
    img, halo, SH, top, bh, bw = body_and_halo(f, c)
    out = []
    for anim, N in (("idle", NI), ("walk", NW)):
        for k in range(N):
            if anim == "idle":
                u = k / N; sq = 0.04 * math.sin(2 * math.pi * u); lift = 0.0; ph = 2 * math.pi * u / 2      # the ring turns half round per loop
            else:
                u = k / N; sq, lift = hop(u, bh); ph = math.pi + 2 * math.pi * u / 2
            fr = np.zeros((H + PAD, W, 4), np.uint8)
            # squash / stretch about the base, then lift
            sx, sy = 1 + sq, 1 - sq
            body = Image.fromarray(img, "RGBA")
            nw, nh = max(1, round(W * sx)), max(1, round(H * sy))
            b2 = np.array(body.resize((nw, nh), Image.NEAREST))
            dx = R.CX - round(R.CX * sx); dy = PAD + round(BASE - BASE * sy) - round(lift)
            cy = PAD + top + bh * halo["at"] * sy + (BASE - BASE * sy) - lift
            back = halo_layer(SH, 0, halo, ph, False); front = halo_layer(SH, 0, halo, ph, True)
            over(fr, back, 0, round(cy) - H // 2); over(fr, b2, dx, dy); over(fr, front, 0, round(cy) - H // 2)
            out.append(fr)
    a = np.zeros(out[0].shape[:2], bool)
    for fr in out: a |= fr[..., 3] > 0
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    half = max(R.CX - xs.min(), xs.max() - R.CX) + 1
    return [fr[ys.min():ys.max() + 1, R.CX - half:R.CX + half + 1] for fr in out], bh, bw


def save_sheet(atlas, path):
    flat = atlas.reshape(-1, 4); flat = np.where(flat[:, 3:4] == 0, 0, flat).astype(np.uint8)
    cols, inv = np.unique(flat, axis=0, return_inverse=True)
    if len(cols) <= 256:
        q = Image.fromarray(inv.reshape(atlas.shape[:2]).astype(np.uint8), "P"); pal = np.zeros((256, 3), np.uint8); pal[:len(cols)] = cols[:, :3]
        q.putpalette(pal.tobytes()); q.save(path, optimize=True, transparency=bytes(int(v) for v in cols[:, 3])); return
    Image.fromarray(atlas, "RGBA").save(path, optimize=True)


def build_game(game):
    out = os.path.join(game, "assets", "sprites", "atlases-slimes"); recs = {}
    for f in FORM_KEYS:
        for c in COLOUR_KEYS:
            fr, bh, bw = frames(f, c); Hh, Ww = fr[0].shape[:2]; rows = 2; cols = (len(fr) + 1) // 2
            atlas = np.zeros((rows * (Hh + 1) - 1, cols * (Ww + 1) - 1, 4), np.uint8)
            for k, im in enumerate(fr): atlas[(k // cols) * (Hh + 1):(k // cols) * (Hh + 1) + Hh, (k % cols) * (Ww + 1):(k % cols) * (Ww + 1) + Ww] = im
            s = sid(f, c); save_sheet(atlas, os.path.join(out, s + ".png"))
            recs[s] = {"image": "assets/sprites/atlases-slimes/" + s + ".png", "w": Ww, "h": Hh, "idle": NI, "walk": NW, "fps": 16, "wfps": 36,
                       "cols": cols, "rows": rows, "gap": 1, "bh": int(bh), "bw": int(bw), "sv": 1, "hd": 2, "custom": "qz",
                       "slime": {"element": "none", "size": "giant", "rarity": "legendary", "body": FORM_WORD[f]}}
            print(s, Ww, Hh, flush=True)
    p_ = os.path.join(game, "js", "up-atlas-index.js"); lines = open(p_).read().split("\n")
    for j, ln in enumerate(lines):
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            idx = json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")); idx.update(recs)
            lines[j] = "  global.UP_ATLAS_INDEX = " + json.dumps(idx, separators=(",", ":")) + ";"
    open(p_, "w").write("\n".join(lines))


def preview(path, f="B", c="Amethyst"):
    fr, bh, bw = frames(f, c)
    pick = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36]
    Hh, Ww = fr[0].shape[:2]; S = 3
    out = Image.new("RGBA", (len(pick) * (Ww * S + 8), Hh * S + 8), (34, 38, 58, 255))
    for i, k in enumerate(pick):
        im = Image.fromarray(fr[k], "RGBA").resize((Ww * S, Hh * S), Image.NEAREST); out.paste(im, (i * (Ww * S + 8) + 4, 4), im)
    out.convert("RGB").save(path)


if __name__ == "__main__":
    if sys.argv[1] == "preview": preview(sys.argv[2])
    else: build_game(sys.argv[1])
