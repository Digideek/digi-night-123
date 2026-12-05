"""Biome lord concepts, round 2 (Dec 4, Isaac: "a little more stylized, a little less cartoony... more pixels... a little more
realistic"): drawn at twice the pixels, textured surfaces, soft light, glowing eyes, thin tinted outlines.
Round 1 (Dec 4, Isaac: "make them look a little bit different than what we become... a unique biome boss
that you can't play as... whatever element it is, make it more unique... stylized and cool and aggressive... cool and
scary"). One lord per biome: Jelly Plains, Native Forest, Dry Crust, Freezeland, Sludge Marsh, Ember Crags, Circuit City,
Gloom. Still slimes (round body, no limbs), but mean: angled glowing eyes under a heavy brow, a monster maw, and its
biome grown into its body.
   python3 lord_concepts.py out.png"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

RES = 2                     # pixels per unit: twice the detail of round 1
UW = 128
W = H = UW * RES
BASE = 116
SCALE = 3                   # sheet scale in units (so the sheet shows them the same size, with twice the pixels)
CX = UW // 2
YY, XX = (np.mgrid[0:H, 0:W].astype(float) + 0.5) / RES
LIGHT = np.array([-0.55, -0.7, 0.45]); LIGHT /= np.linalg.norm(LIGHT)


def inm(m, x, y):
    px, py = int(x * RES), int(y * RES)
    return 0 <= py < H and 0 <= px < W and bool(m[py, px])


def dot(art, x, y, r, col, alpha=1.0):
    art.paint(((XX - x) ** 2 + (YY - y) ** 2) <= r * r, col, alpha)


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
        x, y = int(round(x * RES)), int(round(y * RES))
        if 0 <= x < W and 0 <= y < H: self.rgb[y, x] = self.rgb[y, x] * (1 - alpha) + np.array(col, float) * alpha; self.a[y, x] = 1
    def outline(self, col):
        a = self.a > 0.5; o = ndi.binary_dilation(a) & ~a; self.paint(o, col, 0.85)
    def image(self): return Image.fromarray(np.dstack([np.clip(self.rgb, 0, 255), self.a * 255]).astype(np.uint8), "RGBA")


def blob(w, h, squash=0.0, flat=0.0):
    w = w * 1.05; h = h * 0.84
    top = BASE - h; y = np.clip((YY - top) / h, 0, 1)
    dome = np.sqrt(np.clip(1 - (1 - y) ** 2, 0, 1)) ** (1 - flat)
    half = w * (dome * (1 - 0.08 * y ** 8) + (0.08 + squash) * y ** 4)
    return (np.abs(XX - CX) <= half) & (YY >= top) & (YY <= BASE)


def noise(seed, cell, octaves=3):
    rng = np.random.default_rng(seed); out = np.zeros((H, W)); amp = 1.0; tot = 0
    for o in range(octaves):
        c = max(2, int(cell * RES / (2 ** o))); g = rng.random((H // c + 3, W // c + 3))
        out += amp * ndi.zoom(g, c, order=3)[:H, :W]; tot += amp; amp *= 0.5
    out /= tot; return (out - out.min()) / (out.max() - out.min() + 1e-9)


def body(art, m, R, glow=None, gloss=True, tex=0.18, texcell=6, seed=1, sss=None):
    """soft, lit body: dome normal bent by a surface texture, light falling off underneath, a sharp and a soft highlight"""
    ys, xs = np.nonzero(m); top = ys.min() / RES; h = BASE - top; w = (xs.max() - xs.min()) / RES / 2
    nz0 = noise(seed, texcell); gy, gx = np.gradient(nz0)
    nx = (XX - CX) / (w * 1.1) + gx * tex * 40; ny = (YY - (top + h * 0.55)) / (h * 1.05) - 0.15 + gy * tex * 40
    nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0.05, 1)); N = np.stack([nx, ny, nz], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    sh = np.clip((N @ LIGHT) * 0.55 + 0.45, 0, 1)
    yy = np.clip((YY - top) / h, 0, 1)
    col = sample(R, sh ** 1.25)
    col = col * (1 - 0.42 * yy[..., None] ** 2.2)                                   # light falls off underneath
    d = ndi.distance_transform_edt(m) / RES
    if sss is not None:                                                             # light glowing through the thin edges
        edge = np.exp(-d / 3.0) * np.clip(1 - sh, 0, 1)
        col = col * (1 - 0.45 * edge[..., None]) + np.array(sss, float) * 0.45 * edge[..., None]
    if glow is not None:
        g = np.exp(-(((XX - CX) / (w * 0.5)) ** 2 + ((YY - top - h * 0.6) / (h * 0.35)) ** 2))
        col = col * (1 - 0.35 * g[..., None]) + np.array(glow, float) * 0.35 * g[..., None]
    ao = np.exp(-np.clip(BASE - YY, 0, None) / 3.5) * 0.45                       # contact shadow at the ground
    col = col * (1 - ao[..., None])
    art.paint(m, col)
    rim = m & (d < 1.2); art.paint(rim & (XX > CX + 4), R[-2], 0.45)
    if gloss:
        spec = np.clip((N @ np.array([-0.35, -0.55, 0.76])) , 0, 1) ** 40
        art.rgb = art.rgb * (1 - 0.7 * (spec * m)[..., None]) + np.array(R[-1]) * 0.7 * (spec * m)[..., None]
        soft = np.clip((N @ np.array([-0.35, -0.55, 0.76])), 0, 1) ** 8 * 0.25
        art.rgb = art.rgb * (1 - (soft * m)[..., None]) + np.array(R[-1]) * (soft * m)[..., None]
    return top, h, w


def eyes(art, ey, sep, ew, eh, col, core, brow, tilt=0.55, slit=False, n=2):
    """angry eyes: almonds sloping down to the middle, a hot glowing iris that blooms onto the body, a brow shadow above"""
    for sx in ((-1, 1) if n == 2 else (0,)):
        x = CX + sx * sep / 2
        u = (XX - x); v = (YY - ey) + sx * tilt * (XX - x)
        m = ((u / ew) ** 2 + (v / eh) ** 2 <= 1) & (v > -eh * 0.4)
        # bloom first, under the eye
        bl = np.exp(-((u / (ew * 1.6)) ** 2 + (v / (eh * 2.2)) ** 2)) * (art.a > 0.5) * 0.45
        art.rgb = art.rgb * (1 - bl[..., None]) + np.array(core, float) * bl[..., None]
        # the brow: the body folds down over the eye, a soft dark shadow
        br = np.exp(-(((u / (ew * 1.3)) ** 2) + ((v + eh * 0.75) / (eh * 0.55)) ** 2)) * (art.a > 0.5) * 0.85
        art.rgb = art.rgb * (1 - br[..., None]) + np.array(brow, float) * br[..., None]
        art.paint(m, col)
        r = np.sqrt((u / (ew * 0.6)) ** 2 + ((v - eh * 0.05) / (eh * 0.75)) ** 2)
        iris = m & (r <= 1)
        grad = np.clip(1 - r, 0, 1)[..., None]
        art.rgb = np.where(iris[..., None], np.array(core, float) * (0.55 + 0.45 * grad) + np.array((255, 255, 230), float) * 0.35 * grad ** 3, art.rgb)
        if slit: art.paint(m & (np.abs(u) <= 0.5), (10, 4, 0))
        else: art.paint(m & (np.sqrt((u / (ew * 0.16)) ** 2 + ((v - eh * 0.05) / (eh * 0.55)) ** 2) <= 1), (10, 4, 0))
        lid = m & (v < -eh * 0.25); art.paint(lid, brow, 0.6)


def maw(art, my, w, h, inside, teeth, edge, jag=4, rng=None):
    """a wide, jagged maw: dark inside fading to its throat, shaded fangs of different sizes, wet lips"""
    rng = rng or np.random.default_rng(1)
    u = (XX - CX) / w; v = (YY - my) / h
    m = (u ** 2 + (v * 1.6) ** 2 <= 1) & (v > -0.25)
    depth = np.clip(1 - (u ** 2 + (v * 1.6) ** 2), 0, 1)
    art.paint(m, np.array(inside, float) * (1 - 0.6 * depth[..., None]))
    T = np.array(teeth, float)
    def fang(x, y0, L, wd, down):
        for k in np.arange(0, L, 0.5):
            half = wd * (1 - k / L)
            for dx in np.arange(-half, half + 0.01, 0.5):
                yy = y0 + k if down else y0 - k
                if not inm(m, x + dx, yy): continue
                shade = 1.0 - 0.35 * (dx + half) / (2 * half + 1e-6) - 0.25 * (k / L)
                art.put(x + dx, yy, tuple(np.clip(T * shade, 0, 255)))
    xs = np.arange(CX - w + 1, CX + w, jag)
    for x in xs: fang(x + jag / 2, my - h * 0.25 + 0.5, rng.uniform(2.5, 5.5) * (1.4 if abs(x - CX) < w * 0.5 and rng.random() < 0.3 else 1), rng.uniform(1.0, 1.8), True)
    for x in xs[:-1]: fang(x + jag, my + h * 0.55, rng.uniform(1.5, 3.5), rng.uniform(0.8, 1.4), False)
    lip = ndi.binary_dilation(m, iterations=RES) & ~m & (art.a > 0.5); art.paint(lip, edge, 0.7)
    wet = lip & (YY < my - h * 0.1) & (np.abs(XX - CX) < w * 0.6); art.paint(wet, (255, 255, 255), 0.25)


def spike(art, x, base, h, w, R, edge, lean=0.0):
    tip = base - h; t = np.clip((YY - tip) / max(1, h), 0, 1); half = w * t ** 0.9
    cx = x + lean * (base - YY)
    m = (np.abs(XX - cx) <= half) & (YY >= tip) & (YY <= base)
    l = XX < cx; art.paint(m & l, R[-2]); art.paint(m & ~l, R[1]); art.paint(m & (np.abs(XX - cx) < 0.7), R[-1], 0.6)
    o = ndi.binary_dilation(m) & ~m & (art.a < 0.5); art.paint(o, edge)


def walk_line(art, x, y, ang, n, col, wobble=0.5, rng=None, alpha=1.0, mask=None, branch=0.0, width=1):
    rng = rng or np.random.default_rng(3)
    for s in range(n * 2):
        if mask is None or (0 <= int(y * RES) < H and 0 <= int(x * RES) < W and mask[int(y * RES), int(x * RES)]):
            art.put(x, y, col, alpha)
            if width > 1: art.put(x + 1, y, col, alpha * 0.7)
        if branch and rng.random() < branch:
            walk_line(art, x, y, ang + rng.choice([-1, 1]) * 1.0, n // 3, col, wobble, rng, alpha * 0.8, mask, 0, 1)
        x += math.cos(ang) * 0.5; y += math.sin(ang) * 0.5; ang += rng.uniform(-wobble, wobble) * 0.7


def drips(art, m, R, n, seed, length=(3, 7)):
    rng = np.random.default_rng(seed)
    pts = []
    for ux in range(UW):
        col = np.nonzero(m[:, int(ux * RES)])[0]
        if len(col): pts.append((ux, col.min() / RES))
    for i in rng.choice(len(pts), min(n, len(pts)), replace=False):
        x, y = pts[i]; L = rng.integers(*length)
        for k in np.arange(0, L, 0.5):
            art.put(x, y + k + 1, R[2] if k < L - 1 else R[3]); art.put(x + 0.5, y + k + 1, R[1], 0.7)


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
    top, h, w = body(a, m, R, glow=(120, 240, 150), tex=0.03, sss=(170, 255, 190))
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
        for k in np.arange(0, 26, 0.5):
            r = 1.9 - k * 0.045
            dot(a, x, y, r + 0.5, (28, 18, 10)); dot(a, x, y, r, (74, 50, 28)); dot(a, x - 0.4, y - 0.3, r * 0.45, (116, 84, 52))
            if int(k * 2) in (18, 34):
                tx, ty, ta = x, y, ang - sx * 0.9
                for j in np.arange(0, 8, 0.5): rr = 1.1 - j * 0.1; dot(a, tx, ty, rr + 0.4, (28, 18, 10)); dot(a, tx, ty, rr, (84, 58, 32)); tx += math.cos(ta) * 0.5; ty += math.sin(ta) * 0.5
            x += math.cos(ang) * 0.5; y += math.sin(ang) * 0.5; ang += sx * 0.018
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
    top, h, w = body(a, m, R, glow=(200, 235, 255), tex=0.1, sss=(220, 245, 255))
    rng = np.random.default_rng(14)
    for dx, hh, ln in ((-24, 12, 0.35), (-15, 20, 0.18), (-6, 26, 0.05), (4, 30, -0.03), (13, 22, -0.15), (22, 14, -0.32), (29, 8, -0.5)):
        spike(a, CX + dx, top + 8 + abs(dx) * 0.3, hh, 3.5, R, (10, 30, 60), ln)
    # icicles hanging off its lower edge
    for x in range(int(CX - w * 0.85), int(CX + w * 0.85), 7):
        if not m[:, int(x * RES)].any(): continue
        y0 = top + h * 0.75 + rng.uniform(-2, 2); L = int(rng.uniform(3, 7))
        for k in np.arange(0, L, 0.5): a.put(x, y0 + k, R[-2] if k < L - 1 else R[-1]); a.put(x + 0.5, y0 + k, R[-3], 0.6)
    for i in range(6): walk_line(a, CX + rng.uniform(-w * 0.7, w * 0.7), top + h * rng.uniform(0.2, 0.8), rng.uniform(0, 6.28), 12, (230, 245, 255), 0.4, rng, 0.6, m, 0.15)
    eyes(a, top + h * 0.4, 30, 7, 4, (10, 20, 40), (120, 255, 255), (8, 24, 50), tilt=0.6)
    maw(a, top + h * 0.64, 20, 8, (8, 20, 44), (240, 250, 255), (8, 24, 50), jag=4, rng=rng)
    for i in range(10): a.put(CX + rng.uniform(-14, 14), top + h * 0.72 + rng.uniform(0, 6), (230, 250, 255), 0.5)
    a.outline((6, 18, 40)); return a


@lord("Bogmother", "Sludge Marsh", "toxic, bubbling, too many eyes")
def swamp():
    a = Art(); R = ramp("#1a1030", "#36205a", "#5a3a7a", "#7a5a8a", "#8aa04a", "#c8f06a"); shadow(a, 48)
    m = blob(48, 60, squash=0.18, flat=0.2)
    top, h, w = body(a, m, R, tex=0.06, sss=(170, 230, 90))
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
    # flame mane behind it: solid tongues, white-hot at the root, red at the tips
    for i in range(26):
        ang = math.pi + (i + 0.5) / 26 * math.pi
        x, y = CX + math.cos(ang) * 33, BASE - 40 + math.sin(ang) * 33
        L = rng.uniform(12, 22); ph = rng.uniform(0, 6)
        for k in np.arange(0, L, 0.5):
            t = k / L; r = 2.6 * (1 - t) + 0.4
            col = (255, int(245 - 175 * t), int(170 - 165 * t))
            px = x + math.cos(ang) * k * 0.75 + math.sin(k * 0.5 + ph) * 1.4; py = y + math.sin(ang) * k * 0.75 - k * 0.35
            dot(a, px, py, r + 0.6, (140, 20, 0), 0.5 * (1 - t)); dot(a, px, py, r, col, 0.95 - 0.5 * t)
    m = blob(44, 66)
    top, h, w = body(a, m, R, gloss=False)
    # lava cracks, glowing
    for i in range(8): walk_line(a, CX + rng.uniform(-w, w), top + rng.uniform(h * 0.2, h * 0.95), rng.uniform(0, 6.28), 30, (255, 140, 30), 0.35, rng, 1.0, m, 0.08)
    lava = m & (ndi.uniform_filter((a.rgb[..., 0] > 240).astype(float), 3) > 0.15); a.paint(lava & ~(a.rgb[..., 0] > 240), (200, 60, 10), 0.6)
    for sx in (-1, 1):
        for k in np.arange(0, 18, 0.5):
            x = CX + sx * 18 + sx * k * 0.9; y = top + 12 - k * 0.95 + (k / 18) ** 2 * 4; r = 3.2 * (1 - k / 18) + 0.4
            dot(a, x, y, r + 0.5, (8, 4, 6)); dot(a, x, y, r, (52, 40, 44)); dot(a, x - sx * r * 0.3, y - r * 0.3, r * 0.4, (120, 100, 100))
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
            for hh in (0, 0.5):
                if inm(m, x + d[0] * hh, y + d[1] * hh): a.put(x + d[0] * hh, y + d[1] * hh, (40, 230, 255), 0.9)
            x += d[0]; y += d[1]
            if rng.random() < 0.15: d = (d[1], d[0]) if rng.random() < 0.5 else (-d[1], -d[0])
        if inm(m, x, y):
            pad = ((XX - x) ** 2 + (YY - y) ** 2 <= 1.6) & m; a.paint(pad, (150, 255, 255), 0.9)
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
    a.paint(gm, (6, 8, 12)); a.paint(gm & ((np.floor(XX * 2).astype(int) % 4) == 0), (40, 230, 255), 0.7)
    a.outline((2, 4, 8)); return a


@lord("Hollow King", "Gloom", "a glitching void full of eyes")
def gloom():
    a = Art(); R = ramp("#04020a", "#0c0618", "#180c2e", "#281648", "#3e2468", "#6a3aa8"); shadow(a, 44)
    rng = np.random.default_rng(29)
    m = blob(44, 68)
    top, h, w = body(a, m, R, glow=(90, 30, 160), gloss=False, tex=0.05, sss=(120, 60, 200))
    # smoke tendrils rising off it
    for i in range(10):
        walk_line(a, CX + rng.uniform(-w * 0.8, w * 0.8), top + rng.uniform(0, 8), -math.pi / 2 + rng.uniform(-0.5, 0.5), 18, (60, 30, 110), 0.3, rng, 0.6)
    # glitch: rows of it shifted sideways, with RGB fringes
    for i in range(6):
        y = top + rng.uniform(4, h - 4); dx = int(rng.choice([-3, -2, 2, 3])) * RES; py = int(y * RES)
        a.rgb[py:py + 2 * RES] = np.roll(a.rgb[py:py + 2 * RES], dx, axis=1); a.a[py:py + 2 * RES] = np.roll(a.a[py:py + 2 * RES], dx, axis=1)
        a.paint((np.abs(YY - y) < 0.5) & m & (XX % 7 < 3), (255, 40, 120), 0.5)
        a.paint((np.abs(YY - y - 1) < 0.5) & m & (XX % 9 < 3), (40, 255, 230), 0.4)
    # eyes opening all over it: the two main ones, and little ones
    eyes(a, top + h * 0.4, 30, 7, 4, (255, 255, 255), (200, 80, 255), (2, 0, 6), tilt=0.6)
    for x, y, s in ((-26, 0.2, 2.5), (24, 0.18, 2.5), (-12, 0.62, 2), (30, 0.55, 2), (-32, 0.7, 1.8), (14, 0.78, 1.8), (2, 0.14, 2)):
        mm = ((XX - CX - x) / (s * 1.4)) ** 2 + ((YY - top - h * y) / s) ** 2 <= 1; a.paint(mm & m, (220, 120, 255)); a.paint(mm & m & (np.abs(XX - CX - x) <= 0.6), (10, 0, 20))
    maw(a, top + h * 0.66, 18, 9, (0, 0, 0), (200, 160, 255), (2, 0, 6), jag=4, rng=rng)
    a.outline((14, 0, 30)); return a


def sheet(path):
    cols, rows = 4, 2
    cw, ch = UW * SCALE, UW * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, rows * ch + 100), (22, 22, 32)); d = ImageDraw.Draw(out)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
        f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
        ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 32)
    except Exception:
        f1 = f2 = ft = ImageFont.load_default()
    d.text((out.width // 2, 34), "Biome lords, round 2: twice the pixels, more realistic", fill=(240, 236, 255), font=ft, anchor="mm")
    for i, (name, biome, says, fn) in enumerate(L):
        cx, cy = 20 + (i % cols) * cw, 70 + (i // cols) * ch
        out.paste(Image.new("RGB", (cw - 12, ch - 12), (36, 34, 50)), (cx + 6, cy + 6))
        img = fn().image().resize((UW * SCALE, UW * SCALE), Image.NEAREST); out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + UW * SCALE + 4), name + "  ·  " + biome, fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + UW * SCALE + 36), says, fill=(170, 170, 200), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__" and not (len(sys.argv) > 2):
    sheet(sys.argv[1] if len(sys.argv) > 1 else "lord_concepts.png")


# ================================================================ round 3 (Dec 4, Isaac: "Gorgemaw and Rootwarden need to be
# completely reworked... Bogmother, keep the general... I like what you got going on there")
def layer_onto(a, layer, mask, alpha, blur=0.0):
    """composite a drawn layer onto `a` inside `mask`, softened (seen through jelly)"""
    rgb, al = layer.rgb.copy(), layer.a.copy()
    if blur:
        al2 = ndi.gaussian_filter(al, blur); rgb = np.stack([ndi.gaussian_filter(rgb[..., c] * al, blur) for c in range(3)], -1) / np.maximum(al2, 1e-6)[..., None]; al = al2
    k = np.clip(al * alpha, 0, 1) * mask
    a.rgb = a.rgb * (1 - k[..., None]) + rgb * k[..., None]


def little_slime(art, x, y, s, col, eye):
    m = (((XX - x) / s) ** 2 + ((YY - y) / (s * 0.8)) ** 2 <= 1) & (YY <= y + s * 0.55)
    art.paint(m, col)
    for sx in (-1, 1): dot(art, x + sx * s * 0.33, y - s * 0.05, max(0.6, s * 0.12), eye)


def taper(art, pts, r0, r1, dark, mid, light=None):
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        r = r0 + (r1 - r0) * i / max(1, n - 1)
        dot(art, x, y, r + 0.5, dark); dot(art, x, y, r, mid)
        if light is not None: dot(art, x - r * 0.35, y - r * 0.3, r * 0.35, light)


def curve(x0, y0, ang, n, bend, step=0.5, wob=0.0, rng=None):
    pts = []; x, y = x0, y0
    for i in range(n):
        pts.append((x, y)); x += math.cos(ang) * step; y += math.sin(ang) * step; ang += bend + (rng.uniform(-wob, wob) if rng is not None else 0)
    return pts


@lord("Gorgemaw A: The Hungry Deep", "Jelly Plains", "slimes it swallowed float inside")
def gorge_a():
    a = Art(); R = ramp("#05261a", "#0c4a30", "#16784a", "#2ea86a", "#7ae0a8", "#dcfff0"); shadow(a, 48)
    rng = np.random.default_rng(41)
    m = blob(50, 74, squash=0.08)
    top, h, w = body(a, m, R, tex=0.02, sss=(150, 255, 200), glow=(40, 140, 90))
    # its stomach: a darker hollow low inside it, where things end up
    st = (((XX - CX) / (w * 0.62)) ** 2 + ((YY - top - h * 0.72) / (h * 0.26)) ** 2 <= 1) & m
    a.paint(st, (6, 40, 26), 0.55)
    inner = Art()
    for x, y, s, c in ((-22, 0.74, 7, (150, 110, 200)), (14, 0.78, 8, (230, 150, 90)), (-3, 0.86, 5, (120, 170, 230)), (28, 0.62, 4.5, (230, 210, 110))):
        little_slime(inner, CX + x, top + h * y, s, c, (20, 10, 20))
    layer_onto(a, inner, m, 0.6, blur=1.2)
    for i in range(16):   # bubbles rising through it
        x, y, r = CX + rng.uniform(-w * 0.7, w * 0.7), top + rng.uniform(h * 0.15, h * 0.85), rng.uniform(0.6, 1.8)
        ring_ = (((XX - x) ** 2 + (YY - y) ** 2) <= r * r) & ~(((XX - x) ** 2 + (YY - y) ** 2) <= (r - 0.5) ** 2) & m
        a.paint(ring_, (190, 255, 220), 0.6); a.put(x - r * 0.4, y - r * 0.4, (255, 255, 255), 0.8)
    eyes(a, top + h * 0.24, 30, 6.5, 3.6, (30, 4, 6), (255, 60, 30), (4, 30, 18), tilt=0.55)
    maw(a, top + h * 0.46, 28, 12, (40, 4, 12), (250, 244, 225), (4, 30, 18), jag=4, rng=rng)
    tongue = (((XX - CX - 4) / 9) ** 2 + ((YY - top - h * 0.5) / 3) ** 2 <= 1) & (YY > top + h * 0.47); a.paint(tongue, (170, 40, 60), 0.9)
    drips(a, m, R, 5, 3, (4, 9))
    a.outline((4, 26, 16)); return a


@lord("Gorgemaw B: Bloat King", "Jelly Plains", "rolls of jelly, a grass crown, a huge jaw")
def gorge_b():
    a = Art(); R = ramp("#0a2e1a", "#165a32", "#2a8a4c", "#4ab86c", "#9ce6aa", "#f0fff2"); shadow(a, 54)
    rng = np.random.default_rng(43)
    m = blob(46, 66, squash=0.18, flat=0.1)
    top, h, w = body(a, m, R, tex=0.03, sss=(170, 255, 200))
    # rolls: two heavy folds of jelly across it, each with a shadow under and a shine on top
    for k, fy in enumerate((0.48, 0.72)):
        yline = top + h * fy + 2 * np.sin((XX - CX) / 9)
        under = m & (YY > yline) & (YY < yline + 3.5); a.paint(under, (6, 36, 20), 0.55 - k * 0.1)
        over = m & (YY > yline - 2.2) & (YY <= yline - 0.6); a.paint(over, R[-2], 0.35)
    # a crown of tall plains grass, wild and sharp
    for i in range(15):
        x0 = CX + rng.uniform(-16, 16); y0 = top + 3 + abs(x0 - CX) * 0.12
        pts = curve(x0, y0, -math.pi / 2 + (x0 - CX) * 0.04 + rng.uniform(-0.2, 0.2), int(rng.uniform(16, 30)), rng.uniform(-0.03, 0.03))
        taper(a, pts, 1.4, 0.3, (70, 90, 30), (170, 196, 76), (232, 240, 150))
    eyes(a, top + h * 0.28, 22, 5, 2.8, (30, 6, 4), (255, 210, 40), (6, 36, 20), tilt=0.7)
    maw(a, top + h * 0.6, 36, 14, (36, 4, 10), (248, 240, 214), (6, 36, 20), jag=5, rng=rng)
    drips(a, m, R, 9, 6, (5, 11))
    a.outline((4, 26, 14)); return a


@lord("Rootwarden A: Old Growth", "Native Forest", "a tree grew through it: bark, moss, roots")
def root_a():
    a = Art(); R = ramp("#140c06", "#2c1c0e", "#4a3018", "#6a4a28", "#8e6a40", "#c4a070"); shadow(a, 48)
    rng = np.random.default_rng(47)
    # branches first (behind): gnarled, forking, leaves clinging
    for sx in (-1, 1):
        main = curve(CX + sx * 12, BASE - 54, -math.pi / 2 - sx * 0.45, 46, sx * 0.012, wob=0.06, rng=rng)
        taper(a, main, 3.6, 0.9, (30, 18, 8), (92, 64, 36), (150, 116, 76))
        for j in (16, 28, 38):
            bx, by = main[j]; sub = curve(bx, by, -math.pi / 2 - sx * (1.1 + rng.uniform(-0.2, 0.3)), 14, sx * 0.02, wob=0.05, rng=rng)
            taper(a, sub, 1.9, 0.5, (30, 18, 8), (98, 70, 40), (146, 112, 72))
            for k in range(5): lx, ly = sub[-1 - k * 2]; dot(a, lx + rng.uniform(-2, 2), ly + rng.uniform(-2, 2), rng.uniform(1.2, 2.2), (40 + rng.integers(0, 40), 100 + rng.integers(0, 50), 30), 0.95)
    m = blob(46, 66)
    top, h, w = body(a, m, R, tex=0.12, texcell=4, gloss=False)
    # bark: long vertical grain
    grain = ndi.zoom(np.random.default_rng(5).random((H // 3 + 2, W // 16 + 2)), (3, 16), order=1)[:H, :W]
    a.paint(m & (grain > 0.72), (20, 12, 6), 0.55); a.paint(m & (grain < 0.12), R[-1], 0.25)
    # moss over the top, mottled
    mo = noise(9, 4) > 0.48
    moss = m & mo & (YY < top + h * (0.42 + 0.12 * noise(10, 10)))
    a.paint(moss, sample(ramp("#1c3a10", "#2e6018", "#4c8a26", "#7cb840"), noise(11, 2)), 0.95)
    # roots draping down its sides into the ground
    for sx in (-1, 1):
        for j in range(3):
            x0 = CX + sx * w * (0.55 + 0.12 * j); y0 = top + h * (0.45 + 0.1 * j)
            taper(a, curve(x0, y0, math.pi / 2 + sx * 0.35, int(2 * (BASE - y0) + 6), -sx * 0.008, wob=0.05, rng=rng), 2.8, 1.8, (36, 22, 10), (104, 74, 42), (160, 124, 82))
    # mushrooms on the moss
    for x, y, s in ((-24, 0.3, 3), (-19, 0.33, 2), (22, 0.26, 2.5)):
        dot(a, CX + x, top + h * y + 1.5, s * 0.4, (230, 220, 200)); cap = (((XX - CX - x) / s) ** 2 + ((YY - top - h * y) / (s * 0.6)) ** 2 <= 1) & (YY <= top + h * y)
        a.paint(cap, (190, 60, 30)); dot(a, CX + x - s * 0.3, top + h * y - s * 0.3, 0.5, (255, 230, 200))
    # eyes deep in knot-holes
    for sx in (-1, 1):
        hole = (((XX - CX - sx * 14) / 7.5) ** 2 + ((YY - top - h * 0.46) / 5) ** 2 <= 1) & m; a.paint(hole, (6, 3, 1))
    eyes(a, top + h * 0.47, 28, 4.8, 2.6, (10, 4, 0), (255, 180, 30), (6, 3, 1), tilt=0.55)
    maw(a, top + h * 0.7, 18, 7, (8, 4, 2), (214, 196, 150), (10, 6, 2), jag=4, rng=rng)
    for i in range(7): dot(a, CX + rng.uniform(-44, 44), top + rng.uniform(-30, h * 0.8), 0.7, (220, 255, 120), 0.9)   # fireflies
    a.outline((10, 6, 2)); return a


@lord("Rootwarden B: Thornback", "Native Forest", "bound in thorn vines and poison berries")
def root_b():
    a = Art(); R = ramp("#04160c", "#0a2e18", "#145028", "#22783c", "#4aa45a", "#a8e0a0"); shadow(a, 46)
    rng = np.random.default_rng(53)
    m = blob(46, 68)
    top, h, w = body(a, m, R, tex=0.04, sss=(90, 200, 110), glow=(30, 90, 40))
    # thorn vines wound round it
    for k in range(4):
        y0 = top + h * (0.18 + 0.22 * k); pts = []
        for xx in np.arange(-w * 1.05, w * 1.05, 0.5):
            pts.append((CX + xx, y0 + 3 * math.sin(xx / 6 + k) + (xx / w) ** 2 * 4))
        pts = [p for p in pts if inm(m, p[0], p[1])]
        taper(a, pts, 1.3, 1.3, (10, 22, 8), (52, 74, 26), (96, 120, 50))
        for i in range(0, len(pts), 9):
            x, y = pts[i]; up = -1 if i % 18 else 1
            taper(a, curve(x, y, up * math.pi / 2 + rng.uniform(-0.6, 0.6), 7, 0), 1.0, 0.2, (20, 14, 6), (150, 130, 90))
        for i in range(4, len(pts), 23):
            x, y = pts[i]; dot(a, x, y + 2, 1.6, (90, 0, 20)); dot(a, x, y + 2, 1.2, (200, 20, 50)); dot(a, x - 0.4, y + 1.6, 0.4, (255, 180, 190))
    # a thorn crown
    for dx, hh in ((-14, 9), (-7, 14), (0, 17), (7, 13), (14, 8)):
        spike(a, CX + dx, top + 4 + abs(dx) * 0.2, hh, 2.2, ramp("#1a1206", "#3a2a12", "#6a5228", "#a88a50", "#e0c890"), (10, 8, 2), -dx * 0.02)
    eyes(a, top + h * 0.4, 30, 7, 3.6, (4, 20, 6), (120, 255, 90), (2, 16, 6), tilt=0.6)
    maw(a, top + h * 0.64, 22, 9, (10, 30, 10), (226, 236, 196), (2, 16, 6), jag=4, rng=rng)
    a.outline((2, 14, 6)); return a


@lord("Bogmother (reworked)", "Sludge Marsh", "wetter sludge, glowing eyes, fumes")
def swamp2():
    a = Art(); R = ramp("#120a22", "#2a1646", "#46286a", "#62407e", "#7e6a88", "#b8c890"); shadow(a, 50)
    rng = np.random.default_rng(17)
    m = blob(50, 60, squash=0.2, flat=0.2)
    top, h, w = body(a, m, R, tex=0.05, sss=(150, 220, 80), glow=(80, 140, 40))
    # sludge: toxic green pooling and running down from the top, with a wet sheen
    flow = noise(21, 6); run = m & ((flow + (YY - top) / h * 0.5) > 1.02)
    a.paint(run, sample(ramp("#2a5010", "#4e8a1e", "#82c03a", "#c4f070"), noise(22, 3)), 0.8)
    edge = run & ~ndi.binary_erosion(run, iterations=1); a.paint(edge, (210, 255, 140), 0.5)
    for i in range(14):
        x, y, r = CX + rng.uniform(-w * 0.85, w * 0.85), top + rng.uniform(h * 0.1, h * 0.95), rng.uniform(1.2, 3.4)
        b = (((XX - x) ** 2 + (YY - y) ** 2) <= r * r) & m
        a.paint(b, (140, 210, 60), 0.75); a.paint(b & (((XX - x + r * 0.3) ** 2 + (YY - y + r * 0.3) ** 2) <= (r * 0.45) ** 2), (240, 255, 210), 0.9)
        a.paint((((XX - x) ** 2 + (YY - y) ** 2) <= (r + 0.6) ** 2) & ~b & m, (30, 60, 10), 0.5)
    # its eyes: the two big ones, and the rest blinking open across it
    eyes(a, top + h * 0.34, 32, 6.5, 3.4, (40, 50, 0), (220, 255, 60), (16, 8, 26), tilt=0.55)
    for x, y, s in ((0, 0.16, 3.2), (-30, 0.46, 2.6), (30, 0.46, 2.6), (-12, 0.1, 2.2), (13, 0.12, 2.0), (-38, 0.7, 2.0), (38, 0.66, 2.2)):
        e = (((XX - CX - x) / s) ** 2 + ((YY - top - h * y) / (s * 0.65)) ** 2 <= 1) & m
        bl = np.exp(-(((XX - CX - x) / (s * 2)) ** 2 + ((YY - top - h * y) / (s * 1.6)) ** 2)) * m * 0.35
        a.rgb = a.rgb * (1 - bl[..., None]) + np.array((200, 255, 60), float) * bl[..., None]
        a.paint(e, (220, 255, 70)); a.paint(e & (np.abs(XX - CX - x) <= 0.5), (20, 10, 0))
        a.paint((((XX - CX - x) / (s * 1.2)) ** 2 + ((YY - top - h * y + s * 0.55) / 1.0) ** 2 <= 1) & m, (16, 8, 26), 0.8)
    maw(a, top + h * 0.64, 26, 10, (16, 34, 4), (226, 232, 170), (16, 8, 26), jag=5, rng=rng)
    drips(a, m, ramp("#1c3a08", "#4e8a1e", "#82c03a", "#c4f070"), 12, 5, (4, 12))
    a.outline((12, 6, 20))
    # toxic fumes curling up off it: soft haze in front of the background, not part of its body
    fume = np.zeros((H, W))
    for i in range(8):
        x0 = CX + rng.uniform(-30, 30); y0 = top + 4 + abs(x0 - CX) * 0.25
        for k in np.arange(0, 24, 0.5):
            r = 1.0 + k * 0.14; fume += (((XX - x0 - math.sin(k * 0.3 + i) * 3) ** 2 + (YY - y0 + k) ** 2) <= r * r) * 0.05 * (1 - k / 24)
    fume = np.clip(ndi.gaussian_filter(fume, 2), 0, 0.5) * (a.a < 0.5)
    a.rgb = a.rgb * (1 - fume[..., None]) + np.array((150, 220, 80), float) * fume[..., None]; a.a = np.maximum(a.a, fume)
    return a


def sheet3(path):
    picks = [x for x in L if x[0].startswith(("Gorgemaw A", "Gorgemaw B", "Rootwarden A", "Rootwarden B", "Bogmother (re"))]
    cols = 3; rows = 2
    cw, ch = UW * SCALE, UW * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, rows * ch + 100), (22, 22, 32)); d = ImageDraw.Draw(out)
    f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
    d.text((out.width // 2, 34), "Lords round 3: two new takes on each, Bogmother reworked", fill=(240, 236, 255), font=ft, anchor="mm")
    for i, (name, biome, says, fn) in enumerate(picks):
        cx, cy = 20 + (i % cols) * cw, 70 + (i // cols) * ch
        out.paste(Image.new("RGB", (cw - 12, ch - 12), (36, 34, 50)), (cx + 6, cy + 6))
        img = fn().image().resize((UW * SCALE, UW * SCALE), Image.NEAREST); out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + UW * SCALE + 4), name, fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + UW * SCALE + 36), says, fill=(170, 170, 200), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "r3":
    sheet3(sys.argv[1])


# ================================================================ round 4 (Dec 4, Isaac: "Gorgemaw A... don't make it so gumdrop
# looking, not so uniform, more texture and dimension"; "Rootwarden A... make it even more")
def lumpy(m, seed, amp=4.0, cell=14):
    """push a smooth body out of shape: bulges, sags and a lopsided outline"""
    dx = (noise(seed, cell, 2) - 0.5) * 2 * amp * RES; dy = (noise(seed + 1, cell, 2) - 0.5) * 2 * amp * RES * 0.6
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    out = ndi.map_coordinates(m.astype(float), [yy + dy, xx + dx], order=1) > 0.5
    return out & (YY <= BASE)


@lord("Gorgemaw (round 4)", "Jelly Plains", "lumpy, sagging, deep layers")
def gorge_a2():
    a = Art(); R = ramp("#04200f", "#0b4328", "#167244", "#2ea464", "#80e0a8", "#e2fff2"); shadow(a, 56)
    rng = np.random.default_rng(61)
    m = blob(48, 72, squash=0.06)
    m = lumpy(m, 62, amp=4.5, cell=12)
    m |= (((XX - CX - 3) / 60) ** 2 + ((YY - BASE + 1) / 4.5) ** 2 <= 1) & (YY <= BASE)          # it spreads out where it sits
    m = ndi.binary_opening(m, iterations=2)
    top, h, w = body(a, m, R, tex=0.09, texcell=9, sss=(160, 255, 200), glow=(40, 150, 90), seed=63)
    d = ndi.distance_transform_edt(m) / RES
    # layers: darker shells deeper inside, so it reads thick and wet, not flat
    for k, (dd, al) in enumerate(((5, 0.18), (10, 0.18), (16, 0.2))):
        a.paint(m & (d > dd + 2 * noise(64 + k, 5)), (6, 46, 26), al)
    # wobble lines: the gel folding over itself
    for i in range(7):
        y0 = top + h * rng.uniform(0.15, 0.9); pts = []
        for xx in np.arange(-w, w, 0.5): pts.append((CX + xx, y0 + 2.5 * math.sin(xx / rng.uniform(5, 9) + i) + (xx / w) ** 2 * 3))
        for (x, y) in pts:
            if inm(m, x, y) and d[int(y * RES), int(x * RES)] > 3: a.put(x, y, (190, 255, 220), 0.22); a.put(x, y + 0.5, (4, 30, 16), 0.25)
    # stomach and what it swallowed
    st = lumpy((((XX - CX) / (w * 0.58)) ** 2 + ((YY - top - h * 0.72) / (h * 0.25)) ** 2 <= 1), 65, 2.5, 8) & m
    a.paint(st, (4, 34, 20), 0.6)
    inner = Art()
    for x, y, s, c in ((-22, 0.74, 7, (150, 110, 200)), (14, 0.79, 8, (230, 150, 90)), (-4, 0.88, 5, (120, 170, 230)), (28, 0.63, 4.5, (230, 210, 110))):
        little_slime(inner, CX + x, top + h * y, s, c, (20, 10, 20))
    layer_onto(a, inner, st, 0.55, blur=1.6)
    for i in range(22):
        x, y, r = CX + rng.uniform(-w * 0.75, w * 0.75), top + rng.uniform(h * 0.12, h * 0.9), rng.uniform(0.5, 2.0)
        ring_ = (((XX - x) ** 2 + (YY - y) ** 2) <= r * r) & ~(((XX - x) ** 2 + (YY - y) ** 2) <= (r - 0.5) ** 2) & m
        a.paint(ring_, (190, 255, 220), 0.55); a.put(x - r * 0.4, y - r * 0.4, (255, 255, 255), 0.8)
    eyes(a, top + h * 0.25, 30, 6.5, 3.6, (30, 4, 6), (255, 60, 30), (4, 30, 18), tilt=0.6)
    maw(a, top + h * 0.47, 28, 12, (40, 4, 12), (250, 244, 225), (4, 30, 18), jag=4, rng=rng)
    tongue = (((XX - CX - 4) / 9) ** 2 + ((YY - top - h * 0.51) / 3) ** 2 <= 1) & (YY > top + h * 0.48); a.paint(tongue, (170, 40, 60), 0.9)
    # a lip of gel sagging over the mouth's corners
    for sx in (-1, 1): a.paint((((XX - CX - sx * 26) / 5) ** 2 + ((YY - top - h * 0.44) / 2.5) ** 2 <= 1) & m, R[3], 0.6)
    drips(a, m, R, 8, 3, (4, 10))
    a.outline((4, 24, 14)); return a


@lord("Rootwarden (round 4)", "Native Forest", "canopy, moss, glowing sap, roots")
def root_a2():
    a = Art(); R = ramp("#120a04", "#2a1a0c", "#4a3018", "#6c4c2a", "#927046", "#c8a676"); shadow(a, 56)
    rng = np.random.default_rng(71)
    LEAF = [(30, 70, 20), (46, 96, 28), (70, 124, 36), (104, 152, 50), (150, 190, 70)]
    # branches: big gnarled antler-trees, forking, a canopy of leaves
    tips = []
    for sx in (-1, 1):
        main = curve(CX + sx * 12, BASE - 52, -math.pi / 2 - sx * 0.5, 54, sx * 0.014, wob=0.08, rng=rng)
        taper(a, main, 4.2, 1.0, (26, 14, 6), (90, 62, 34), (150, 114, 74))
        tips.append(main[-1])
        for j in (14, 24, 34, 44):
            bx, by = main[j]; sub = curve(bx, by, -math.pi / 2 - sx * (1.0 + rng.uniform(-0.3, 0.3)), int(rng.uniform(14, 22)), sx * 0.02, wob=0.07, rng=rng)
            taper(a, sub, 2.2, 0.6, (26, 14, 6), (96, 68, 38), (146, 112, 72)); tips.append(sub[-1])
    for (tx, ty) in tips:   # leaf clumps
        for k in range(26):
            lx, ly = tx + rng.normal(0, 4.5), ty + rng.normal(0, 3)
            dot(a, lx, ly, rng.uniform(1.0, 2.2), LEAF[min(4, int(rng.uniform(0, 5) * (1 if ly > ty else 1.2)))], 0.95)
    m = blob(48, 68)
    m = lumpy(m, 72, amp=2.5, cell=10)
    top, h, w = body(a, m, R, tex=0.14, texcell=4, gloss=False, seed=73)
    grain = ndi.zoom(np.random.default_rng(75).random((H // 3 + 2, W // 14 + 2)), (3, 14), order=1)[:H, :W]
    a.paint(m & (grain > 0.7), (18, 10, 4), 0.6); a.paint(m & (grain < 0.12), R[-1], 0.25)
    # cracks in the bark with sap glowing inside
    for i in range(6):
        x0, y0 = CX + rng.uniform(-w * 0.8, w * 0.8), top + rng.uniform(h * 0.45, h * 0.9)
        for (x, y) in curve(x0, y0, math.pi / 2 + rng.uniform(-0.4, 0.4), 18, 0, wob=0.25, rng=rng):
            if inm(m, x, y): dot(a, x, y, 0.7, (255, 170, 40), 0.9); a.put(x + 0.5, y, (120, 50, 0), 0.6)
    # moss: thick on top, hanging down in strands
    mo = noise(76, 4) > 0.45
    moss = m & mo & (YY < top + h * (0.4 + 0.14 * noise(77, 10)))
    a.paint(moss, sample(ramp("#183410", "#2a5a16", "#468424", "#78b440", "#a8d868"), noise(78, 2)), 0.95)
    ys, xs = np.nonzero(moss)
    for i in rng.choice(len(xs), 18, replace=False):
        x, y = xs[i] / RES, ys[i] / RES; L = rng.uniform(4, 12)
        for k in np.arange(0, L, 0.5): a.put(x + math.sin(k * 0.6) * 0.5, y + k, (60, 110, 30) if k < L * 0.7 else (100, 150, 50), 0.9)
    # roots: many, thick, clawing into the ground
    for sx in (-1, 1):
        for j in range(4):
            x0 = CX + sx * w * (0.4 + 0.15 * j); y0 = top + h * (0.5 + 0.09 * j)
            pts = curve(x0, y0, math.pi / 2 + sx * (0.3 + 0.1 * j), int(2 * (BASE - y0) + 10), -sx * 0.01, wob=0.06, rng=rng)
            taper(a, pts, 3.0, 1.4, (34, 20, 8), (106, 76, 44), (164, 128, 86))
            ex, ey = pts[-1]
            for t in (-0.6, 0.6): taper(a, curve(ex, ey, math.pi / 2 + sx * 0.3 + t, 8, 0), 1.2, 0.3, (34, 20, 8), (106, 76, 44))
    # glowing mushrooms
    for x, y, s in ((-26, 0.3, 3.2), (-20, 0.34, 2.2), (23, 0.27, 2.6), (30, 0.36, 1.8)):
        dot(a, CX + x, top + h * y + 1.6, s * 0.4, (230, 220, 200))
        cap = (((XX - CX - x) / s) ** 2 + ((YY - top - h * y) / (s * 0.6)) ** 2 <= 1) & (YY <= top + h * y)
        gl = np.exp(-(((XX - CX - x) / (s * 2.5)) ** 2 + ((YY - top - h * y) / (s * 2.0)) ** 2)) * 0.35
        a.rgb = a.rgb * (1 - gl[..., None]) + np.array((120, 255, 200), float) * gl[..., None]
        a.paint(cap, (90, 230, 190)); dot(a, CX + x - s * 0.3, top + h * y - s * 0.3, 0.5, (230, 255, 250))
    for sx in (-1, 1):
        hole = (((XX - CX - sx * 14) / 8) ** 2 + ((YY - top - h * 0.46) / 5.4) ** 2 <= 1) & m; a.paint(hole, (5, 2, 1))
        rimh = ndi.binary_dilation(hole, iterations=RES) & ~hole & m; a.paint(rimh, (150, 114, 74), 0.6)
    eyes(a, top + h * 0.47, 28, 5.2, 2.8, (14, 6, 0), (255, 200, 40), (5, 2, 1), tilt=0.6)
    maw(a, top + h * 0.71, 22, 8, (8, 4, 2), (220, 204, 160), (10, 6, 2), jag=4, rng=rng)
    a.outline((10, 6, 2))
    for i in range(10):   # fireflies, glowing
        x, y = CX + rng.uniform(-50, 50), top + rng.uniform(-40, h * 0.8)
        g = np.exp(-(((XX - x) / 2.2) ** 2 + ((YY - y) / 2.2) ** 2)) * 0.5 * (a.a < 0.5)
        a.rgb = a.rgb * (1 - g[..., None]) + np.array((220, 255, 120), float) * g[..., None]; a.a = np.maximum(a.a, g); a.put(x, y, (250, 255, 200))
    return a


def sheet4(path):
    picks = [x for x in L if x[0] in ("Gorgemaw (round 4)", "Rootwarden (round 4)")]
    cols = 2; cw, ch = UW * SCALE, UW * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, ch + 100), (22, 22, 32)); d = ImageDraw.Draw(out)
    f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
    d.text((out.width // 2, 34), "Lords round 4: Gorgemaw and Rootwarden", fill=(240, 236, 255), font=ft, anchor="mm")
    for i, (name, biome, says, fn) in enumerate(picks):
        cx, cy = 20 + i * cw, 70
        out.paste(Image.new("RGB", (cw - 12, ch - 12), (36, 34, 50)), (cx + 6, cy + 6))
        img = fn().image().resize((UW * SCALE, UW * SCALE), Image.NEAREST); out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + UW * SCALE + 4), name.replace(" (round 4)", ""), fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + UW * SCALE + 36), says, fill=(170, 170, 200), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "r4":
    sheet4(sys.argv[1])


# ================================================================ round 5 (Dec 4, Isaac: Rootwarden "needs to be the acid coming
# out of the top... make the acid look more acidy... the weird tentacles on the side of its face... make it just like green
# flowing down onto the ground")
ACID = ramp("#0c2a04", "#1e5a08", "#3c9a10", "#6ad21c", "#b4f43c", "#f0ffb0")


def acid_fill(a, m, seed, glow=0.0):
    """acid: bright toxic green, deep where thick, a wet shine and bubbles, a glow round it"""
    d = ndi.distance_transform_edt(m) / RES
    t = np.clip(0.35 + 0.5 * noise(seed, 3) + 0.25 * np.clip(d / 4, 0, 1), 0, 1)
    if glow:
        g = ndi.gaussian_filter(m.astype(float), 3 * RES) * glow * (~m)
        a.rgb = a.rgb * (1 - g[..., None]) + np.array((150, 255, 60), float) * g[..., None]
    a.paint(m, sample(ACID, t))
    gy, gx = np.gradient(ndi.gaussian_filter(m.astype(float), RES))
    shine = m & ((-gx - gy) > 0.04); a.paint(shine, ACID[-1], 0.75)
    edge = m & ~ndi.binary_erosion(m, iterations=1); a.paint(edge, ACID[0], 0.7)


def acid_stream(points, w0, w1):
    """a flowing stream along points, thinning out"""
    mm = np.zeros((H, W), bool)
    n = len(points)
    for i, (x, y) in enumerate(points):
        r = w0 + (w1 - w0) * i / max(1, n - 1) + 0.35 * math.sin(i * 0.9)
        mm |= ((XX - x) ** 2 + (YY - y) ** 2) <= r * r
    return mm


@lord("Rootwarden (round 5)", "Native Forest", "rotting wood; acid bubbling out of its crown, running down to the ground")
def root_a3():
    a = Art(); R = ramp("#120a04", "#261608", "#3e2812", "#5a3e22", "#7c5c38", "#a8865a"); shadow(a, 60)
    rng = np.random.default_rng(81)
    # dead branches (no leaves now): gnarled, darker, rotting
    for sx in (-1, 1):
        main = curve(CX + sx * 12, BASE - 52, -math.pi / 2 - sx * 0.55, 44, sx * 0.016, wob=0.09, rng=rng)
        taper(a, main, 3.6, 0.7, (20, 10, 4), (70, 48, 26), (116, 86, 54))
        for j in (14, 26, 36):
            bx, by = main[j]; taper(a, curve(bx, by, -math.pi / 2 - sx * (1.0 + rng.uniform(-0.3, 0.3)), int(rng.uniform(10, 16)), sx * 0.02, wob=0.08, rng=rng), 1.8, 0.4, (20, 10, 4), (74, 52, 28))
    m = lumpy(blob(48, 68), 72, amp=2.5, cell=10)
    top, h, w = body(a, m, R, tex=0.14, texcell=4, gloss=False, seed=73)
    grain = ndi.zoom(np.random.default_rng(75).random((H // 3 + 2, W // 14 + 2)), (3, 14), order=1)[:H, :W]
    a.paint(m & (grain > 0.7), (16, 8, 2), 0.6); a.paint(m & (grain < 0.12), R[-1], 0.2)
    # rot: darker, soft patches eaten into the wood
    a.paint(m & (noise(82, 6) > 0.62), (24, 14, 6), 0.5)
    # the puddle it stands in, spreading wide on the ground
    pud = lumpy((((XX - CX) / 66) ** 2 + ((YY - BASE - 1) / 5.5) ** 2 <= 1), 83, 3, 8) & (YY >= BASE - 4)
    acid_fill(a, pud & ~m, 84, glow=0.5)
    # acid welling out of its crown: a bubbling mound, splashes thrown up
    crown = lumpy((((XX - CX) / 22) ** 2 + ((YY - top - 3) / 7) ** 2 <= 1), 85, 3, 6) & (YY < top + 9)
    # streams running down its sides from the crown to the puddle, following the body
    streams = np.zeros((H, W), bool)
    for k, (sx, x0) in enumerate(((-1, 12), (-1, 17), (-1, 21), (1, 13), (1, 18), (1, 22))):
        x = CX + sx * x0; y = top + 5; pts = []; ph = rng.uniform(0, 6); amp = rng.uniform(0.25, 0.5)
        while y < BASE + 2:
            pts.append((x, y))
            # slide down the outside of the body: hug the surface, stay off the face, wander
            fx = abs(x - CX) < 24 and top + h * 0.3 < y < top + h * 0.85
            if fx or inm(m, x + sx * 2.0, y + 0.5): x += sx * 0.32
            x += math.sin(y * 0.35 + ph) * amp; y += 0.5
        streams |= acid_stream(pts, rng.uniform(1.8, 2.8), rng.uniform(1.0, 1.6))
    # short drips off the crown's rim
    for i in range(9):
        x = CX + rng.uniform(-18, 18); y = top + 6; L = rng.uniform(3, 8)
        if abs(x - CX) < 9: continue
        streams |= acid_stream([(x + math.sin(k * 0.4) * 0.3, y + k * 0.5) for k in range(int(L * 2))], 1.2, 0.6)
    acid_fill(a, (streams | crown), 86, glow=0.35)
    # splashes over the crown, drops in the air
    for i in range(14):
        x, y = CX + rng.normal(0, 10), top - rng.uniform(1, 12)
        dm = ((XX - x) / rng.uniform(0.8, 1.6)) ** 2 + ((YY - y) / rng.uniform(1.0, 2.2)) ** 2 <= 1; acid_fill(a, dm, 87 + i)
    # bubbles popping on the acid
    for i in range(26):
        if i < 12: x, y = CX + rng.uniform(-20, 20), top + rng.uniform(-2, 6)
        else: x, y = CX + rng.uniform(-60, 60), BASE + rng.uniform(-3, 3)
        r = rng.uniform(0.6, 1.8)
        if not inm(crown | pud | streams, x, y): continue
        rg = (((XX - x) ** 2 + (YY - y) ** 2) <= r * r) & ~(((XX - x) ** 2 + (YY - y) ** 2) <= (r - 0.5) ** 2); a.paint(rg, (220, 255, 140), 0.85)
        a.put(x - r * 0.4, y - r * 0.4, (255, 255, 230))
    for sx in (-1, 1):
        hole = (((XX - CX - sx * 14) / 8) ** 2 + ((YY - top - h * 0.46) / 5.4) ** 2 <= 1) & m; a.paint(hole, (4, 2, 0))
        a.paint(ndi.binary_dilation(hole, iterations=RES) & ~hole & m, (116, 86, 54), 0.6)
    eyes(a, top + h * 0.47, 28, 5.2, 2.8, (10, 20, 0), (190, 255, 60), (4, 2, 0), tilt=0.6)
    maw(a, top + h * 0.71, 22, 8, (20, 50, 4), (214, 220, 160), (10, 6, 2), jag=4, rng=rng)
    a.outline((8, 6, 2))
    # fumes off the acid, soft, not part of its body
    fume = np.zeros((H, W))
    for i in range(10):
        x0 = CX + rng.uniform(-50, 50); y0 = (top + 2) if i < 5 else BASE
        if i < 5: x0 = CX + rng.uniform(-16, 16)
        for k in np.arange(0, 20, 0.5):
            r = 1.0 + k * 0.15; fume += (((XX - x0 - math.sin(k * 0.3 + i) * 3) ** 2 + (YY - y0 + k) ** 2) <= r * r) * 0.05 * (1 - k / 20)
    fume = np.clip(ndi.gaussian_filter(fume, 2), 0, 0.45) * (a.a < 0.5)
    a.rgb = a.rgb * (1 - fume[..., None]) + np.array((160, 230, 80), float) * fume[..., None]; a.a = np.maximum(a.a, fume)
    return a


def sheet5(path):
    fn = [x for x in L if x[0] == "Rootwarden (round 5)"][0][3]
    S2 = 4
    out = Image.new("RGB", (UW * S2 + 40, UW * S2 + 90), (22, 22, 32)); d = ImageDraw.Draw(out)
    ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    d.text((out.width // 2, 30), "Rootwarden: acid from its crown", fill=(240, 236, 255), font=ft, anchor="mm")
    out.paste(Image.new("RGB", (UW * S2, UW * S2), (36, 34, 50)), (20, 70))
    img = fn().image().resize((UW * S2, UW * S2), Image.NEAREST); out.paste(img, (20, 70), img)
    out.save(path)


if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "r5":
    sheet5(sys.argv[1])
