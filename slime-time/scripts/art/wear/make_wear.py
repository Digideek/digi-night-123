"""Cosmetics for the Shop (Dec 3, Isaac picked twelve: "throw them all in the game, put them behind a paywall. Ninety
nine cents each"). The drawings are rework1/2/3.py (each drawn on Plub at twice its pixels); this file takes each one
off the slime and writes, for the game:
   assets/sprites/wear/<art>.png    its frames side by side (wings: 12 flap angles; the sprout: its 5 stages)
   js/wear-data.js                  where each frame is, the point on it that goes on the slime, and how big
                                    Plub's head is on it (the game scales it to whoever wears it: js/wear.js)
   python3 make_wear.py [--sheet out.png]"""
import sys, os, json, math
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
import rework1 as R, rework2 as Q, rework3 as T
SHEET = np.array(Image.open(os.path.join(HERE, "plub0.png")).convert("RGBA"))
DEN = 2                                                     # Plub's sheet: 2 sheet pixels to a slime pixel; ours: 2 to a sheet pixel

def anchor_of(sheet):
    """sprites.js headAnchor, the same rules, on Plub's frame (sheet pixels)"""
    on = sheet[..., 3] > 40; h, w = on.shape
    widest = 0
    for y in range(h):
        run = 0
        for x in range(w):
            run = run + 1 if on[y, x] else 0; widest = max(widest, run)
    need = max(3, round(widest * 0.25)); top = -1
    for y in range(h):
        run = 0
        for x in range(w):
            run = run + 1 if on[y, x] else 0
            if run >= need: top = y; break
        if top >= 0: break
    bot = max(y for y in range(h) if on[y].any())
    depth = max(2, round((bot - top) * 0.2)); row = min(h - 1, top + depth)
    xs = np.where(on[row])[0]; l, r = xs.min(), xs.max()
    return {"top": top, "bot": bot, "l": l, "r": r, "w": r - l + 1, "cx": (l + r) / 2.0}
A = anchor_of(SHEET)
REF_W = A["w"] * 2                                          # Plub's head width, in our pixels
BODY_H = (A["bot"] - A["top"]) * 2

def ref_point(mod):
    """where the game's head anchor is on this module's canvas: the middle of the top of the head (sprites.js
    lastHatAnchor: its y is the top row of the head as drawn; checked by drawing Plub in the browser)"""
    side = getattr(mod, "SIDE", 0); pad = mod.PADT if hasattr(mod, "PADT") else R.PAD
    return (A["cx"] * 2 + 1 + side, A["top"] * 2 + pad)

def render(fn, mod, back=False, clear_head=False):
    """the item alone: drawn over a see-through slime (back things) or a magenta one that is then taken away"""
    saved = (R.SL, Q.SL)
    sl = SHEET.copy()
    big = np.array(Image.fromarray(sl).resize((128, 128), Image.NEAREST))
    if back: big[...] = 0
    else: m = big[..., 3] > 0; big[m, :3] = (255, 0, 255)
    R.SL = big; Q.SL = big
    try: out = fn()
    finally: R.SL, Q.SL = saved
    if not back:
        sm = np.zeros(out.shape[:2], bool)
        side = getattr(mod, "SIDE", 0); pad = mod.PADT if hasattr(mod, "PADT") else R.PAD
        sm[pad:pad + 128, side:side + 128] = big[..., 3] > 0
        c = out[..., :3].astype(int)
        magentaish = sm & (c[..., 1] < 70) & (c[..., 0] > 90) & (c[..., 2] > 90) & (np.abs(c[..., 0] - c[..., 2]) < 70)
        out[magentaish] = 0
        if clear_head: out[sm] = 0                                 # it floats: nothing of it lies on the head
    return out, ref_point(mod)

