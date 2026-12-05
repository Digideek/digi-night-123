"""The Gold slime line in the game (Dec 3, Isaac: "Put the gold slime in"). The nine Goldies of gold6.py (three shared,
then Midas or Jackpot), moving: 16 resting frames (a slow breath, the things over its head bobbing each on its own beat)
and 26 per hop (it squashes down, springs up stretched, lands with a squash and settles; what floats over it trails a
moment behind). Drawn at the game's 2x detail (hd 2), like the Gummy.
   python3 gold_line.py --game <game_dir>     writes assets/sprites/atlases-slimes/<id>.png and their index entries
   python3 gold_line.py --video out.mp4       a look at them moving"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import gold4 as G4
# a bigger canvas than the concepts' 84 px, so a hop and what floats over it never run off the top
NB = 120
G4.N = NB; G4.Y, G4.X = np.mgrid[0:NB, 0:NB]
import gold6 as G6
G6.BASE = 110
NI, NW = 16, 26

IDS = [("s1", "golddrip"), ("s2", "goldie"), ("s3", "goldbub"),
       ("m1", "gildedgoldie"), ("m2", "midasgoldie"), ("m3", "goldenmajesty"),
       ("j1", "luckygoldie"), ("j2", "jackpotgoldie"), ("j3", "treasuregoldie")]

ST = {"sq": 0.0, "lift": 0.0, "trail": 0.0, "ph": 0.0, "walk": False}
_slime0 = G6.slime
def slime(stage, blushy=True):
    """gold6.slime, squashed (sq > 0: wider and lower) and lifted off the ground"""
    img = G6.blank(); w0, h0 = G6.SIZES[stage]
    w = w0 * (1 + ST["sq"]); h = h0 * (1 - ST["sq"]); base = G6.BASE - ST["lift"]
    # no shadow: the game draws one under every slime
    m = G6.body(42, base, w, h); G6.gel(img, m); G6.outline(img)
    sep, eh, ew = G6.EYE[stage]; ey = int(round(base - h * 0.42))
    G6.eyes(img, 42, ey, sep * (1 + ST["sq"] * 0.6), max(3, int(round(eh * (1 - ST["sq"] * 0.8)))), ew)
    if blushy: G6.blush(img, 42, ey + eh // 2 + 3, sep * 0.85)
    return img, base - h, w, h
G6.slime = slime
def bobbed(fn):
    """things over its head: each bobs on its own beat (set by where it is), and trails behind a hop"""
    def f(img, cx, cy, *a, **k):
        b = 1.3 * math.sin(ST["ph"] + cx * 0.37) if not ST["walk"] else 0.6 * math.sin(ST["ph"] * 2 + cx * 0.37)
        return fn(img, cx, cy + b + ST["trail"], *a, **k)
    return f
for nm in ("bloop", "coin", "gem"): setattr(G6, nm, bobbed(getattr(G6, nm)))
_sp = G6.sparkle
def sparkle(img, x, y, r=2):
    if math.sin(ST["ph"] * 2 + x) > -0.3: _sp(img, x, y + ST["trail"], r)          # sparkles twinkle
G6.sparkle = sparkle

def hop(u, h):
    """(squash, lift) at u in 0..1 of a hop"""
    L = 5 + h * 0.22
    if u < 0.12: return 0.13 * math.sin(math.pi * u / 0.24), 0.0                      # crouch
    if u < 0.70:
        p = (u - 0.12) / 0.58
        return -0.09 * math.sin(math.pi * min(1, p * 1.6)) * (1 - p), L * math.sin(math.pi * p)    # up, stretched
    if u < 0.86: return 0.16 * math.sin(math.pi * (u - 0.70) / 0.16), 0.0              # land
    return -0.03 * math.sin(math.pi * (u - 0.86) / 0.14), 0.0                          # settle

def frame(fn, stage, anim, k):
    h = G6.SIZES[stage][1]
    if anim == "idle":
        ST.update(walk=False, ph=2 * math.pi * k / NI, sq=0.045 * math.sin(2 * math.pi * k / NI), lift=0.0, trail=0.0)
    else:
        u = k / float(NW); sq, lift = hop(u, h); _, lag = hop((u - 0.07) % 1.0, h)
        ST.update(walk=True, ph=2 * math.pi * u, sq=sq, lift=lift, trail=round(lift - lag, 1))
    return fn()

STAGE_OF = {"s1": "s1", "s2": "s2", "s3": "s3", "m1": "b", "m2": "k", "m3": "e", "j1": "b", "j2": "k", "j3": "e"}
def frames_of(nm):
    fn = getattr(G6, nm); st = STAGE_OF[nm]
    fr = [frame(fn, st, "idle", k) for k in range(NI)] + [frame(fn, st, "walk", k) for k in range(NW)]
    ST.update(walk=False, ph=0, sq=0, lift=0, trail=0)
    a = np.zeros((NB, NB), bool)
    for f in fr: a |= f[..., 3] > 0
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    cx = 42; half = max(cx - x0, x1 - cx) + 1                   # keep it centred on its middle
    return [f[y0:y1 + 1, cx - half:cx + half + 1] for f in fr], st

def save_sheet(atlas, path):
    flat = atlas.reshape(-1, 4); flat = np.where(flat[:, 3:4] == 0, 0, flat).astype(np.uint8)
    cols, inv = np.unique(flat, axis=0, return_inverse=True)
    if len(cols) <= 256:
        q = Image.fromarray(inv.reshape(atlas.shape[:2]).astype(np.uint8), "P"); pal = np.zeros((256, 3), np.uint8); pal[:len(cols)] = cols[:, :3]; q.putpalette(pal.tobytes())
        q.save(path, optimize=True, transparency=bytes(int(v) for v in cols[:, 3])); return
    Image.fromarray(atlas, "RGBA").save(path, optimize=True)

def build_game(game):
    out = os.path.join(game, "assets", "sprites", "atlases-slimes"); os.makedirs(out, exist_ok=True); recs = {}
    for nm, sid in IDS:
        fr, st = frames_of(nm); H, W = fr[0].shape[:2]
        rows = 2; cols = (len(fr) + rows - 1) // rows
        atlas = np.zeros((rows * (H + 1) - 1, cols * (W + 1) - 1, 4), np.uint8)
        for k, im in enumerate(fr): atlas[(k // cols) * (H + 1):(k // cols) * (H + 1) + H, (k % cols) * (W + 1):(k % cols) * (W + 1) + W] = im
        for suf in ("",): save_sheet(atlas, os.path.join(out, sid + suf + ".png"))
        w0, h0 = G6.SIZES[st]
        recs[sid] = {"image": "assets/sprites/atlases-slimes/" + sid + ".png", "w": W, "h": H, "idle": NI, "walk": NW, "fps": 16, "wfps": 36,
                     "cols": cols, "rows": rows, "gap": 1, "bh": int(h0 + 2), "bw": int(w0 * 2 + 2), "sv": 1, "hd": 2, "custom": "gold_line.py",
                     "slime": {"element": "gold", "size": "standard", "rarity": "rare", "body": "Gold"}}
        print(sid, W, H, flush=True)
    p_ = os.path.join(game, "js", "up-atlas-index.js"); lines = open(p_).read().split("\n")
    for j, ln in enumerate(lines):
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            idx = json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")); idx.update(recs)
            lines[j] = "  global.UP_ATLAS_INDEX = " + json.dumps(idx, separators=(",", ":")) + ";"
    open(p_, "w").write("\n".join(lines))

def video(path):
    import subprocess
    from PIL import ImageDraw, ImageFont
    sheets = [(sid, frames_of(nm)[0]) for nm, sid in IDS]
    Z = 4; FPS = 32; cw = max(f[0].shape[1] for _, f in sheets) * Z + 20; chh = max(f[0].shape[0] for _, f in sheets) * Z + 50
    os.makedirs("/tmp/gdv", exist_ok=True); f1 = ImageFont.load_default(size=22)
    for t in range(FPS * 8):
        sec = t / FPS; walking = int(sec / 4) % 2 == 1
        can = Image.new("RGB", (3 * cw + 20, 3 * chh + 50), (46, 82, 56)); dr = ImageDraw.Draw(can)
        dr.text((16, 12), "MOVING: 26 frames a hop" if walking else "RESTING: 16 frames", fill=(255, 255, 255), font=f1)
        for i, (sid, fr) in enumerate(sheets):
            im = fr[NI + int(sec * 36) % NW] if walking else fr[int(sec * 16) % NI]
            im = Image.fromarray(im, "RGBA"); im = im.resize((im.size[0] * Z, im.size[1] * Z), Image.NEAREST)
            cx = 10 + (i % 3) * cw; cy = 50 + (i // 3) * chh
            can.paste(im, (cx + (cw - im.size[0]) // 2, cy + chh - 40 - im.size[1]), im)
        can.save("/tmp/gdv/f%04d.png" % t)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "/tmp/gdv/f%04d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", path], check=True)

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--game": build_game(sys.argv[2])
    elif len(sys.argv) > 2 and sys.argv[1] == "--video": video(sys.argv[2])
