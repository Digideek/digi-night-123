"""Infected slime concepts (Dec 4, Isaac: "when something gets infected I don't want it to look exactly the same as it was
before... show me some good zombified infected slimes... a bunch of different looking ones, so it's not uniform").
Takes a real slime's first idle frame and rots it six different ways, in the Brood Mother's purple virus colours.
  python3 -I infected_concepts.py <game folder> <out.png>"""
import sys, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SC = [1.0]
VIR = np.array((230, 90, 255), float); HOT = np.array((255, 200, 255), float)
ROT = np.array((88, 74, 96), float); DEAD = np.array((176, 182, 168), float)

def frame(game, name):
    im = Image.open("%s/assets/sprites/atlases-slimes/%s.png" % (game, name)).convert("RGBA")
    w = im.size[1] // 2; f = np.array(im.crop((0, 0, w, w))).astype(float)
    return f

def lum(c): return c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11

def parts(f):
    """the body, its box, and its two eyes: the best mirrored pair of small dark (or, on a dark slime, bright) spots in
    the upper body"""
    m = f[..., 3] > 128
    ys, xs = np.nonzero(m); top, bot, l, r = ys.min(), ys.max(), xs.min(), xs.max()
    sc = f.shape[0] / 64.0; L = lum(f[..., :3]); bg = ndi.median_filter(L, size=int(7 * sc) | 1)
    core = ndi.binary_erosion(m, iterations=max(1, int(2 * sc)))
    yy0 = np.arange(f.shape[0])[:, None]; band = (yy0 > top + (bot - top) * 0.12) & (yy0 < top + (bot - top) * 0.72)
    cands = []
    for spot in (core & band & (L < bg - 45), core & band & (L > bg + 60)):
        lab, n = ndi.label(spot)
        for i in range(1, n + 1):
            q = lab == i; cnt = int(q.sum())
            if 3 * sc * sc <= cnt <= 90 * sc * sc:
                y, x = np.nonzero(q); cands.append((cnt, y.mean(), x.mean(), q))
    cx = (l + r) / 2.0; best, bs = [], 1e9
    for i in range(len(cands)):
        for j in range(i + 1, len(cands)):
            A, B = cands[i], cands[j]
            if abs(A[1] - B[1]) > 3 * sc or abs(A[2] - B[2]) < 4 * sc: continue
            sym = abs((A[2] + B[2]) / 2 - cx); size = abs(A[0] - B[0]) / max(A[0], B[0])
            score = sym + 10 * size * sc + abs(A[1] - B[1]) - (A[0] + B[0]) * 0.02 / sc
            if score < bs: bs, best = score, [A, B]
    best.sort(key=lambda e: e[2])
    # grow each eye to cover its white rim too, so a dead eye clouds the whole thing
    eyes = []
    for e in best:
        g = ndi.binary_dilation(e[3], iterations=max(1, int(sc))) & m
        eyes.append((e[0], e[1], e[2], g))
    return m, (top, bot, l, r), eyes

def sicken(f, m, amt, tint=ROT):
    """take most of the colour out and pull it to a sick purple-grey, keeping the shading"""
    c = f[..., :3]; L = lum(c)[..., None]
    grey = (L * 0.78 + tint * 0.42) * (0.55 + 0.45 * np.clip(L / 200.0, 0, 1))   # shadows sink deeper
    out = c * (1 - amt) + grey * amt
    f[..., :3] = np.where(m[..., None], out, c); return f

def paint(f, mask, col, a=1.0):
    f[..., :3] = np.where(mask[..., None], f[..., :3] * (1 - a) + np.array(col, float) * a, f[..., :3])

def glow(f, x, y, r, col, a):
    H, W = f.shape[:2]; YY, XX = np.mgrid[0:H, 0:W]
    g = np.exp(-((XX - x) ** 2 + (YY - y) ** 2) / (2 * r * r)) * a
    f[..., :3] = f[..., :3] * (1 - g[..., None]) + np.array(col, float) * g[..., None]
    f[..., 3] = np.maximum(f[..., 3], g * 255 * (f[..., 3] < 128))

