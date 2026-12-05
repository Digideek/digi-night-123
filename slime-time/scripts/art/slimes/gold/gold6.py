"""Gold slime line (Dec 3, Isaac: "That grin is not good... no mouth... I like the eyes from before [round 4, 1-7]... I
like the things kind of floating above their heads. So go back to that"). Round-4 Goldie: round gold jelly, big glossy
eyes, no mouth, things floating over its head. The whole line, growing stage by stage:
   three shared stages, then Midas (the drops over its head gather into a floating crown of gold, a ruby drop at its
   middle) or Jackpot (coins and gems float over it instead, more as it grows).
   python3 gold6.py out.png"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
import gold4 as _G4
from gold4 import blank, put, ell, body, gel, outline, shadow, eyes, blush, bloop, bloop_marks, sparkle, GOLD

RUBY = [(70, 4, 16), (120, 10, 28), (170, 20, 44), (210, 40, 64), (238, 80, 100), (255, 140, 160), (255, 200, 210), (255, 240, 244)]
ICE = [(40, 80, 120), (80, 140, 190), (140, 200, 240), (200, 235, 255)]

def coin(img, cx, cy, r, edge=0.0):
    """a coin floating, turned so it is edge=0 face-on .. 1 edge-on"""
    m = ell(cx, cy, max(1.0, r * (1 - 0.8 * edge)), r)
    sub = blank(); gel(sub, m, GOLD, sky=False, shine=False); img[m] = sub[m]
    rim = m & ~ell(cx, cy, max(0.5, r * (1 - 0.8 * edge) - 1.2), r - 1.2); img[rim, :3] = GOLD[2]
    put(img, cx - r * 0.3 * (1 - edge), cy - r * 0.35, GOLD[7])
    o = ndi.binary_dilation(m) & ~m & (img[..., 3] == 0); img[o, :3] = (60, 26, 4); img[o, 3] = 255
def gem(img, cx, cy, r, ramp=ICE):
    for dy in range(-r, r + 1):
        w = r - abs(dy)
        for dx in range(-w, w + 1):
            c = ramp[1] if dx > 0 or dy > 0 else ramp[2]
            if abs(dx) == w or abs(dy) == r: c = ramp[0]
            put(img, cx + dx, cy + dy, c)
    put(img, cx - max(1, r // 2), cy - max(1, r // 2), ramp[3]); put(img, cx - max(1, r // 2), cy - max(1, r // 2) - 1, (255, 255, 255))
def outline_new(img, before):
    a = img[..., 3] > 0; o = ndi.binary_dilation(a) & ~a; img[o, :3] = (60, 26, 4); img[o, 3] = 255

# the stages: (w, h) of the body, eye (sep, h, w), where its floaters sit
SIZES = {"s1": (12, 22), "s2": (14, 27), "s3": (17, 34), "b": (21, 41), "k": (26, 50), "e": (31, 52)}
EYE = {"s1": (9, 6, 4), "s2": (10, 7, 4), "s3": (13, 8, 5), "b": (15, 10, 6), "k": (18, 12, 7), "e": (21, 14, 8)}
BASE = 78

def slime(stage, blushy=True):
    img = blank(); w, h = SIZES[stage]
    shadow(img, 42, BASE + 1, w + 3, 2.5)
    m = body(42, BASE, w, h); gel(img, m); outline(img)
    sep, eh, ew = EYE[stage]; ey = int(BASE - h * 0.42)
    eyes(img, 42, ey, sep, eh, ew)
    if blushy: blush(img, 42, ey + eh // 2 + 3, sep * 0.85)
    top = BASE - h
    return img, top, w, h

R = []
def stage(row, name, says):
    def d(fn): R.append((row, name, says, fn)); return fn
    return d

@stage(0, "Gold Drip", "tiny, one bead of gold bobbing over it")
def s1():
    img, top, w, h = slime("s1"); bloop(img, 42, top - 7, 2.5); outline(img); bloop_marks(img, 42, top - 7, 2.5); return img
@stage(0, "Goldie", "a little bigger, its drop a little bigger")
def s2():
    img, top, w, h = slime("s2"); bloop(img, 42, top - 8, 3); outline(img); bloop_marks(img, 42, top - 8, 3); return img
@stage(0, "Goldbub", "round and full, its drop bobbing high")
def s3():
    img, top, w, h = slime("s3"); bloop(img, 43, top - 9, 3.5); outline(img); return img

@stage(1, "Gilded Goldie", "Midas: two drops now, circling its head")
def m1():
    img, top, w, h = slime("b", False)
    for x, y, r in ((34, top - 8, 3.2), (51, top - 11, 3.2)): bloop(img, x, y, r)
    outline(img); return img
@stage(1, "Midas Goldie", "three drops in a ring over it, a ruby drop at the middle")
def m2():
    img, top, w, h = slime("k", False)
    for x, y, r, rp in ((28, top - 6, 3.2, GOLD), (42, top - 11, 4.2, RUBY), (56, top - 6, 3.2, GOLD)): bloop(img, x, y, r, rp)
    outline(img); sparkle(img, 42, top - 20, 1); return img
@stage(1, "Golden Majesty", "five drops floating as a crown, the ruby at its heart")
def m3():
    img, top, w, h = slime("e", False)
    for i, (dx, dy, r) in enumerate(((-22, 2, 3), (-12, -6, 3.5), (0, -10, 4.5), (12, -6, 3.5), (22, 2, 3))):
        bloop(img, 42 + dx, top - 6 + dy, r, RUBY if i == 2 else GOLD)
    outline(img); sparkle(img, 42, top - 19, 2); sparkle(img, 14, top + 4, 1); sparkle(img, 70, top + 4, 1); return img

@stage(2, "Lucky Goldie", "Jackpot: a coin spins over it beside its drop")
def j1():
    img, top, w, h = slime("b", False)
    bloop(img, 34, top - 8, 3.2); coin(img, 51, top - 10, 4, 0.2)
    outline(img); return img
@stage(2, "Jackpot Goldie", "coins and a diamond tumble in the air over it")
def j2():
    img, top, w, h = slime("k", False)
    coin(img, 28, top - 6, 4, 0.0); gem(img, 42, top - 12, 4); coin(img, 56, top - 7, 4, 0.7); bloop(img, 49, top - 18, 2.5)
    outline(img); sparkle(img, 36, top - 20, 1); return img
@stage(2, "Treasure Goldie", "a whole shower of coins and gems hangs over it")
def j3():
    img, top, w, h = slime("e", False)
    for (dx, dy, r, e) in ((-24, 0, 4, 0.0), (-13, -9, 4.5, 0.5), (13, -9, 4.5, 0.0), (24, 0, 4, 0.8), (6, -16, 3.5, 0.3)): coin(img, 42 + dx, top - 6 + dy, r, e)
    gem(img, 42, top - 10, 5); gem(img, 29, top - 17, 3, [(80, 20, 120), (140, 60, 200), (190, 120, 250), (235, 210, 255)]); bloop(img, 56, top - 16, 2.6)
    outline(img); sparkle(img, 42, top - 19, 2); return img

if __name__ == "__main__":
    N = _G4.N; out = sys.argv[1]; Z = 6; CW = N * Z + 40
    f1 = ImageFont.load_default(size=30); f2 = ImageFont.load_default(size=17); f0 = ImageFont.load_default(size=34)
    rows = [("Both sides start here", 0), ("Midas: its drops become a floating crown", 1), ("Jackpot: coins and gems float over it instead", 2)]
    can = Image.new("RGB", (3 * CW + 20, 3 * (N * Z + 150) + 20), (28, 32, 44)); dr = ImageDraw.Draw(can); y = 10
    for title, r in rows:
        dr.text((24, y + 8), title, fill=(255, 255, 255), font=f0); y += 56
        for i, (row, name, says, fn) in enumerate([q for q in R if q[0] == r]):
            x = 10 + i * CW
            dr.rounded_rectangle((x + 4, y, x + CW - 4, y + N * Z + 84), 14, fill=(46, 82, 56))
            im = Image.fromarray(fn(), "RGBA").resize((N * Z, N * Z), Image.NEAREST); can.paste(im, (x + 20, y + 2), im)
            dr.text((x + 22, y + N * Z + 2), name, fill=(255, 226, 120), font=f1); dr.text((x + 22, y + N * Z + 42), says, fill=(230, 240, 230), font=f2)
        y += N * Z + 94
    can.save(out)
