"""The eight biome lords, built into the game (Dec 4, Isaac: "start with the pop up and then move to the Biome Lords"). One
unique lord per biome, from the designs he settled on (lord_round2.py): Gorgemaw (round 4), Rootwarden (round 5, acid),
Bogmother (round 3), and Sunscour, Rimefang, Cinderhorn, Overclock and Hollow King (round 2). Each gets 16 breathing frames
and a heavy 26-frame hop, like the Brood Mother (broodmother.py), at twice the pixels.
   python3 -I lords_build.py preview out.png      all eight, a still each and a few hop frames
   python3 -I lords_build.py <game folder>        the sheets + their js/up-atlas-index.js entries"""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import lord_round2 as L
from lord_round2 import W, H, UW, RES, BASE, CX

NI, NW = 16, 26
L.shadow = lambda art, w: None          # the game draws its own shadow under it

# id, the biome it rules, its name, the drawing
LORDS = [
    ("lordplains", "plains", "Gorgemaw", L.gorge_a2),
    ("lordforest", "forest", "Rootwarden", L.root_a3),
    ("lorddesert", "desert", "Sunscour", L.desert),
    ("lordsnow", "snow", "Rimefang", L.snow),
    ("lordswamp", "swamp", "Bogmother", L.swamp2),
    ("lordvolcano", "volcano", "Cinderhorn", L.volcano),
    ("lordcircuit", "circuit", "Overclock", L.circuit),
    ("lordgloom", "glitch", "Hollow King", L.gloom),
]


def hop(u, hh):
    Lf = 3 + hh * 0.08
    if u < 0.14: return 0.15 * math.sin(math.pi * u / 0.28), 0.0
    if u < 0.70:
        p = (u - 0.14) / 0.56
        return -0.08 * math.sin(math.pi * min(1, p * 1.6)) * (1 - p), Lf * math.sin(math.pi * p)
    if u < 0.88: return 0.18 * math.sin(math.pi * (u - 0.70) / 0.18), 0.0
    return -0.03 * math.sin(math.pi * (u - 0.88) / 0.12), 0.0


def frames(fn):
    art = fn()
    img = np.array(art.image())
    ys = np.where((img[..., 3] > 24).any(1))[0]; xs = np.where((img[..., 3] > 24).any(0))[0]
    top = ys.min() / RES
    out, PAD = [], 12 * RES
    for anim, N in (("idle", NI), ("walk", NW)):
        for k in range(N):
            u = k / N
            sq, lift = (0.03 * math.sin(2 * math.pi * u), 0.0) if anim == "idle" else hop(u, BASE - top)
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
    ys = np.where(a.any(1))[0]; xs2 = np.where(a.any(0))[0]; c = CX * RES
    half = min(c, max(c - xs2.min(), xs2.max() - c) + 1)
    body_w = int((xs.max() - xs.min()) * 0.9)
    return [fr[ys.min():ys.max() + 1, c - half:c + half + 1] for fr in out], int((BASE - top) * RES), body_w


def build_game(game):
    p_ = os.path.join(game, "js", "up-atlas-index.js"); lines = open(p_).read().split("\n")
    j0 = [j for j, ln in enumerate(lines) if ln.startswith("  global.UP_ATLAS_INDEX = ")][0]
    idx = json.loads(lines[j0][len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";"))
    for lid, biome, name, fn in LORDS:
        fr, bh, bw = frames(fn); Hh, Ww = fr[0].shape[:2]; rows = 2; cols = (len(fr) + 1) // 2
        atlas = np.zeros((rows * (Hh + 1) - 1, cols * (Ww + 1) - 1, 4), np.uint8)
        for k, im in enumerate(fr): atlas[(k // cols) * (Hh + 1):(k // cols) * (Hh + 1) + Hh, (k % cols) * (Ww + 1):(k % cols) * (Ww + 1) + Ww] = im
        Image.fromarray(atlas, "RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(
            os.path.join(game, "assets", "sprites", "atlases-slimes", lid + ".png"), optimize=True)
        idx[lid] = {"image": "assets/sprites/atlases-slimes/%s.png" % lid, "w": Ww, "h": Hh, "idle": NI, "walk": NW, "fps": 12, "wfps": 30,
                    "cols": cols, "rows": rows, "gap": 1, "bh": bh, "bw": bw, "sv": 1, "hd": 2 * RES, "custom": "lords_build.py",
                    "slime": {"element": "lord", "size": "giant", "rarity": "legendary", "body": name}}
        print(lid, name, Ww, Hh, "bh", bh, "bw", bw)
    lines[j0] = "  global.UP_ATLAS_INDEX = " + json.dumps(idx, separators=(",", ":")) + ";"
    open(p_, "w").write("\n".join(lines))


def preview(path):
    from PIL import ImageDraw
    tiles = []
    for lid, biome, name, fn in LORDS:
        fr, bh, bw = frames(fn); tiles.append((name, fr))
    Hh = max(t[1][0].shape[0] for t in tiles); Ww = max(t[1][0].shape[1] for t in tiles)
    pick = [0, NI + 6, NI + 12]
    out = Image.new("RGB", (4 * (Ww * len(pick) + 30) + 10, 2 * (Hh + 30) + 10), (40, 48, 40)); d = ImageDraw.Draw(out)
    for i, (name, fr) in enumerate(tiles):
        ox, oy = 10 + (i % 4) * (Ww * len(pick) + 30), 10 + (i // 4) * (Hh + 30)
        d.text((ox, oy), name, fill=(255, 255, 255))
        for j, k in enumerate(pick):
            im = Image.fromarray(fr[k], "RGBA"); out.paste(im, (ox + j * Ww, oy + 14 + Hh - im.size[1]), im)
    out.save(path)


if __name__ == "__main__":
    if sys.argv[1] == "preview": preview(sys.argv[2])
    else: build_game(sys.argv[1])