def noise(shape, seed, cell):
    rng = np.random.default_rng(seed); s = rng.random((shape[0] // cell + 2, shape[1] // cell + 2))
    return ndi.zoom(s, cell, order=1)[:shape[0], :shape[1]]

def outline(f):
    m = f[..., 3] > 128; ring = ndi.binary_dilation(m) & ~m
    f[ring] = (18, 8, 22, 255)

def bites(f, m, box, rng, n):
    top, bot, l, r = box; H, W = m.shape; YY, XX = np.mgrid[0:H, 0:W]
    for i in range(n):
        a = rng.uniform(-2.6, -0.5) if rng.random() < 0.7 else rng.uniform(0.2, 0.6)
        cx, cy = (l + r) / 2 + math.cos(a) * (r - l) / 2, (top + bot) / 2 + math.sin(a) * (bot - top) / 2
        rr = rng.uniform(1.5, 3.2) * SC[0]; hole = ((XX - cx) ** 2 + (YY - cy) ** 2) <= rr * rr
        f[hole & m, 3] = 0
    m2 = f[..., 3] > 128
    paint(f, ndi.binary_dilation(~m2) & m2 & m, (60, 30, 70), 0.8)

def dead_eye(f, e):
    yy, xx = np.nonzero(e[3]); paint(f, e[3], DEAD)
    paint(f, e[3] & ~ndi.binary_erosion(e[3]), (90, 92, 84), 0.8)
    f[int(round(yy.mean())), int(round(xx.mean())), :3] = (120, 40, 60)

def glow_eye(f, e, r=2.2):
    r *= SC[0]; yy, xx = np.nonzero(e[3]); paint(f, e[3], VIR); paint(f, e[3] & ~ndi.binary_erosion(e[3]), (120, 20, 150), 0.8)
    f[int(round(yy.mean())), int(round(xx.mean())), :3] = HOT; glow(f, xx.mean(), yy.mean(), r, VIR, 0.45)

def drips(f, m, box, rng, n, col=VIR, long=(2, 6)):
    top, bot, l, r = box; col = np.array(col, float); long = (int(long[0] * SC[0]), int(long[1] * SC[0]) + 1)
    xs_done = []
    for i in range(n):
        x = int(rng.uniform(l + 2, r - 2)); ys = np.nonzero(m[:, x])[0]
        if not len(ys): continue
        y0 = int(rng.uniform(top + (bot - top) * 0.3, bot - 2)); L = int(rng.integers(*long))
        for k in range(L):
            y = min(f.shape[0] - 1, y0 + k)
            if f[y, x, 3] < 128 and y > ys.max(): f[y, x] = (*col, 255)
            elif f[y, x, 3] >= 128: f[y, x, :3] = col * 0.85
        ye = min(f.shape[0] - 1, y0 + L); f[ye, x] = (*col, 255)
        if SC[0] > 1.5:
            for k in range(L): 
                y = min(f.shape[0] - 1, y0 + k)
                if x + 1 < f.shape[1] and (f[y, x + 1, 3] >= 128 or y > ys.max()): f[y, x + 1] = (*(col * 0.8), 255)

def veins(f, m, box, rng, n, col=VIR):
    top, bot, l, r = box
    for i in range(n):
        x, y, a = rng.uniform(l, r), rng.uniform(top + 2, bot - 1), rng.uniform(0, 6.28)
        for k in range(int(rng.integers(5, 11) * SC[0])):
            xi, yi = int(round(x)), int(round(y))
            for (ox, oy) in ([(0, 0)] if SC[0] < 1.5 else [(0, 0), (1, 0), (0, 1)]):
                if 0 <= yi + oy < m.shape[0] and 0 <= xi + ox < m.shape[1] and m[yi + oy, xi + ox]: f[yi + oy, xi + ox, :3] = f[yi + oy, xi + ox, :3] * 0.35 + col * 0.65
            a += rng.normal(0, 0.6); x += math.cos(a); y += math.sin(a)

def boils(f, m, box, rng, n):
    top, bot, l, r = box; H, W = m.shape; YY, XX = np.mgrid[0:H, 0:W]
    for i in range(n):
        x, y, rr = rng.uniform(l + 2, r - 2), rng.uniform(top + 1, bot - 2), rng.uniform(1.0, 2.2) * SC[0]
        b = (((XX - x) ** 2 + (YY - y) ** 2) <= rr * rr)
        if not (b & m).any(): continue
        f[b & ~m] = (150, 60, 170, 255); paint(f, b, (170, 70, 190)); f[int(y - rr * 0.4), int(x - rr * 0.3), :3] = HOT

def crack(f, m, box, rng):
    top, bot, l, r = box; x = (l + r) / 2 + rng.uniform(-3, 3); pts = []
    y = top + 1
    while y < bot - 1:
        pts.append((x, y)); y += 1; x += rng.choice([-1, 0, 0, 1]) * (1 if rng.random() < 1 / SC[0] else 0)
    H, W = m.shape; c = np.zeros((H, W), bool)
    for (x, y) in pts:
        wd = SC[0] * (1 + 1.2 * math.sin((y - top) / (bot - top) * math.pi))
        for dx in np.arange(-wd, wd + 0.1, 0.5):
            xi = int(round(x + dx))
            if 0 <= xi < W: c[int(y), xi] = True
    c &= m; paint(f, c, VIR); core = c & ndi.binary_erosion(c); paint(f, core, HOT, 0.7)
    paint(f, ndi.binary_dilation(c) & ~c & m, (40, 16, 46), 0.9)
    yy, xx = np.nonzero(c); glow(f, xx.mean(), yy.mean(), 5 * SC[0], VIR, 0.3)

def sprouts(f, m, box, rng, n):
    top, bot, l, r = box
    for i in range(n):
        x = int(rng.uniform(l + 3, r - 3)); ys = np.nonzero(m[:, x])[0]
        if not len(ys): continue
        y = ys.min(); h = int(rng.integers(3, 7) * SC[0]); lean = rng.choice([-1, 1]) * rng.uniform(0, 0.4)
        for k in range(h):
            xi = int(round(x + lean * k)); f[y - k, xi] = (90, 60, 100, 255)
            if SC[0] > 1.5: f[y - k, xi + 1] = (70, 46, 80, 255)
        cx, cy = int(round(x + lean * h)), y - h
        R_ = max(1, int(round(1.3 * SC[0])))
        for dy in range(-R_, R_ + 1):
            for dx in range(-R_, R_ + 1):
                if dx * dx + dy * dy <= R_ * R_ + 0.5: f[cy + dy, cx + dx] = (*(VIR * 0.9), 255)
        f[cy - R_ // 2, cx - R_ // 2, :3] = HOT; glow(f, cx, cy, 1.8 * SC[0], VIR, 0.35)

def melt(f, m, box, rng):
    """the lower body sags and spreads into a puddle"""
    top, bot, l, r = box; H, W = m.shape; g = f.copy()
    for y in range(top, bot + 1):
        t = (y - top) / max(1, bot - top)
        if t < 0.35: continue
        s = 1 + (t - 0.35) * 0.9
        cx = (l + r) / 2
        for x in range(W):
            sx = cx + (x - cx) / s
            xi = int(round(sx))
            if 0 <= xi < W: g[y, x] = f[y, xi]
    YY, XX = np.mgrid[0:H, 0:W]
    pool = (((XX - (l + r) / 2) / ((r - l) * 0.62)) ** 2 + ((YY - bot - 0.5) / (1.6 * SC[0])) ** 2 <= 1)
    g[pool & (g[..., 3] < 128)] = (*(ROT * 0.9), 255); paint(g, pool, (110, 60, 120), 0.6)
    f[:] = g

def zombify(f, style, seed):
    rng = np.random.default_rng(seed); f = f.copy(); m, box, eyes = parts(f); SC[0] = f.shape[0] / 64.0; k_ = SC[0]
    top, bot, l, r = box
    if style == "rotter":          # rotting, chunks bitten out, one dead eye
        f = sicken(f, m, 0.75); n = noise(m.shape, seed, int(4 * SC[0])); paint(f, m & (n > 0.62), (52, 56, 44), 0.45)
        bites(f, m, box, rng, 4); m = f[..., 3] > 128
        if eyes: dead_eye(f, eyes[0])
        if len(eyes) > 1: glow_eye(f, eyes[1], 1.6)
        drips(f, m, box, rng, 2, (120, 70, 130), (2, 4))
    elif style == "glowvein":      # darkened, glowing virus veins, both eyes burning
        f = sicken(f, m, 0.55, np.array((70, 40, 90), float)); f[..., :3] = np.where(m[..., None], f[..., :3] * 0.72, f[..., :3])
        veins(f, m, box, rng, 9)
        for e in eyes: glow_eye(f, e, 2.4)
    elif style == "pustule":       # lumpy with boils, sick green-purple, weeping
        f = sicken(f, m, 0.65, np.array((80, 100, 70), float)); boils(f, m, box, rng, 7); m = f[..., 3] > 128
        for e in eyes: dead_eye(f, e)
        drips(f, m, box, rng, 3)
    elif style == "split":         # torn open down the middle on the glowing core
        f = sicken(f, m, 0.7); crack(f, m, box, rng)
        if eyes: glow_eye(f, eyes[0], 2.0)
        if len(eyes) > 1: dead_eye(f, eyes[1])
    elif style == "sprouted":      # fungal spore stalks pushing out of the top
        f = sicken(f, m, 0.6, np.array((90, 60, 110), float)); n = noise(m.shape, seed, int(3 * SC[0])); paint(f, m & (n > 0.7), (130, 70, 150), 0.5)
        sprouts(f, m, box, rng, 4)
        for e in eyes: dead_eye(f, e)
    elif style == "melting":       # sagging into a puddle, eyes drooping
        f = sicken(f, m, 0.7); melt(f, m, box, rng); m = f[..., 3] > 128
        for e in eyes: glow_eye(f, e, 1.8)
        drips(f, m, box, rng, 4, (150, 80, 170), (2, 5))
    outline(f)
    # a few virus motes drifting round it
    for i in range(3):
        a = rng.uniform(0, 6.28); x = (l + r) / 2 + math.cos(a) * (r - l) * 0.65; y = (top + bot) / 2 + math.sin(a) * (bot - top) * 0.7 - 2
        if 0 < x < f.shape[1] - 1 and 0 < y < f.shape[0] - 1 and f[int(y), int(x), 3] < 128:
            f[int(y), int(x)] = (*HOT, 255); glow(f, x, y, 1.4 * SC[0], VIR, 0.4)
    return f

STYLES = ["rotter", "glowvein", "pustule", "split", "sprouted", "melting"]
NAMES = {"rotter": "Rotter", "glowvein": "Glow-Vein", "pustule": "Pustule", "split": "Split", "sprouted": "Sprouted", "melting": "Melting"}

def main(game, out, bases=("plubi", "lulin", "plub", "zima", "bel", "nimb2", "plubar", "zimar"), S=3):
    from PIL import ImageDraw, ImageFont
    rows = []
    for j, b in enumerate(bases):
        f0 = frame(game, b); rows.append([f0] + [zombify(f0, st, 1000 + j * 31 + k) for k, st in enumerate(STYLES)])
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    except Exception: font = None
    # a giant shows at the same pixel size as the rest (so it looks giant): each tile crops to its body
    def crop(f):
        a = f[..., 3] > 8; ys, xs = np.nonzero(a); return f[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]
    rows = [[crop(f) for f in r] for r in rows]
    sc = lambda f: S if f.shape[0] < 100 else 1                         # giants are drawn at 4x the detail already
    cw = max(max(f.shape[1] * sc(f) for f in r) for r in rows) + 14
    rh = [max(f.shape[0] * sc(f) for f in r) + 14 for r in rows]; lh = 24
    img = Image.new("RGBA", (cw * 7 + 10, lh + sum(rh) + 6), (26, 22, 34, 255)); d = ImageDraw.Draw(img)
    for k, t in enumerate(["Before"] + [NAMES[s] for s in STYLES]):
        d.text((10 + k * cw + 6, 4), t, fill=(255, 220, 255) if k else (200, 200, 210), font=font)
    y0 = lh
    for j, row in enumerate(rows):
        for k, f in enumerate(row):
            z = sc(f); im = Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)); im = im.resize((im.size[0] * z, im.size[1] * z), Image.NEAREST)
            img.alpha_composite(im, (10 + k * cw + (cw - 14 - im.size[0]) // 2, y0 + rh[j] - 14 - im.size[1]))
        d.line((10 + cw - 4, y0, 10 + cw - 4, y0 + rh[j] - 8), fill=(90, 60, 110), width=2)
        y0 += rh[j]
    img.save(out)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