def crop_frames(frames):
    """one box for all frames of an item, so its anchor stays put"""
    al = np.zeros(frames[0][0].shape[:2], bool)
    for f, _ in frames: al |= f[..., 3] > 0
    ys, xs = np.where(al); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return [f[y0:y1, x0:x1] for f, _ in frames], frames[0][1][0] - x0, frames[0][1][1] - y0

EYE_FRAC = (((R.EYE_T + R.EYE_B) / 2.0) - ref_point(R)[1]) / BODY_H     # the eyes, as a share of the body's height below the anchor
FLAP = [math.radians(a) for a in range(-8, 40, 4)]                       # 12 wing angles
ITEMS = [
    # art, name, slot, layer, sit, anim, frames (fn, module, back)
    ("cowboy", "Cowboy Hat", "head", "front", "top", None, [(R.cowboy, R, False)]),
    ("chef", "Chef Hat", "head", "front", "top", None, [(R.chef, R, False)]),
    ("headphones", "Headphones", "head", "front", "top", "music", [(R.headphones, R, False)]),
    ("ninja", "Ninja Headband", "head", "front", "top", None, [(Q.ninja, Q, False)]),
    ("sprout", "Sprout", "head", "front", "top", "grow", [((lambda k=k: T.sprout(k)), Q, False) for k in range(5)]),
    ("shades", "Cool Shades", "face", "front", "eyes", None, [(R.shades, R, False)]),
    ("goggles", "Goggles", "face", "front", "eyes", None, [(T.goggles, Q, False)]),
    ("gentleman", "Gentleman", "face", "front", "eyes", None, [(T.gentleman, Q, False)]),
    ("angelwings", "Angel Wings", "back", "back", "top", "flap", [((lambda p=p: T.angel_wings(p)), Q, True) for p in FLAP]),
    ("batwings", "Bat Wings", "back", "back", "top", "flap", [((lambda p=p: T.bat_wings(p)), Q, True) for p in FLAP]),
    ("halo", "Halo", "float", "front", "top", "halo", [(R.halo, R, False)]),
    ("raincloud", "Rain Cloud", "float", "front", "top", "rain", [(Q.raincloud, Q, False)]),
]
def build(sheet_out=None):
    out = os.path.join(ROOT, "assets", "sprites", "wear"); os.makedirs(out, exist_ok=True); data = {}
    for art, name, slot, layer, sit, anim, specs in ITEMS:
        frames = [render(fn, mod, back, slot == "float") for fn, mod, back in specs]
        crops, ax, ay = crop_frames(frames)
        h, w = crops[0].shape[:2]
        strip = np.zeros((h, (w + 1) * len(crops) - 1, 4), np.uint8)
        for i, c in enumerate(crops): strip[:, i * (w + 1):i * (w + 1) + w] = c
        Image.fromarray(strip, "RGBA").save(os.path.join(out, art + ".png"), optimize=True)
        data[art] = {"src": "assets/sprites/wear/" + art + ".png", "n": len(crops), "w": int(w), "h": int(h), "ax": round(float(ax), 1), "ay": round(float(ay), 1),
                     "refW": int(REF_W), "refH": int(BODY_H), "slot": slot, "layer": layer, "sit": sit, "anim": anim, "name": name}
        if sit == "eyes": data[art]["eye"] = round(EYE_FRAC, 3); data[art]["eyeDy"] = round(EYE_FRAC * BODY_H, 1)
        if anim == "flap": data[art]["flap"] = [round(math.degrees(p)) for p in FLAP]
        print(art, len(crops), w, h, ax, ay, flush=True)
    js = "/* Made by scripts/art/wear/make_wear.py. Do not edit by hand. */\n(function (g) { g.DBH = g.DBH || {}; g.DBH.WEAR_DATA = " + json.dumps(data, separators=(",", ":")) + "; })(typeof window !== \"undefined\" ? window : this);\n"
    open(os.path.join(ROOT, "js", "wear-data.js"), "w").write(js)
    print("refW", REF_W, "bodyH", BODY_H, "eye", EYE_FRAC)
if __name__ == "__main__":
    build()
