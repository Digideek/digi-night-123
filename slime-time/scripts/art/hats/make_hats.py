"""Hats for slimes (Dec 1, Isaac: cosmetics that sit on the head and move with it, like a Santa-hat Poring).

  python3 make_hats.py            writes assets/sprites/hats/<hat>.png and js/hats-data.js
  python3 make_hats.py --sheet    also writes docs/hat-sheet.png (every size, enlarged) to look at

A hat is drawn on the SAME pixel grid as the slime it sits on, so it reads as part of the same drawing:
  - one drawing per head width (SIZES), so nothing is ever stretched to fit;
  - drawn at the sheets' own fineness: 2 pixels to the unit, and enlarged (the EPX rule) for the big slimes' 4;
  - same light (from the upper left), a dark outline, and a soft shadow under its rim where it meets the gel.
The game pins it to the head frame by frame (js/sprites.js headAnchor, js/hats.js).
Every hat has an anchor: the middle of the bottom of its rim. That point goes on the top of the head.
"""
import sys, os, json
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(HERE, "..", "slimes"))
from make_slimes import _epx2

# widths in FINE pixels (2 to a slime unit: every slime sheet is fine detail now, make_slimes.py HD)
SIZES = [9, 11, 13, 15, 17, 19, 21, 23, 27, 31, 35, 39, 43]
OUT = (58, 30, 8, 255)
GOLD = [(255, 247, 184, 255), (255, 218, 78, 255), (242, 178, 34, 255), (198, 128, 20, 255), (140, 84, 10, 255)]   # highlight .. deep shade
INSIDE = (150, 30, 52, 255); INSIDE_D = (104, 18, 40, 255)          # the velvet seen between the points
RED = [(255, 150, 160, 255), (232, 52, 72, 255), (150, 20, 44, 255)]
BLUE = [(190, 240, 255, 255), (64, 176, 255, 255), (24, 92, 190, 255)]
PEARL = [(255, 255, 255, 255), (214, 228, 246, 255)]
SHADOW = (20, 10, 30, 84)

