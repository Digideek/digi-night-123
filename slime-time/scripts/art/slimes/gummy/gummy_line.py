"""The Gummy slime line in the game (Dec 3, Isaac: "Yes, I want it put in"). Nine slimes from lines.py (three shared,
then Sweet or Sour), each with the jelly motion of anim.py: 24 resting frames and 40 per hop (the others have 16 and 26),
a ripple running up the gel and the core lagging behind it.
   python3 gummy_line.py --game <game_dir>     writes assets/sprites/atlases-slimes/<id>.png and their index entries"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import anim as A, lines as LN, board3 as B3
ML = LN.ML; M = ML.M

# fn name in lines.py -> game id
IDS = [("s1", "geldrop"), ("s2", "gelbud"), ("s3", "gelcube"),
       ("w1", "bobacube"), ("w2", "lavajelly"), ("w3", "melonmedley"),
       ("r1", "limefizz"), ("r2", "sourgalaxy"), ("r3", "sourstorm")]

def save_sheet(atlas, path):
    flat = atlas.reshape(-1, 4); flat = np.where(flat[:, 3:4] == 0, 0, flat).astype(np.uint8)
    cols, inv = np.unique(flat, axis=0, return_inverse=True)
    if len(cols) <= 256:
        q = Image.fromarray(inv.reshape(atlas.shape[:2]).astype(np.uint8), "P"); pal = np.zeros((256, 3), np.uint8); pal[:len(cols)] = cols[:, :3]; q.putpalette(pal.tobytes())
        q.save(path, optimize=True, transparency=bytes(int(v) for v in cols[:, 3])); return
    Image.fromarray(atlas, "RGBA").save(path, optimize=True)

def core_of(fn):
    """the same stage with only its core drawn: no gel, nothing floating, the core's true colours (not tinted by gel).
    For a Gummy hatching (js/gummy-hatch.js): the bare core first, then the gel welling up round it."""
    def run():
        orig = B3.core; held = {}
        def cap(img, m, u, v, col, **kw):
            b = np.zeros_like(img); kw = dict(kw); kw["gel"] = None; orig(b, m, u, v, col, **kw); held["b"] = b
        B3.core = cap
        try: fn()
        finally: B3.core = orig
        return held["b"]
    run.__name__ = fn.__name__; return run

CORE_SHEETS = ("geldrop",)

def build_game(game):
    fns = {it[4].__name__: it for it in LN.L}
    out = os.path.join(game, "assets", "sprites", "atlases-slimes"); os.makedirs(out, exist_ok=True); recs = {}
    for nm, sid in IDS:
        it = fns[nm]; fn = it[4]
        B3.CORE_REF.clear(); ML.FR.update(anim="idle", f=0, n=A.NI); B3.JELLY[0] = True; fn()   # its rest pose: what the squash is measured from
        bh, bw = M.LAST_BOX
        fr = [A.frame(fn, "standard", "idle", k) for k in range(A.NI)] + [A.frame(fn, "standard", "walk", k) for k in range(A.NW)]
        H = max(f.shape[0] for f in fr); W = max(f.shape[1] for f in fr)
        fr = [np.pad(f, ((H - f.shape[0], 0), ((W - f.shape[1]) // 2, W - f.shape[1] - (W - f.shape[1]) // 2), (0, 0))) for f in fr]
        rows = 4; cols = (len(fr) + rows - 1) // rows
        atlas = np.zeros((rows * (H + 1) - 1, cols * (W + 1) - 1, 4), np.uint8)
        for k, im in enumerate(fr): atlas[(k // cols) * (H + 1):(k // cols) * (H + 1) + H, (k % cols) * (W + 1):(k % cols) * (W + 1) + W] = im
        for suf in ("",): save_sheet(atlas, os.path.join(out, sid + suf + ".png"))
        if sid in CORE_SHEETS:
            cf = core_of(fn); B3.CORE_REF.clear(); ML.FR.update(anim="idle", f=0, n=A.NI); fn()
            cfr = [A.frame(cf, "standard", "idle", k) for k in range(A.NI)] + [A.frame(cf, "standard", "walk", k) for k in range(A.NW)]
            cfr = [np.pad(f, ((H - f.shape[0], 0), ((W - f.shape[1]) // 2, W - f.shape[1] - (W - f.shape[1]) // 2), (0, 0))) for f in cfr]
            ca = np.zeros_like(atlas)
            for k, im in enumerate(cfr): ca[(k // cols) * (H + 1):(k // cols) * (H + 1) + H, (k % cols) * (W + 1):(k % cols) * (W + 1) + W] = im
            save_sheet(ca, os.path.join(out, sid + "_core.png"))
        recs[sid] = {"image": "assets/sprites/atlases-slimes/" + sid + ".png", "w": W, "h": H, "idle": A.NI, "walk": A.NW, "fps": 24, "wfps": round(M.WALK_FPS * A.NW / 26.0),
                     "cols": cols, "rows": rows, "gap": 1, "bh": int(bh + 1), "bw": int(bw), "sv": 1, "hd": M.HD["standard"], "custom": "gummy_line.py",
                     "slime": {"element": "gummy", "size": "standard", "rarity": "common", "body": "Gummy"}}
        print(sid, W, H, "bh", bh, "bw", bw, flush=True)
    p_ = os.path.join(game, "js", "up-atlas-index.js"); lines = open(p_).read().split("\n")
    for j, ln in enumerate(lines):
        if ln.startswith("  global.UP_ATLAS_INDEX = "):
            idx = json.loads(ln[len("  global.UP_ATLAS_INDEX = "):].rstrip().rstrip(";")); idx.update(recs)
            lines[j] = "  global.UP_ATLAS_INDEX = " + json.dumps(idx, separators=(",", ":")) + ";"
    open(p_, "w").write("\n".join(lines))

if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[1] == "--game":
    build_game(sys.argv[2])
