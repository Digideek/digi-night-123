"""Crystal slime concepts (Dec 4, Isaac: the Clear Slime that turns down every element becomes a crystal form at
level 25: "make them look super crystalline, super crystallic, super pretty"). Twelve looks to pick from.
Slime rules kept: round slime body, no limbs, two eyes (no white in them), no smile.
   python3 crystal_concepts.py out.png"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

W = H = 112          # one concept's canvas, in art pixels
SCALE = 4
BASE = 92            # ground line
LIGHT = np.array([-0.55, -0.7, 0.45]); LIGHT /= np.linalg.norm(LIGHT)


def hexc(s):
    s = s.lstrip("#"); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def ramp(*cols):
    return np.array([hexc(c) for c in cols], float)


def sample(r, t):
    t = np.clip(t, 0, 1) * (len(r) - 1)
    i = np.clip(np.floor(t).astype(int), 0, len(r) - 2); f = (t - i)[..., None]
    return r[i] * (1 - f) + r[i + 1] * f


YY, XX = np.mgrid[0:H, 0:W].astype(float)


def blob(cx, w, h, squash=0.0, lean=0.0):
    """slime silhouette (Poring-round): a round dome that settles wide and soft on the ground"""
    h = h * 0.82
    top = BASE - h
    y = np.clip((YY - top) / h, 0, 1)              # 0 top .. 1 base
    dome = np.sqrt(np.clip(1 - (1 - y) ** 2, 0, 1))
    half = w * (dome * (1 - 0.10 * y ** 8) + (0.06 + squash) * y ** 4)
    m = (np.abs(XX - cx - lean * (1 - y) * w) <= half) & (YY >= top) & (YY <= BASE)
    return ndi.binary_opening(m, iterations=1)


def facets(mask, n, seed, cx, cy, jag=0.0):
    """Voronoi facets inside the mask, each with its own tilted normal (a cut gem)"""
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(mask)
    pick = rng.choice(len(xs), n, replace=False)
    px, py = xs[pick].astype(float), ys[pick].astype(float)
    d = (XX[..., None] - px) ** 2 + (YY[..., None] - py) ** 2
    lab = np.argmin(d, axis=-1)
    # facet normal: points outward from the body centre, tilted a little at random
    nx = (px - cx) / 22 + rng.normal(0, 0.55, n)
    ny = (py - cy) / 22 + rng.normal(0, 0.55, n) - 0.2
    nz = np.full(n, 1.0)
    N = np.stack([nx, ny, nz], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    shade = ((N @ LIGHT) * 0.5 + 0.5)[lab]
    edge = np.zeros_like(mask)
    edge[:, 1:] |= lab[:, 1:] != lab[:, :-1]; edge[1:, :] |= lab[1:, :] != lab[:-1, :]
    return lab, shade, edge & mask


def brilliant(mask, cx, cy, spokes=16, rings=3):
    """round-brilliant cut: facets in rings and spokes around a table"""
    a = (np.arctan2(YY - cy, XX - cx) + math.pi) / (2 * math.pi)
    r = np.hypot(XX - cx, (YY - cy) * 1.15)
    rmax = r[mask].max()
    ring = np.minimum((r / rmax * rings).astype(int), rings - 1)
    sp = (a * spokes + ring * 0.5).astype(int) % spokes
    lab = np.where(r < rmax * 0.28, -1, ring * spokes + sp)
    na = (sp + 0.5) / spokes * 2 * math.pi - math.pi
    tilt = 0.25 + ring * 0.3
    N = np.stack([np.cos(na) * tilt, np.sin(na) * tilt, np.ones_like(na)], -1)
    N[lab == -1] = (0, 0, 1)
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    shade = (N @ LIGHT) * 0.5 + 0.5
    edge = np.zeros_like(mask)
    edge[:, 1:] |= lab[:, 1:] != lab[:, :-1]; edge[1:, :] |= lab[1:, :] != lab[:-1, :]
    return lab, shade, edge & mask


class Art:
    def __init__(self):
        self.rgb = np.zeros((H, W, 3)); self.a = np.zeros((H, W))

    def paint(self, m, col, alpha=1.0):
        col = np.broadcast_to(np.asarray(col, float), (H, W, 3))
        al = (m.astype(float) if m.dtype == bool else m) * alpha
        self.rgb = self.rgb * (1 - al[..., None]) + col * al[..., None]
        self.a = np.maximum(self.a, np.where(al > 0, 1.0, 0) if m.dtype == bool else al)

    def put(self, x, y, col, alpha=1.0):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H:
            self.rgb[y, x] = self.rgb[y, x] * (1 - alpha) + np.array(col, float) * alpha; self.a[y, x] = 1

    def outline(self, col, mask=None):
        a = self.a > 0.5 if mask is None else mask
        o = ndi.binary_dilation(a) & ~a
        self.paint(o, col)

    def image(self):
        out = np.dstack([np.clip(self.rgb, 0, 255), self.a * 255]).astype(np.uint8)
        return Image.fromarray(out, "RGBA")


def sparkle(art, x, y, r, col=(255, 255, 255)):
    art.put(x, y, col)
    for k in range(1, r + 1):
        al = 1 - (k - 1) / (r + 0.5)
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)):
            art.put(x + dx, y + dy, col, al)
    if r >= 3:
        for dx, dy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            art.put(x + dx, y + dy, col, 0.5)


def shard(art, x, y, s, ang, R, edge):
    """a floating pointed crystal (a long diamond), lit on one face"""
    ca, sa = math.cos(ang), math.sin(ang)
    u = (XX - x) * ca + (YY - y) * sa; v = -(XX - x) * sa + (YY - y) * ca
    m = (np.abs(u) / (s * 1.6) + np.abs(v) / (s * 0.55)) <= 1
    lit = v < 0
    art.paint(m & lit, R[-2]); art.paint(m & ~lit, R[len(R) // 2])
    art.paint(m & (np.abs(v) < 0.6), R[-1], 0.6)
    o = ndi.binary_dilation(m) & ~m & (art.a < 0.5); art.paint(o, edge)


def spire(art, x, base, h, w, R, edge, lean=0.0):
    """a crystal point growing up from the body (hexagonal prism with a tip), lit left"""
    tip = base - h
    y = YY
    t = np.clip((y - tip) / max(1, h), 0, 1)
    half = np.where(t < 0.35, w * t / 0.35, w)
    cxs = x + lean * (base - y)
    m = (np.abs(XX - cxs) <= half) & (y >= tip) & (y <= base)
    left = XX < cxs - half * 0.15; mid = np.abs(XX - cxs) <= half * 0.15
    art.paint(m & left, R[-2]); art.paint(m & mid, R[-1]); art.paint(m & ~left & ~mid, R[len(R) // 2 - 1])
    o = ndi.binary_dilation(m) & ~m & (art.a < 0.5); art.paint(o, edge)


def eyes(art, cx, ey, sep, eh, ew, col=(24, 18, 40), glint=None, star=False):
    for sx in (-1, 1):
        x = cx + sx * sep / 2
        if star:
            ang = np.arctan2(YY - ey, XX - x); r = np.hypot(XX - x, YY - ey)
            lim = ew * (0.55 + 0.45 * np.cos(5 * (ang + math.pi / 2))) ** 1.4 + 0.8
            art.paint(r <= lim, col)
        else:
            m = ((XX - x) / ew) ** 2 + ((YY - ey) / eh) ** 2 <= 1
            art.paint(m, col)
            if glint is not None:   # a tinted glint (never white: Isaac, Dec 1)
                art.put(x - ew * 0.35, ey - eh * 0.45, glint); art.put(x - ew * 0.35 + 1, ey - eh * 0.45, glint, 0.6)


def mouth(art, cx, my, kind, col=(24, 18, 40)):
    if kind == "line":
        for dx in range(-3, 4): art.put(cx + dx, my, col)
    elif kind == "dot":
        art.put(cx, my, col); art.put(cx + 1, my, col); art.put(cx, my + 1, col); art.put(cx + 1, my + 1, col)
    elif kind == "zig":
        for i, dx in enumerate(range(-4, 5)): art.put(cx + dx, my + (i % 2), col)


def gem_body(art, mask, R, edge_col, cx, cy, cut="voronoi", n=34, seed=1, clarity=0.35, glow=None, rainbow=0.0,
             core=None, inner=None, edge_light=0.45):
    """the crystal itself: facet shading from the ramp, see-through toward the middle, lit facet edges, rim light"""
    if cut == "brilliant":
        lab, shade, edges = brilliant(mask, cx, cy)
    else:
        lab, shade, edges = facets(mask, n, seed, cx, cy)
    d = ndi.distance_transform_edt(mask)
    depth = np.clip(d / max(1, d.max()), 0, 1)
    col = sample(R, np.clip(shade, 0, 1) ** 1.6)
    # volume: lower body a touch deeper, like light falling off through the stone
    ys = np.where(mask, YY, np.nan); top = np.nanmin(ys); yy = np.clip((YY - top) / max(1, BASE - top), 0, 1)
    col = col * (1.0 - 0.28 * yy[..., None] ** 2)
    if rainbow:
        hue = ((XX + YY * 0.6) / 38.0 + lab * 0.13) % 1.0
        rb = np.stack([np.clip(np.abs(hue * 6 - 3) - 1, 0, 1), np.clip(2 - np.abs(hue * 6 - 2), 0, 1),
                       np.clip(2 - np.abs(hue * 6 - 4), 0, 1)], -1) * 255
        col = col * (1 - rainbow) + (0.55 * rb + 0.45 * col) * rainbow
    if glow is not None:   # light caught inside
        g = np.exp(-(((XX - cx) / 16) ** 2 + ((YY - cy - 4) / 12) ** 2))
        col = col * (1 - 0.55 * g[..., None]) + np.array(glow, float) * 0.55 * g[..., None]
    art.paint(mask, col)
    if inner is not None: inner(art, mask, depth)
    if core is not None: core(art)
    # see-through: the middle lets the ground and core read through a little
    art.paint(mask & (depth > 0.35), sample(R, 0.95 * np.ones((H, W))), clarity * 0.25)
    art.paint(edges & (shade > 0.45), R[-1], edge_light)
    art.paint(edges & (shade <= 0.45), R[1], edge_light * 0.8)
    # rim light on the shadow side, and a hot specular facet top-left
    rim = mask & ~ndi.binary_erosion(mask, iterations=1)
    art.paint(rim & (XX > cx + 4), R[-2], 0.8)
    hot = lab == lab.flat[np.argmax(np.where(mask, shade, -1))]
    art.paint(hot & mask, R[-1], 0.85)
    # the wet-jelly gloss: a bright crescent on the top-left of the dome
    ys2, xs2 = np.nonzero(mask); top2 = ys2.min(); hh = BASE - top2; ww = (xs2.max() - xs2.min()) / 2
    gx, gy = cx - ww * 0.42, top2 + hh * 0.30
    g1 = (((XX - gx) / (ww * 0.30)) ** 2 + ((YY - gy) / (hh * 0.16)) ** 2 <= 1)
    g2 = (((XX - gx - 2) / (ww * 0.30)) ** 2 + ((YY - gy - 2) / (hh * 0.16)) ** 2 <= 1)
    art.paint(g1 & ~g2 & mask, (255, 255, 255), 0.85)
    art.paint(g1 & g2 & mask, R[-1], 0.35)
    art.outline(edge_col)


def ground_shadow(art, cx, w):
    m = ((XX - cx) / (w + 4)) ** 2 + ((YY - BASE - 1) / 2.6) ** 2 <= 1
    art.paint(m, (20, 22, 40), 0.35)


def caustic(art, cx, w, R):
    """light thrown on the ground through the crystal"""
    rng = np.random.default_rng(int(cx * 7 + w))
    for i in range(7):
        x = cx + rng.uniform(-w, w); y = BASE + rng.uniform(1, 4)
        art.put(x, y, R[-2], 0.55); art.put(x + 1, y, R[-1], 0.35)


# ---------------------------------------------------------------------------------------------- the concepts
C = []


def concept(name, says):
    def d(fn): C.append((name, says, fn)); return fn
    return d


CX = W // 2


@concept("Clear Quartz", "pure rock crystal, light caught inside")
def c1():
    a = Art(); R = ramp("#3a4a6e", "#6f86b5", "#a9c3ea", "#d8ecff", "#f4fbff", "#ffffff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 60)
    gem_body(a, m, R, (40, 52, 92), CX, BASE - 30, n=40, seed=3, glow=(230, 245, 255))
    eyes(a, CX, BASE - 34, 22, 6, 4, glint=(150, 200, 255)); mouth(a, CX, BASE - 24, "line")
    caustic(a, CX, 34, R)
    for x, y, r in ((CX - 30, BASE - 66, 3), (CX + 26, BASE - 50, 2), (CX - 14, BASE - 18, 2)): sparkle(a, x, y, r)
    return a


@concept("Brilliant", "cut like a diamond, facets in rings")
def c2():
    a = Art(); R = ramp("#2c3550", "#5b6d96", "#9fb4dc", "#d2e2fb", "#f2f8ff", "#ffffff")
    ground_shadow(a, CX, 33); m = blob(CX, 33, 58)
    gem_body(a, m, R, (34, 40, 70), CX, BASE - 30, cut="brilliant", rainbow=0.18, glow=(255, 255, 255))
    eyes(a, CX, BASE - 32, 22, 6, 4, glint=(170, 200, 255)); mouth(a, CX, BASE - 22, "dot")
    for x, y, r in ((CX - 24, BASE - 58, 4), (CX + 28, BASE - 40, 3), (CX + 8, BASE - 62, 2), (CX - 34, BASE - 22, 2)): sparkle(a, x, y, r)
    caustic(a, CX, 33, R)
    return a


@concept("Prism", "splits the light into rainbows")
def c3():
    a = Art(); R = ramp("#3a3d5c", "#7378a6", "#b5b9e6", "#e2e4ff", "#fbfbff", "#ffffff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 58)
    gem_body(a, m, R, (44, 40, 80), CX, BASE - 30, n=26, seed=8, rainbow=0.55, glow=(255, 255, 255))
    eyes(a, CX, BASE - 33, 22, 6, 4, glint=(255, 170, 230)); mouth(a, CX, BASE - 23, "zig")
    # a rainbow thrown on the ground behind it
    for i, c in enumerate(((255, 90, 90), (255, 170, 60), (255, 235, 80), (90, 220, 120), (80, 170, 255), (170, 110, 255))):
        for dx in range(0, 18): a.put(CX + 36 + dx, BASE - 4 + i * 0.0 + dx * 0.15 + i, c, 0.65 - dx * 0.03)
    for x, y, r in ((CX - 26, BASE - 60, 3), (CX + 24, BASE - 62, 2)): sparkle(a, x, y, r)
    return a


@concept("Amethyst Crown", "purple, crystal points grown on its head")
def c4():
    a = Art(); R = ramp("#2b1640", "#5a2d86", "#8a52c4", "#b98ae8", "#e2c8ff", "#fbf2ff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 54)
    gem_body(a, m, R, (40, 16, 60), CX, BASE - 28, n=36, seed=11, glow=(220, 170, 255))
    top = BASE - 54
    for dx, h, w, ln in ((-14, 12, 3, 0.25), (-6, 18, 3.5, 0.08), (2, 22, 4, -0.02), (10, 16, 3.5, -0.12), (17, 10, 3, -0.3)):
        spire(a, CX + dx, top + 8 + abs(dx) * 0.25, h, w, R, (40, 16, 60), ln)
    eyes(a, CX, BASE - 28, 22, 6, 4, glint=(200, 140, 255)); mouth(a, CX, BASE - 18, "line")
    for x, y, r in ((CX - 26, BASE - 72, 3), (CX + 22, BASE - 74, 2), (CX + 30, BASE - 30, 2)): sparkle(a, x, y, r, (255, 230, 255))
    return a


@concept("Geode", "rock shell cracked open on an amethyst heart")
def c5():
    a = Art(); RS = ramp("#2e2a2c", "#57504f", "#857b76", "#ada39c", "#d0c8c0", "#e9e3dc")
    RA = ramp("#311647", "#5e2a8d", "#9356cc", "#c08cf0", "#ead2ff", "#ffffff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 56)
    gem_body(a, m, RS, (30, 24, 28), CX, BASE - 28, n=22, seed=5, clarity=0.0, edge_light=0.25)
    # the opened front: an irregular window full of tiny amethyst points
    win = (((XX - CX) / 21) ** 2 + ((YY - (BASE - 24)) / 17) ** 2 <= 1) & m
    rng = np.random.default_rng(4)
    win &= ~((((XX - CX) / 21) ** 2 + ((YY - (BASE - 24)) / 17) ** 2 > 0.8) & (rng.random((H, W)) < 0.5))
    lab, shade, edges = facets(win, 60, 9, CX, BASE - 24)
    a.paint(win, sample(RA, 0.1 + 0.9 * shade)); a.paint(edges, RA[-1], 0.5)
    rim = ndi.binary_dilation(win, iterations=2) & ~win & m; a.paint(rim, (236, 230, 222))
    eyes(a, CX, BASE - 40, 20, 5, 4, glint=(200, 150, 255)); mouth(a, CX, BASE - 33, "dot")
    for x, y in ((CX - 8, BASE - 26), (CX + 9, BASE - 18), (CX + 2, BASE - 30), (CX - 12, BASE - 14)): sparkle(a, x, y, 2, (255, 240, 255))
    return a


@concept("Rose Quartz", "soft pink, a warm glow inside")
def c6():
    a = Art(); R = ramp("#5c2a3c", "#9c4f6a", "#d4889f", "#f2b9c8", "#ffe2ea", "#fff7f9")
    ground_shadow(a, CX, 33); m = blob(CX, 33, 56, squash=0.1)
    gem_body(a, m, R, (78, 30, 50), CX, BASE - 28, n=20, seed=21, clarity=0.7, glow=(255, 236, 240), edge_light=0.3)
    eyes(a, CX, BASE - 30, 22, 6, 4, glint=(255, 160, 190)); mouth(a, CX, BASE - 20, "line", (70, 24, 44))
    for x, y, r in ((CX - 28, BASE - 58, 3), (CX + 30, BASE - 46, 2)): sparkle(a, x, y, r, (255, 230, 240))
    caustic(a, CX, 33, R)
    return a


@concept("Opal Fire", "milky opal with flashes of colour")
def c7():
    a = Art(); R = ramp("#4a5468", "#8994ab", "#c4cde0", "#e8eef8", "#f8fbff", "#ffffff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 56)

    def flecks(art, mask, depth):
        rng = np.random.default_rng(7)
        cols = [(255, 80, 120), (80, 230, 170), (90, 160, 255), (255, 200, 60), (190, 100, 255), (60, 220, 240)]
        for i in range(26):
            x, y = rng.uniform(CX - 26, CX + 26), rng.uniform(BASE - 50, BASE - 6)
            fm = (((XX - x) / rng.uniform(2, 5)) ** 2 + ((YY - y) / rng.uniform(1.2, 3)) ** 2 <= 1) & mask
            art.paint(fm, cols[i % len(cols)], 0.75)
    gem_body(a, m, R, (52, 58, 84), CX, BASE - 28, n=18, seed=2, clarity=0.5, inner=flecks, edge_light=0.25)
    eyes(a, CX, BASE - 32, 22, 6, 4, glint=(120, 200, 255)); mouth(a, CX, BASE - 22, "dot")
    for x, y, r in ((CX - 26, BASE - 60, 3), (CX + 26, BASE - 58, 2)): sparkle(a, x, y, r)
    return a


@concept("Sapphire Frost", "deep blue, frost cracks inside")
def c8():
    a = Art(); R = ramp("#0b1a4a", "#14307f", "#2457c0", "#4f8be8", "#9cc6ff", "#e6f2ff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 58)

    def frost(art, mask, depth):
        rng = np.random.default_rng(12)
        for b in range(5):
            x, y, ang = CX + rng.uniform(-14, 14), BASE - rng.uniform(14, 44), rng.uniform(0, 6.28)
            for s in range(18):
                if 0 <= int(y) < H and 0 <= int(x) < W and mask[int(y), int(x)]: art.put(x, y, (200, 230, 255), 0.7)
                if s % 5 == 4:
                    for k in range(1, 4):
                        qx, qy = x + math.cos(ang + 1.1) * k, y + math.sin(ang + 1.1) * k
                        if 0 <= int(qy) < H and 0 <= int(qx) < W and mask[int(qy), int(qx)]: art.put(qx, qy, (200, 230, 255), 0.5)
                x += math.cos(ang); y += math.sin(ang); ang += rng.uniform(-0.4, 0.4)
    gem_body(a, m, R, (8, 14, 44), CX, BASE - 30, n=30, seed=14, inner=frost, glow=(120, 180, 255))
    eyes(a, CX, BASE - 34, 22, 6, 4, glint=(120, 200, 255)); mouth(a, CX, BASE - 24, "zig", (8, 14, 44))
    for x, y, r in ((CX - 28, BASE - 62, 3), (CX + 24, BASE - 66, 2), (CX + 32, BASE - 28, 2)): sparkle(a, x, y, r, (210, 235, 255))
    return a


@concept("Emerald Step-Cut", "green, cut in steps like an emerald")
def c9():
    a = Art(); R = ramp("#04301f", "#0b5c3a", "#16955c", "#3fcf86", "#9cf2c3", "#ecfff4")
    ground_shadow(a, CX, 33); m = blob(CX, 33, 56)
    a2 = Art()
    # step cut: nested rounded rectangles, each band lit by its side
    cy = BASE - 28
    k = np.maximum(np.abs(XX - CX) / 33, np.abs(YY - cy) / 28)
    band = np.minimum((k * 5).astype(int), 4)
    side = np.where(np.abs(XX - CX) / 33 > np.abs(YY - cy) / 28, np.sign(XX - CX) * 1.0, np.sign(YY - cy) * 2.0)
    shade = np.select([side == -1, side == -2, side == 1, side == 2], [0.85, 0.95, 0.35, 0.25], 0.6)
    shade = np.where(band == 0, 0.75, shade)
    col = sample(R, 0.15 + 0.8 * shade)
    a.paint(m, col)
    edges = np.zeros_like(m)
    lab = band * 10 + side.astype(int) + 5
    edges[:, 1:] |= lab[:, 1:] != lab[:, :-1]; edges[1:, :] |= lab[1:, :] != lab[:-1, :]
    a.paint(edges & m, R[-2], 0.55)
    g = np.exp(-(((XX - CX) / 12) ** 2 + ((YY - cy) / 9) ** 2)); a.paint(m, (190, 255, 220), 0); a.rgb = a.rgb * (1 - 0.4 * g[..., None] * m[..., None]) + np.array((200, 255, 225)) * 0.4 * g[..., None] * m[..., None]
    a.outline((4, 30, 20))
    eyes(a, CX, BASE - 32, 22, 6, 4, glint=(140, 255, 190)); mouth(a, CX, BASE - 22, "line", (4, 30, 20))
    for x, y, r in ((CX - 26, BASE - 58, 3), (CX + 28, BASE - 50, 2)): sparkle(a, x, y, r, (220, 255, 235))
    return a


@concept("Shard Halo", "a ring of shards circling it", )
def c10():
    a = Art(); R = ramp("#34405e", "#6a7fb0", "#a6bfe8", "#d6eaff", "#f3faff", "#ffffff")
    RS = ramp("#3a4c7a", "#7093d0", "#b4d4ff", "#e8f4ff", "#ffffff")
    ground_shadow(a, CX, 30)
    for i in range(7):   # back half of the ring, behind the body
        ang = math.pi + i / 7 * math.pi
        x, y = CX + math.cos(ang) * 40, BASE - 36 + math.sin(ang) * 10
        if math.sin(ang) < 0: shard(a, x, y, 4 + (i % 2), 1.35 + 0.2 * math.cos(ang), RS, (40, 52, 90))
    m = blob(CX, 30, 52)
    gem_body(a, m, R, (40, 52, 92), CX, BASE - 26, n=34, seed=17, glow=(220, 240, 255))
    for i in range(7):   # front half
        ang = i / 7 * math.pi
        x, y = CX + math.cos(ang) * 40, BASE - 36 + math.sin(ang) * 10
        shard(a, x, y, 4 + (i % 2), 1.35 + 0.2 * math.cos(ang), RS, (40, 52, 90))
    eyes(a, CX, BASE - 28, 20, 5, 4, glint=(150, 200, 255)); mouth(a, CX, BASE - 19, "dot")
    for x, y, r in ((CX - 32, BASE - 66, 3), (CX + 30, BASE - 64, 2)): sparkle(a, x, y, r)
    return a


@concept("Citrine Cluster", "golden, with points jutting from its sides")
def c11():
    a = Art(); R = ramp("#4a2a04", "#8a5409", "#c98a16", "#f0bf3c", "#ffe7a0", "#fffbe8")
    ground_shadow(a, CX, 34)
    for x, b, h, w, ln in ((CX - 30, BASE - 10, 20, 4, 0.55), (CX + 28, BASE - 8, 22, 4, -0.6), (CX - 20, BASE - 40, 16, 3.5, 0.35), (CX + 22, BASE - 44, 18, 3.5, -0.35)):
        spire(a, x, b, h, w, R, (60, 34, 4), ln)
    m = blob(CX, 32, 52)
    gem_body(a, m, R, (60, 34, 4), CX, BASE - 26, n=34, seed=23, glow=(255, 240, 180))
    eyes(a, CX, BASE - 28, 20, 5, 4, glint=(255, 160, 60), star=False); mouth(a, CX, BASE - 19, "zig", (60, 34, 4))
    for x, y, r in ((CX - 4, BASE - 66, 3), (CX + 34, BASE - 34, 2), (CX - 36, BASE - 30, 2)): sparkle(a, x, y, r, (255, 250, 220))
    caustic(a, CX, 34, R)
    return a


@concept("Starlight", "night-sky crystal, stars inside, star eyes")
def c12():
    a = Art(); R = ramp("#0b0820", "#1d1450", "#3a2a8a", "#6a55c8", "#a996f0", "#e4dcff")
    ground_shadow(a, CX, 34); m = blob(CX, 34, 58)

    def stars(art, mask, depth):
        rng = np.random.default_rng(31)
        for i in range(30):
            x, y = rng.uniform(CX - 28, CX + 28), rng.uniform(BASE - 54, BASE - 4)
            if mask[int(y), int(x)]: art.put(x, y, (255, 250, 220) if i % 3 else (180, 220, 255), rng.uniform(0.5, 1))
        for x, y in ((CX - 12, BASE - 16), (CX + 14, BASE - 42), (CX + 6, BASE - 10)): sparkle(art, x, y, 2, (255, 248, 210))
    gem_body(a, m, R, (6, 4, 20), CX, BASE - 30, n=32, seed=29, inner=stars, glow=(120, 90, 255))
    eyes(a, CX, BASE - 34, 22, 6, 5, col=(255, 236, 160), star=True); mouth(a, CX, BASE - 23, "line", (255, 236, 160))
    for x, y, r in ((CX - 30, BASE - 64, 3), (CX + 28, BASE - 66, 2)): sparkle(a, x, y, r, (255, 248, 210))
    return a


def sheet(path):
    cols, rows = 4, 3
    cw, ch = W * SCALE, H * SCALE + 70
    out = Image.new("RGB", (cols * cw + 40, rows * ch + 110), (24, 26, 40))
    d = ImageDraw.Draw(out)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
        f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
        ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)
    except Exception:
        f1 = f2 = ft = ImageFont.load_default()
    d.text((out.width // 2, 34), "Crystal slime concepts: the Clear Slime that never took an element (level 25)", fill=(235, 240, 255), font=ft, anchor="mm")
    for i, (name, says, fn) in enumerate(C):
        cx, cy = 20 + (i % cols) * cw, 80 + (i // cols) * ch
        tile = Image.new("RGB", (cw - 12, ch - 12), (34, 38, 58))
        out.paste(tile, (cx + 6, cy + 6))
        img = fn().image().resize((W * SCALE, H * SCALE), Image.NEAREST)
        out.paste(img, (cx, cy), img)
        d.text((cx + cw // 2, cy + H * SCALE + 6), f"{i + 1}. {name}", fill=(255, 255, 255), font=f1, anchor="mt")
        d.text((cx + cw // 2, cy + H * SCALE + 38), says, fill=(170, 180, 210), font=f2, anchor="mt")
    out.save(path)


if __name__ == "__main__":
    sheet(sys.argv[1] if len(sys.argv) > 1 else "crystal_concepts.png")