def crown(W):
    """A crown W slime-pixels wide. Returns (rgba array, anchor x, anchor y)."""
    n = 3 if W < 15 else (5 if W < 31 else 7)
    hb = 2 if W < 9 else (3 if W < 15 else max(4, int(round(W * 0.2))))   # the band
    hp = max(2, int(round(W * 0.42)))                          # the points
    c = 0 if W < 9 else (1 if W < 15 else max(2, int(round(W * 0.085))))                   # how far the rim dips in the middle (it is a ring, seen from a little above)
    pearl = 1 if W >= 9 else 0
    pr = 1 if W >= 27 else 0                                   # bigger pearls on the big ones
    mx, my = 1 + pr, 1 + pearl + 2 * pr
    Wc, Hc = W + 2 * mx, my + hp + hb + c + 2
    g = np.zeros((Hc + 2, Wc), np.int8) - 1                        # -1 empty, 0..4 gold tone, 10 inside, 11 inside dark, 20.. gems
    cx = (W - 1) / 2.0
    def dip(x): return int(round(c * (1 - ((x - cx) / (W / 2.0)) ** 2))) if c else 0
    def tone(x, y_rel, h):                                     # light from the upper left
        t = (x - cx) / (W / 2.0)
        k = 2
        if t < -0.62: k = 2
        elif t < -0.2: k = 1
        elif t < 0.3: k = 2
        elif t < 0.68: k = 3
        else: k = 4
        if y_rel == 0 and k > 0: k -= 1                        # the top edge catches the light
        if y_rel == h - 1 and k < 4: k += 1                    # the bottom edge falls away
        return k
    band_top = my + hp
    # the band
    for x in range(W):
        d = dip(x)
        for r in range(hb):
            k = tone(x, r, hb)
            if hb >= 5 and r in (1, hb - 2): k = min(4, k + 1)     # a groove along the top and the bottom of a tall band
            g[band_top + d + r, mx + x] = k
    # the back of the ring, seen over the band between the points (it rises in the middle)
    if W >= 11:
        for x in range(1, W - 1):
            top = band_top - 1 - int(round((c + 1) * (1 - ((x - cx) / (W / 2.0)) ** 2)))
            for y in range(top, band_top + dip(x)):
                if g[y, mx + x] < 0: g[y, mx + x] = 11 if y == top else 10
    # the points
    centres = [cx + (i - (n - 1) / 2.0) * (W - 1 - (1 if W < 11 else 2)) / (n - 1) for i in range(n)]
    hw = max(1.0, ((W - 1 - (1 if W < 11 else 2)) / float(n - 1)) * 0.5)      # wide at the foot: the points meet along the band
    tips = []
    for i, tc in enumerate(centres):
        mid = (i == (n - 1) // 2)
        h = hp if mid else max(2, hp - (1 if W >= 11 else 0) - (1 if (n >= 5 and i in (0, n - 1)) else 0) - (1 if (n == 7 and i % 2 == 1) else 0))
        lean = 0 if mid else (-1 if tc < cx else 1) * (1 if W >= 13 else 0)
        for r in range(h):                                     # r = 0 at the tip
            half = hw * (r + 0.15) / h if r else 0.0           # a real triangle: one pixel at the tip, the full width at the foot
            off = lean * (1 - r / float(h))                    # the outer points flare a little
            y = band_top - h + r
            for x in range(W):
                if abs(x - (tc + off)) <= half + 0.05:
                    yy = y + dip(x)
                    if 0 <= yy < Hc and g[yy, mx + x] in (-1, 10, 11):
                        t = tone(x, 1, 3)
                        if x - (tc + off) < -half * 0.3 and t > 0: t -= 1     # each point has its own lit side
                        elif x - (tc + off) > half * 0.4 and t < 4: t += 1
                        g[yy, mx + x] = t
        tips.append((int(round(tc + lean)), band_top - h + dip(int(round(tc)))))
    # pearls on the tips
    if pearl:
        for (tx, ty) in tips:
            tx = max(0, min(W - 1, tx))
            if ty - 1 >= 0: g[ty - 1, mx + tx] = 30
            if pr and ty - 2 >= 0:
                for dy, dx, v in ((-2, 0, 30), (-1, -1, 30), (-1, 1, 31), (-3, 0, 30), (-2, -1, 30), (-2, 1, 31)):
                    if 0 <= mx + tx + dx < Wc and ty + dy >= 0: g[ty + dy, mx + tx + dx] = v
    # gems on the band: a red one in the middle, blue ones under the other points; they grow with the crown
    gy = band_top + (hb - 1) // 2
    xc = int(round(cx))
    def gem(x0, pal, r):
        y0 = gy + dip(x0)
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if abs(dx) + abs(dy) > r: continue
                yy, xx = y0 + dy, mx + x0 + dx
                if not (0 <= yy < Hc and 0 <= xx < Wc) or g[yy, xx] < 0: continue
                g[yy, xx] = pal + (0 if (dx + dy < 0 and r > 0) else (2 if (dx + dy > 0 and r > 0) else 1))
    rg = 0 if W < 17 else (1 if W < 35 else 2)
    if hb < 3 and rg: rg = 0
    gem(xc, 20, min(rg, (hb - 1) // 2))
    if W >= 9:
        for tc in centres:
            if abs(tc - cx) < 1: continue
            gem(int(round(tc)), 25, max(0, min(rg, (hb - 1) // 2) - (1 if rg else 0)) if W < 35 else 1)
    # to colour, with a dark outline all round and a soft shadow under the rim
    a = np.zeros((Hc, Wc, 4), np.uint8)
    PAL = {10: INSIDE, 11: INSIDE_D, 20: RED[0], 21: RED[1], 22: RED[2], 25: BLUE[0], 26: BLUE[1], 27: BLUE[2], 30: PEARL[0], 31: PEARL[1]}
    for y in range(Hc):
        for x in range(Wc):
            v = g[y, x]
            if v < 0: continue
            a[y, x] = GOLD[v] if v < 5 else PAL[v]
    solid = g >= 0
    for y in range(Hc):
        for x in range(Wc):
            if solid[y, x]: continue
            near = False
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < Hc and 0 <= xx < Wc and solid[yy, xx]: near = True
            if near: a[y, x] = OUT
    for x in range(Wc):                                        # the shadow: one row under the outline of the rim
        ys = np.nonzero(a[:, x, 3])[0]
        if len(ys) and ys[-1] + 1 < Hc and mx <= x < mx + W: a[ys[-1] + 1, x] = SHADOW
    ax = mx + cx; ay = band_top + c + hb                      # the middle of the bottom of the rim (the row under the gold)
    return a, ax, ay

def _finish(g, PALc, W, mx, ay_row):
    """grid of colour codes -> picture with a dark outline and a soft shadow under the rim"""
    Hc, Wc = g.shape
    for _ in range(3):                                         # no slits where the curved rim meets the straight part above it
        for y in range(1, Hc - 1):
            for x in range(Wc):
                if g[y, x] < 0 and g[y - 1, x] >= 0 and (g[y + 1, x] >= 0 or (y + 2 < Hc and g[y + 2, x] >= 0)): g[y, x] = g[y - 1, x]
    a = np.zeros((Hc, Wc, 4), np.uint8)
    for y in range(Hc):
        for x in range(Wc):
            if g[y, x] >= 0: a[y, x] = PALc[int(g[y, x])]
    solid = g >= 0
    for y in range(Hc):
        for x in range(Wc):
            if solid[y, x]: continue
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < Hc and 0 <= xx < Wc and solid[yy, xx]: a[y, x] = PALc["out"]; break
    for x in range(Wc):
        ys = np.nonzero(a[:, x, 3])[0]
        if len(ys) and ys[-1] + 1 < Hc: a[ys[-1] + 1, x] = SHADOW
    return a, mx + (W - 1) / 2.0, ay_row

def _lit(x, cx, half):
    """0 lightest .. 3 darkest across a rounded thing lit from the upper left"""
    t = (x - cx) / max(1.0, half)
    return 1 if t < -0.55 else (0 if t < -0.1 else (1 if t < 0.35 else (2 if t < 0.7 else 3)))

def tophat(W):
    """A silk top hat with a red band."""
    cx = (W - 1) / 2.0; c = 0 if W < 11 else (1 if W < 23 else 2)
    brim = 1 if W < 15 else 2; band = max(1, int(round(W * 0.09))); tall = max(4, int(round(W * 0.62)))
    cw = max(3, int(round(W * 0.62))); mx, my = 1, 1
    Hc = my + tall + brim + c + 3; g = np.zeros((Hc, W + 2), np.int16) - 1
    def dip(x): return int(round(c * (1 - ((x - cx) / (W / 2.0)) ** 2))) if c else 0
    x0 = int(round(cx - (cw - 1) / 2.0))
    for i in range(cw):
        x = x0 + i
        flare = 1 if (W >= 15 and (i == 0 or i == cw - 1)) else 0          # the crown of the hat widens a touch at the top
        for r in range(tall):
            k = _lit(x, cx, cw / 2.0)
            y = my + r + dip(x)
            if r == 0 and W >= 9: k = max(0, k - 1)
            g[y, mx + x] = k
            if r >= tall - band - (1 if W >= 15 else 0) and r < tall - (1 if W >= 15 else 0): g[y, mx + x] = 10 + min(2, k)
        if flare:
            xx = x + (-1 if i == 0 else 1)
            for r in range(0, max(1, tall // 4)): g[my + r + dip(x), mx + xx] = _lit(xx, cx, cw / 2.0)
    for x in range(W):
        for r in range(brim): g[my + tall + r + dip(x), mx + x] = min(3, _lit(x, cx, W / 2.0) + (1 if r == brim - 1 and brim > 1 else 0))
    if W >= 17:                                                             # a sheen down the lit side
        for r in range(2, tall - band - 2): g[my + r + dip(x0 + 1), mx + x0 + max(1, cw // 5)] = 4
    P = {0: (92, 96, 120, 255), 1: (58, 60, 82, 255), 2: (38, 38, 56, 255), 3: (24, 22, 36, 255), 4: (150, 158, 190, 255),
         10: (255, 104, 110, 255), 11: (226, 48, 66, 255), 12: (150, 22, 44, 255), "out": (10, 8, 18, 255)}
    return _finish(g, P, W, mx, my + tall + brim + c)

def partyhat(W):
    """A striped party cone with a pompom."""
    cx = (W - 1) / 2.0; c = 0 if W < 11 else (1 if W < 23 else 2)
    base = max(3, int(round(W * 0.66))); tall = max(4, int(round(W * 0.85))); pom = 1 if W < 15 else (2 if W < 29 else 3)
    mx, my = 1, 1 + pom * 2
    Hc = my + tall + c + 3; g = np.zeros((Hc, W + 2), np.int16) - 1
    def dip(x): return int(round(c * (1 - ((x - cx) / (base / 2.0)) ** 2))) if c else 0
    for r in range(tall):
        half = (base / 2.0) * (r + 0.6) / tall
        for x in range(W):
            if abs(x - cx) <= half:
                stripe = int((r + (x - cx) * 0.9) // max(2, tall / 4.0)) % 2
                k = _lit(x, cx, max(1.0, half))
                y = my + r + (max(0, min(c, dip(x))) if r >= tall - 2 else 0)
                g[y, mx + x] = (0 if stripe else 10) + min(2, k)
    for dy in range(-pom, pom + 1):
        for dx in range(-pom, pom + 1):
            if dx * dx + dy * dy <= pom * pom + (1 if pom > 1 else 0):
                y, x = my - pom + dy + 1, mx + int(round(cx)) + dx
                if 0 <= y < Hc and 0 <= x < W + 2: g[y, x] = 20 if (dx + dy < 0) else (21 if dx + dy < pom else 22)
    P = {0: (255, 232, 110, 255), 1: (255, 196, 46, 255), 2: (214, 140, 22, 255), 10: (120, 214, 255, 255), 11: (54, 150, 240, 255), 12: (30, 86, 180, 255),
         20: (255, 190, 220, 255), 21: (255, 110, 170, 255), 22: (190, 50, 120, 255), "out": (40, 26, 60, 255)}
    return _finish(g, P, W, mx, my + tall + c)

def wintercap(W):
    """A red winter cap: fluffy white trim, and a bobble on a tip that flops to one side."""
    cx = (W - 1) / 2.0; c = 0 if W < 11 else (1 if W < 23 else 2)
    trim = 2 if W < 15 else (3 if W < 29 else 4); tall = max(4, int(round(W * 0.6))); pom = 1 if W < 15 else (2 if W < 29 else 3)
    mx, my = 1 + pom, 1 + pom
    Wc = W + 2 + 2 * pom; Hc = my + tall + trim + c + 3; g = np.zeros((Hc, Wc), np.int16) - 1
    def dip(x): return int(round(c * (1 - ((x - cx) / (W / 2.0)) ** 2))) if c else 0
    tipx = cx + W * 0.34                                                    # the tip leans over to the right
    for r in range(tall):
        f = (r + 0.5) / tall                                                # 0 at the tip .. 1 at the trim
        mid = tipx + (cx - tipx) * (f ** 0.7); half = max(0.6, (W * 0.46) * (f ** 0.85))
        for x in range(-pom, W + pom):
            if abs(x - mid) <= half and 0 <= mx + x < Wc:
                g[my + r + (dip(min(W - 1, max(0, x))) if f > 0.8 else 0), mx + x] = min(2, _lit(x, mid, half))
    for x in range(W):
        for r in range(trim):
            k = 10 if r < trim - 1 else 11
            if (x + r) % 3 == 0 and r > 0: k = 11                           # a little fluff
            if _lit(x, cx, W / 2.0) >= 3: k = 12
            g[my + tall + r + dip(x), mx + x] = k
    px_, py_ = int(round(tipx + pom * 0.6)), my + pom - 1
    for dy in range(-pom, pom + 1):
        for dx in range(-pom, pom + 1):
            if dx * dx + dy * dy <= pom * pom + (1 if pom > 1 else 0):
                y, x = py_ + dy, mx + px_ + dx
                if 0 <= y < Hc and 0 <= x < Wc: g[y, x] = 10 if dx + dy < pom else 12
    P = {0: (255, 110, 104, 255), 1: (226, 44, 52, 255), 2: (156, 20, 40, 255), 10: (255, 255, 255, 255), 11: (226, 234, 248, 255), 12: (184, 198, 226, 255), "out": (60, 16, 30, 255)}
    a, ax, ay = _finish(g, P, W, mx, my + tall + trim + c)
    return a, ax, ay

HATS = {"crown": crown, "tophat": tophat, "partyhat": partyhat, "wintercap": wintercap}


def build(sheet=False):
    out_dir = os.path.join(ROOT, "assets", "sprites", "hats"); os.makedirs(out_dir, exist_ok=True)
    data = {}
    for name, fn in HATS.items():
        tiles = []
        for W in SIZES:
            a, ax, ay = fn(W)
            tiles.append((W, 2, a, ax, ay))                             # drawn at 2 pixels to the unit (small and middling slimes)
            tiles.append((W, 4, _epx2(a), ax * 2 + 0.5, ay * 2))         # and enlarged for the big ones' sheets (4 to the unit)
        Wt = sum(t[2].shape[1] + 1 for t in tiles); Ht = max(t[2].shape[0] for t in tiles)
        atlas = np.zeros((Ht, Wt, 4), np.uint8); x = 0; recs = []
        for (W, den, a, ax, ay) in tiles:
            h, w = a.shape[:2]; atlas[:h, x:x + w] = a
            recs.append({"fit": W, "den": den, "x": x, "y": 0, "w": w, "h": h, "ax": round(ax, 2), "ay": round(ay, 2)})
            x += w + 1
        Image.fromarray(atlas, "RGBA").save(os.path.join(out_dir, name + ".png"))
        data[name] = {"src": "assets/sprites/hats/" + name + ".png", "tiles": recs}
        if sheet:
            os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
            k = 6; pad = 10; tiles_s = [t for t in tiles if t[1] == 2]
            bw = sum(t[2].shape[1] * k + pad for t in tiles_s) + pad
            bh = max(t[2].shape[0] * k for t in tiles_s) + 2 * pad
            im = Image.new("RGBA", (bw, bh), (92, 168, 96, 255)); x = pad
            for (W, den, a, ax, ay) in tiles_s:
                kk = k
                t = Image.fromarray(a, "RGBA").resize((a.shape[1] * kk, a.shape[0] * kk), Image.NEAREST)
                im.alpha_composite(t, (x, pad)); x += t.width + pad
            im.save(os.path.join(ROOT, "docs", "hat-sheet-" + name + ".png"))
    js = "/* Made by scripts/art/hats/make_hats.py. Do not edit by hand. */\n(function (g) { g.DBH = g.DBH || {}; g.DBH.HATS_DATA = " + json.dumps(data, separators=(",", ":")) + "; })(typeof window !== \"undefined\" ? window : this);\n"
    open(os.path.join(ROOT, "js", "hats-data.js"), "w").write(js)
    return data

if __name__ == "__main__":
    d = build("--sheet" in sys.argv)
    for k in d: print(k, len(d[k]["tiles"]), "drawings")
