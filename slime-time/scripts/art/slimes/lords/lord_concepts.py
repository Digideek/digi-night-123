"""Biome lord concepts (Dec 4, Isaac: "make them look a little bit different than what we become... a unique biome boss
that you can't play as... whatever element it is, make it more unique... stylized and cool and aggressive... cool and
scary"). One lord per biome: Jelly Plains, Native Forest, Dry Crust, Freezeland, Sludge Marsh, Ember Crags, Circuit City,
Gloom. Still slimes (round body, no limbs), but mean: angled glowing eyes under a heavy brow, a monster maw, and its
biome grown into its body.
   python3 lord_concepts.py out.png"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

W = H = 128
BASE = 116
SCALE = 3
CX = W // 2
YY, XX = np.mgrid[0:H, 0:W].astype(float)
LIGHT = np.array([-0.55, -0.7, 0.45]); LIGHT /= np.linalg.norm(LIGHT)


def hexc(s): s = s.lstrip("#"); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
def ramp(*c): return np.array([hexc(x) for x in c], float)
def sample(r, t):
    t = np.clip(t, 0, 1) * (len(r) - 1); i = np.clip(np.floor(t).astype(int), 0, len(r) - 2); f = (t - i)[..., None]
    return r[i] * (1 - f) + r[i + 1] * f


class Art:
    def __init__(self): self.rgb = np.zeros((H, W, 3)); self.a = np.zeros((H, W))
    def paint(self, m, col, alpha=1.0):
        col = np.broadcast_to(np.asarray(col, float), (H, W, 3)); al = (m.astype(float) if m.dtype == bool else m) * alpha
        self.rgb = self.rgb * (1 - al[..., None]) + col * al[..., None]; self.a = np.maximum(self.a, (al > 0).astype(float))
    def put(self, x, y, col, alpha=1.0):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H: self.rgb[y, x] = self.rgb[y, x] * (1 - alpha) + np.array(col, float) * alpha; self.a[y, x] = 1
    def outline(self, col):
        a = self.a > 0.5; o = ndi.binary_dilation(a) & ~a; self.paint(o, col)
    def image(self): return Image.fromarray(np.dstack([np.clip(self.rgb, 0, 255), self.a * 255]).astype(np.uint8), "RGBA")


def blob(w, h, squash=0.0, flat=0.0):
    w = w * 1.05; h = h * 0.84
    top = BASE - h; y = np.clip((YY - top) / h, 0, 1)
    dome = np.sqrt(np.clip(1 - (1 - y) ** 2, 0, 1)) ** (1 - flat)
    half = w * (dome * (1 - 0.08 * y ** 8) + (0.08 + squash) * y ** 4)
    return (np.abs(XX - CX) <= half) & (YY >= top) & (YY <= BASE)


def body(art, m, R, glow=None, gloss=True):
    ys, xs = np.nonzero(m); top = ys.min(); h = BASE - top; w = (xs.max() - xs.min()) / 2
    nx = (XX - CX) / (w * 1.1); ny = (YY - (top + h * 0.55)) / (h * 1.05) - 0.15
    nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0.05, 1)); N = np.stack([nx, ny, nz], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    sh = (N @ LIGHT) * 0.5 + 0.5
    yy = np.clip((YY - top) / h, 0, 1)
    col = sample(R, sh ** 1.4) * (1 - 0.35 * yy[..., None] ** 2)
    if glow is not None:
        g = np.exp(-(((XX - CX) / (w * 0.5)) ** 2 + ((YY - top - h * 0.6) / (h * 0.35)) ** 2))
        col = col * (1 - 0.4 * g[..., None]) + np.array(glow, float) * 0.4 * g[..., None]
    art.paint(m, col)
    rim = m & ~ndi.binary_erosion(m, iterations=1); art.paint(rim & (XX > CX + 4), R[-2], 0.6)
    if gloss:
        gx, gy = CX - w * 0.5, top + h * 0.25
        g1 = (((XX - gx) / (w * 0.22)) ** 2 + ((YY - gy) / (h * 0.1)) ** 2 <= 1); g2 = (((XX - gx - 1.5) / (w * 0.22)) ** 2 + ((YY - gy - 1.5) / (h * 0.1)) ** 2 <= 1)
        art.paint(g1 & ~g2 & m, R[-1], 0.7)
    return top, h, w


def eyes(art, ey, sep, ew, eh, col, core, brow, tilt=0.55, slit=False, n=2):
    """angry eyes: almonds tilted down toward the middle, a glowing core, a heavy brow wedge pressing down on them"""
    for sx in ((-1, 1) if n == 2 else (0,)):
        x = CX + sx * sep / 2
        u = (XX - x); v = (YY - ey) - sx * tilt * u * -1 * 0.0
        # tilt: the inner corner lower
        v = (YY - ey) + (-sx) * tilt * (XX - x) * -1
        m = (u / ew) ** 2 + (v / eh) ** 2 <= 1
        m &= v > -eh * 0.35 - (-sx) * 0                     # the top of the eye cut flat by the brow
        art.paint(m, col)
        if slit: art.paint(m & (np.abs(u) <= 0.8), core)
        else:
            c = ((u / (ew * 0.45)) ** 2 + ((v - eh * 0.1) / (eh * 0.5)) ** 2 <= 1) & m; art.paint(c, core)
        # brow: a dark wedge above, sloping down to the middle
        bw = (np.abs(u) <= ew * 1.25) & (v < -eh * 0.35) & (v > -eh * 0.35 - 3 - (-sx) * 0.0) & (v > -eh * 1.2)
        art.paint(bw, brow)
        # a little glow round the eye
        gl = ((u / (ew * 1.8)) ** 2 + (v / (eh * 1.8)) ** 2 <= 1) & ~m & (art.a > 0.5)
        art.paint(gl, core, 0.18)


def maw(art, my, w, h, inside, teeth, edge, jag=4, rng=None):
    """a wide, jagged monster mouth"""
    rng = rng or np.random.default_rng(1)
    u = (XX - CX) / w; v = (YY - my) / h
    m = (u ** 2 + (v * (1.6 if True else 1)) ** 2 <= 1) & (v > -0.25)
    art.paint(m, inside)
    xs = np.arange(int(CX - w) + 1, int(CX + w))
    for i, x in enumerate(xs[::jag]):
        top_y = my - h * 0.25 + 0.5; L = rng.uniform(2, 4)
        for k in range(int(L)):
            for dx in range(-max(0, int((L - k) / 2)), max(1, int((L - k) / 2)) + 1): art.put(x + jag / 2 + dx, top_y + k, teeth)
    for i, x in enumerate(xs[jag // 2::jag]):
        yb = my + h * 0.55; L = rng.uniform(1.5, 3)
        for k in range(int(L)):
            for dx in range(-max(0, int((L - k) / 2)), max(1, int((L - k) / 2)) + 1):
                if m[int(min(H - 1, yb - k)), int(min(W - 1, max(0, x + dx)))]: art.put(x + dx, yb - k, teeth)
    o = ndi.binary_dilation(m) & ~m; art.paint(o & (art.a > 0.5), edge)


def spike(art, x, base, h, w, R, edge, lean=0.0):
    tip = base - h; t = np.clip((YY - tip) / max(1, h), 0, 1); half = w * t ** 0.9
    cx = x + lean * (base - YY)
    m = (np.abs(XX - cx) <= half) & (YY >= tip) & (YY <= base)
    l = XX < cx; art.paint(m & l, R[-2]); art.paint(m & ~l, R[1]); art.paint(m & (np.abs(XX - cx) < 0.7), R[-1], 0.6)
    o = ndi.binary_dilation(m) & ~m & (art.a < 0.5); art.paint(o, edge)


def walk_line(art, x, y, ang, n, col, wobble=0.5, rng=None, alpha=1.0, mask=None, branch=0.0, width=1):
    rng = rng or np.random.default_rng(3)
    for s in range(n):
        if mask is None or (0 <= int(y) < H and 0 <= int(x) < W and mask[int(y), int(x)]):
            art.put(x, y, col, alpha)
            if width > 1: art.put(x + 1, y, col, alpha * 0.7)
        if branch and rng.random() < branch:
            walk_line(art, x, y, ang + rng.choice([-1, 1]) * 1.0, n // 3, col, wobble, rng, alpha * 0.8, mask, 0, 1)
        x += math.cos(ang); y += math.sin(ang); ang += rng.uniform(-wobble, wobble)


def drips(art, m, R, n, seed, length=(3, 7)):
    rng = np.random.default_rng(seed); ys, xs = np.nonzero(m)
    bottom = {}
    for x in range(W):
        col = np.nonzero(m[:, x])[0]
        if len(col): bottom[x] = col
    edge_pts = [(x, ys_.min()) for x, ys_ in bottom.items()]
    for i in rng.choice(len(edge_pts), min(n, len(edge_pts)), replace=False):
        x, y = edge_pts[i]
        L = rng.integers(*length)
        for k in range(L): art.put(x, y + k + 1, R[2] if k < L - 1 else R[3]); art.put(x + 1, y + k + 1, R[1], 0.7) if k < L - 2 else None


def shadow(art, w):
    m = ((XX - CX) / (w + 6)) ** 2 + ((YY - BASE - 1) / 3) ** 2 <= 1; art.paint(m, (14, 12, 22), 0.45)


# ------------------------------------------------------------------------------------------------- the lords
L = []
def lord(name, biome, says):
    def d(fn): L.append((name, biome, says, fn)); return fn
    return d


@lord("Gorgemaw", "Jelly Plains", "a glutton; what it ate floats inside")
def plains():
    a = Art(); R = ramp("#0d3a24", "#1d6a3e", "#34a05a", "#5ccc78", "#a8f0b4", "#e8fff0"); shadow(a, 46)
    m = blob(46, 76, squash=0.1)
    top, h, w = body(a, m, R, glow=(120, 240, 150))
    rng = np.random.default_rng(5)
    # swallowed things: bones and an old helmet, dim inside the gel
    for x, y, r in ((CX - 22, BASE - 22, 5), (CX + 20, BASE - 26, 4), (CX + 4, BASE - 14, 3)):
        mm = ((XX - x) / r) ** 2 + ((YY - y) / (r * 0.6)) ** 2 <= 1; a.paint(mm & m, (60, 90, 70), 0.55)
    for x0, y0, ang in ((CX - 30, BASE - 34, 0.4), (CX + 10, BASE - 40, -0.3)):
        walk_line(a, x0, y0, ang, 12, (210, 220, 190), 0.05, rng, 0.6, m, width=2)
    eyes(a, top + h * 0.33, 34, 8, 5, (20, 8, 10), (255, 60, 40), (8, 30, 16), tilt=0.5)
    maw(a, top + h * 0.6, 26, 11, (30, 6, 14), (240, 236, 210), (8, 30, 16), jag=5, rng=rng)
    drips(a, m, R, 6, 2)
    a.outline((6, 24, 14)); return a


@lord("Rootwarden", "Native Forest", "bark armour, antler branches")
def forest():
    a = Art(); R = ramp("#10200e", "#22401a", "#3a6a2a", "#5a9440", "#8ec46a", "#d4f0b0"); RB = ramp("#1e120a", "#3a2414", "#5a3a20", "#7e5430", "#a87a4a")
    shadow(a, 42)
    rng = np.random.default_rng(8)
    # antlers: two thick dark branches, each with tines
    for sx in (-1, 1):
        x, y, ang = CX + sx * 14, BASE - 50, -math.pi / 2 - sx * 0.55
        for k in range(26):
            for d in (-1, 0, 1): a.put(x + d, y, (46, 30, 16) if d else (78, 52, 28))
            if k in (9, 17):
                tx, ty, ta = x, y, ang - sx * 0.9
                for j in range(8): a.put(tx, ty, (60, 40, 22)); a.put(tx + 1, ty, (46, 30, 16)); tx += math.cos(ta); ty += math.sin(ta)
            x += math.cos(ang); y += math.sin(ang); ang += sx * 0.035
    m = blob(42, 66)
    top, h, w = body(a, m, R)
    # bark plates on the top half
    for i in range(14):
        x = CX + rng.uniform(-w * 0.85, w * 0.85); y = top + rng.uniform(2, h * 0.45)
        pm = (((XX - x) / rng.uniform(5, 9)) ** 2 + ((YY - y) / rng.uniform(3, 5)) ** 2 <= 1) & m
        a.paint(pm, sample(RB, 0.3 + 0.7 * np.clip((x - CX) / -w * 0.5 + 0.5, 0, 1) * np.ones((H, W))))
        a.paint(ndi.binary_dilation(pm) & ~pm & m, RB[0], 0.8)
    for i in range(10): walk_line(a, CX + rng.uniform(-w, w), top + h * rng.uniform(0.5, 0.9), math.pi / 2, rng.integers(4, 10), (30, 60, 20), 0.4, rng, 0.8, m)
    eyes(a, top + h * 0.42, 30, 7, 4, (16, 10, 4), (255, 190, 40), (20, 12, 6), tilt=0.6)
    maw(a, top + h * 0.66, 20, 8, (14, 8, 4), (200, 180, 140), (20, 12, 6), jag=4, rng=rng)
    a.outline((10, 16, 6)); return a


@lord("Sunscour", "Dry Crust", "cracked sandstone, slit eyes")
def desert():
    a = Art(); R = ramp("#3a2410", "#6a4420", "#a07038", "#cfa060", "#ecd09a", "#fff4d8"); shadow(a, 46)
    m = blob(46, 64, squash=0.12, flat=0.15)
    top, h, w = body(a, m, R, gloss=False)
    rng = np.random.default_rng(11)
    # plates: cracks across the whole body
    for i in range(9): walk_line(a, CX + rng.uniform(-w, w), top + rng.uniform(2, h * 0.9), rng.uniform(0, 6.28), 26, (60, 34, 14), 0.25, rng, 0.9, m, 0.05)
    # a ridge of sandstone spikes down the back
    for dx, hh in ((-22, 9), (-12, 14), (0, 18), (12, 14), (22, 9)): spike(a, CX + dx, top + 6 + abs(dx) * 0.25, hh, 4, R, (40, 22, 8), -dx * 0.012)
    eyes(a, top + h * 0.4, 32, 8, 4, (255, 200, 60), (20, 10, 0), (60, 34, 14), tilt=0.55, slit=True)
    maw(a, top + h * 0.66, 22, 8, (40, 14, 4), (255, 240, 200), (40, 22, 8), jag=6, rng=rng)
    a.outline((34, 18, 6)); return a


@lord("Rimefang", "Freezeland", "icicle crown and spines")
def snow():
    a = Art(); R = ramp("#0e2a4a", "#24508a", "#4f86c8", "#8cc0ec", "#c8e8ff", "#ffffff"); shadow(a, 42)
    m = blob(42, 64)
    top, h, w = body(a, m, R, glow=(200, 235, 255))
    rng = np.random.default_rng(14)
    for dx, hh, ln in ((-24, 12, 0.35), (-15, 20, 0.18), (-6, 26, 0.05), (4, 30, -0.03), (13, 22, -0.15), (22, 14, -0.32), (29, 8, -0.5)):
        spike(a, CX + dx, top + 8 + abs(dx) * 0.3, hh, 3.5, R, (10, 30, 60), ln)
    # icicles hanging off its lower edge
    for x in range(int(CX - w * 0.85), int(CX + w * 0.85), 7):
        col = np.nonzero(m[:, x])[0]
        if not len(col): continue
        y0 = top + h * 0.75 + rng.uniform(-2, 2); L = int(rng.uniform(3, 7))
        for k in range(L): a.put(x, y0 + k, R[-2] if k < L - 1 else R[-1])
    for i in range(6): walk_line(a, CX + rng.uniform(-w * 0.7, w * 0.7), top + h * rng.uniform(0.2, 0.8), rng.uniform(0, 6.28), 12, (230, 245, 255), 0.4, rng, 0.6, m, 0.15)
    eyes(a, top + h * 0.4, 30, 7, 4, (10, 20, 40), (120, 255, 255), (8, 24, 50), tilt=0.6)
    maw(a, top + h * 0.64, 20, 8, (8, 20, 44), (240, 250, 255), (8, 24, 50), jag=4, rng=rng)
    for i in range(10): a.put(CX + rng.uniform(-14, 14), top + h * 0.72 + rng.uniform(0, 6), (230, 250, 255), 0.5)
    a.outline((6, 18, 40)); return a


@lord("Bogmother", "Sludge Marsh", "toxic, bubbling, too many eyes")
def swamp():
    a = Art(); R = ramp("#1a1030", "#36205a", "#5a3a7a", "#7a5a8a", "#8aa04a", "#c8f06a"); shadow(a, 48)
    m = blob(48, 60, squash=0.18, flat=0.2)
    top, h, w = body(a, m, R)
    rng = np.random.default_rng(17)
    # toxic green pooling in its lower half
    tox = m & (YY > top + h * 0.55) & (np.sin(XX * 0.3) * 3 + YY > top + h * 0.6)
    a.paint(tox, (90, 170, 40), 0.55)
    for i in range(12):
        x, y, r = CX + rng.uniform(-w * 0.8, w * 0.8), top + rng.uniform(h * 0.2, h * 0.9), rng.uniform(1.5, 3.5)
        bm = ((XX - x) ** 2 + (YY - y) ** 2 <= r * r) & m; a.paint(bm, (170, 240, 90), 0.7); a.put(x - r * 0.4, y - r * 0.4, (240, 255, 200))
    # many eyes, all glaring
    for x, y, s in ((-16, 0.34, 6), (16, 0.34, 6), (0, 0.22, 4), (-28, 0.5, 3.5), (28, 0.5, 3.5), (-8, 0.12, 3), (9, 0.14, 2.5)):
        mm = ((XX - CX - x) / s) ** 2 + ((YY - top - h * y) / (s * 0.7)) ** 2 <= 1; a.paint(mm, (230, 255, 80))
        a.paint(mm & (np.abs(XX - CX - x) <= 0.8), (20, 10, 0))
        a.paint(((XX - CX - x) / (s * 1.2)) ** 2 + ((YY - top - h * y + s * 0.6) / 1.4) ** 2 <= 1, (20, 10, 30))
    maw(a, top + h * 0.66, 24, 9, (20, 40, 6), (220, 230, 160), (14, 8, 24), jag=5, rng=rng)
    drips(a, m, ramp("#2a4010", "#5a9020", "#8ac83a", "#c8f06a"), 9, 5, (4, 10))
    a.outline((12, 6, 20)); return a


@lord("Cinderhorn", "Ember Crags", "obsidian, lava cracks, flame mane")
def volcano():
    a = Art(); R = ramp("#0a0608", "#1c1216", "#2e2024", "#463238", "#6a4c50", "#8a6a6a"); shadow(a, 44)
    rng = np.random.default_rng(20)
    # flame mane behind it
    for i in range(22):
        ang = math.pi + i / 21 * math.pi; r0 = 40 + rng.uniform(0, 10)
        x, y = CX + math.cos(ang) * 34, BASE - 40 + math.sin(ang) * 34
        L = rng.uniform(10, 20)
        for k in range(int(L)):
            t = k / L; col = (255, int(230 - 160 * t), int(120 - 110 * t))
            a.put(x + math.cos(ang) * k * 0.8 + math.sin(k * 0.7 + i) * 1.2, y + math.sin(ang) * k * 0.8 - k * 0.3, col, 1 - t * 0.6)
            a.put(x + math.cos(ang) * k * 0.8 + 1, y + math.sin(ang) * k * 0.8 - k * 0.3, (255, 120, 30), (1 - t) * 0.6)
    m = blob(44, 66)
    top, h, w = body(a, m, R, gloss=False)
    # lava cracks, glowing
    for i in range(8): walk_line(a, CX + rng.uniform(-w, w), top + rng.uniform(h * 0.2, h * 0.95), rng.uniform(0, 6.28), 30, (255, 140, 30), 0.35, rng, 1.0, m, 0.08)
    lava = m & (ndi.uniform_filter((a.rgb[..., 0] > 240).astype(float), 3) > 0.15); a.paint(lava & ~(a.rgb[..., 0] > 240), (200, 60, 10), 0.6)
    for sx in (-1, 1): walk_line(a, CX + sx * 20, top + 10, -math.pi / 2 - sx * 0.9, 22, (40, 30, 34), 0.0, rng, 1.0, None, 0, 3) or None
    for sx in (-1, 1):
        for k in range(18):
            ang = -math.pi / 2 - sx * (0.9 - k * 0.05); x = CX + sx * 20 + sx * k * 0.9; y = top + 10 - k * 0.95
            for d in range(-1, 2): a.put(x + d, y, (70 if d else 110, 56 if d else 90, 60 if d else 90))
    eyes(a, top + h * 0.42, 30, 7, 4, (40, 4, 0), (255, 230, 80), (6, 2, 2), tilt=0.6)
    maw(a, top + h * 0.66, 22, 9, (255, 110, 10), (40, 30, 30), (6, 2, 2), jag=4, rng=rng)
    a.outline((4, 2, 4)); return a


@lord("Overclock", "Circuit City", "glowing circuits, red visor")
def circuit():
    a = Art(); R = ramp("#0a1018", "#16222e", "#243444", "#344a5e", "#4e6a84", "#7a9ab8"); shadow(a, 42)
    m = blob(42, 64, flat=0.1)
    top, h, w = body(a, m, R)
    rng = np.random.default_rng(23)
    # circuit traces: straight runs with right-angle turns, ending in pads
    for i in range(14):
        x, y = CX + rng.uniform(-w * 0.9, w * 0.9), top + rng.uniform(h * 0.15, h * 0.95)
        d = rng.choice([(1, 0), (-1, 0), (0, 1), (0, -1)])
        for s in range(rng.integers(8, 20)):
            if 0 <= int(y) < H and 0 <= int(x) < W and m[int(y), int(x)]: a.put(x, y, (40, 230, 255), 0.9)
            x += d[0]; y += d[1]
            if rng.random() < 0.15: d = (d[1], d[0]) if rng.random() < 0.5 else (-d[1], -d[0])
        if 0 <= int(y) < H and 0 <= int(x) < W and m[int(y), int(x)]:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1): a.put(x + dx, y + dy, (150, 255, 255), 0.9)
    # antennae
    for sx in (-1, 1):
        for k in range(16): a.put(CX + sx * (10 + k * 0.5), top + 4 - k, (60, 80, 100))
        a.put(CX + sx * 18, top - 13, (255, 40, 40)); a.put(CX + sx * 18 + 1, top - 13, (255, 120, 120))
    # one wide visor in place of eyes
    vy = top + h * 0.38
    vm = (np.abs(XX - CX) <= 26) & (np.abs(YY - vy) <= 4 - (np.abs(XX - CX) / 26) * 2) & m
    a.paint(vm, (40, 0, 4)); a.paint(vm & (np.abs(YY - vy) <= 1), (255, 40, 30))
    a.paint(vm & (np.abs(YY - vy) <= 1) & (np.abs(XX - CX - 6) <= 4), (255, 200, 180))
    a.paint((np.abs(XX - CX) <= 30) & (YY < vy - 3) & (YY > vy - 7) & m, (8, 12, 18))
    # a grille for a mouth
    gm = (np.abs(XX - CX) <= 14) & (np.abs(YY - (top + h * 0.64)) <= 4) & m
    a.paint(gm, (6, 8, 12)); a.paint(gm & ((XX.astype(int) % 3) == 0), (40, 230, 255), 0.7)
    a.outline((2, 4, 8)); return a


@lord("Hollow King", "Gloom", "a glitching void full of eyes")
def gloom():
    a = Art(); R = ramp("#04020a", "#0c0618", "#180c2e", "#281648", "#3e2468", "#6a3aa8"); shadow(a, 44)
    rng = np.random.default_rng(29)
    m = blob(44, 68)
    top, h, w = body(a, m, R, glow=(90, 30, 160), gloss=False)
    # smoke tendrils rising off it
    for i in range(10):
        walk_line(a, CX + rng.uniform(-w * 0.8, w * 0.8), top + rng.uniform(0, 8), -math.pi / 2 + rng.uniform(-0.5, 0.5), 18, (60, 30, 110), 0.3, rng, 0.6)
    # glitch: rows of it shifted sideways, with RGB fringes
    for i in range(6):
        y = int(top + rng.uniform(4, h - 4)); dx = int(rng.choice([-3, -2, 2, 3]))
        a.rgb[y:y + 2] = np.roll(a.rgb[y:y + 2], dx, axis=1); a.a[y:y + 2] = np.roll(a.a[y:y + 2], dx, axis=1)
        a.paint((np.abs(YY - y) < 1) & m & (XX % 7 < 3), (255, 40, 120), 0.5)
        a.paint((np.abs(YY - y - 1) < 1) & m & (XX % 9 < 3), (40, 255, 230), 0.4)
    # eyes opening all over it: the two main ones, and little ones
    eyes(a, top + h * 0.4, 30, 7, 4, (255, 255, 255), (200, 80, 255), (2, 0, 6), tilt=0.6)
    for x, y, s in ((-26, 0.2, 2.5), (24, 0.18, 2.5), (-12, 0.62, 2), (30, 0.55, 2), (-32, 0.7, 1.8), (14, 0.78, 1.8), (2, 0.14, 2)):
        mm = ((XX - CX - x) / (s * 1.4)) ** 2 + ((YY - top - h * y) / s) ** 2 <= 1; a.paint(mm & m, (220, 120, 255)); a.paint(mm & m & (np.abs(XX - CX - x) <= 0.6), (10, 0, 20))
    maw(a, top + h * 0.66, 18, 9, (0, 0, 0), (200, 160, 255), (2, 0, 6), jag=4, rng=rng)
    a.outline((14, 0, 30)); return a


def sheet(path):
    cols, rows = 4, 2
    cw, ch = W * SCALE, H * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, rows * ch + 100), (22, 22, 32)); d = ImageDraw.Draw(out)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
        f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
        ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 32)
    except Exception:
        f1 = f2 = ft = ImageFont.load_default()
    d.text((out.width // 2, 34), "Biome lords: one boss per biome, never playable", fill=(240, 236, 255), font=ft, anchor="mm")
    for i, (name, biome, says, fn) in enumerate(L):
        cx, cy = 20 + (i % cols) * cw, 70 + (i // cols) * ch
        out.paste(Image.new("RGB", (cw - 12, ch - 12), (36, 34, 50)), (cx + 6, cy + 6))
        img = fn().image().resize((W * SCALE, H * SCALE), Image.NEAREST); out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + H * SCALE + 4), name + "  ·  " + biome, fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + H * SCALE + 36), says, fill=(170, 170, 200), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__":
    sheet(sys.argv[1] if len(sys.argv) > 1 else "lord_concepts.png")
