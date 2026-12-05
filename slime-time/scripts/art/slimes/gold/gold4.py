"""Gold Treasure slime, round 4 (Dec 3, Isaac: "not round enough. I want it to be a slime that is gold, not gold that
is a slime... use a Poring from Ragnarok Online as... your archetype, and then mold that into a golden shiny one... a
little bloop bloop thing above its head, and then make a bigger one, and... one with a smile and it has like gold or
diamond teeth, like a grill").
Our own slime in that spirit (round, squishy, a jelly gumdrop), not a copy of it: big glossy eyes of our own, and the
gold is a gel: soft and round, lit from inside at its base, with a jelly's big wet shine on top, plus a touch of the
polished-metal glint and sky Isaac liked.
   python3 gold4.py out.png"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

N = 84
GOLD = [(70, 32, 6), (122, 64, 10), (176, 104, 18), (220, 146, 28), (244, 186, 46), (255, 216, 92), (255, 240, 170), (255, 255, 238)]
ROSE = [(92, 34, 26), (146, 66, 48), (196, 104, 78), (226, 142, 112), (244, 178, 150), (252, 210, 188), (255, 234, 222), (255, 252, 248)]
OUT = (60, 26, 4)
SKY = (150, 200, 255)
Y, X = np.mgrid[0:N, 0:N]

def blank(): return np.zeros((N, N, 4), np.uint8)
def put(img, x, y, c, a=255):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < N and 0 <= y < N: img[y, x, :3] = c; img[y, x, 3] = a
def ell(cx, cy, a, b): return ((X - cx) / a) ** 2 + ((Y - cy) / b) ** 2 <= 1

def body(cx, base, w, h):
    """a round gumdrop: full and round, its bottom squashed flat where it sits, sides bulging a touch"""
    cy = base - h * 0.5; hh = h * 0.53
    up = np.clip((cy - Y) / hh, 0, 1); dn = np.clip((Y - cy) / hh, 0, 1)
    # a soft gumdrop point on top; below the middle it sags out a little wider, as a slime does, then curves in to sit
    m = ((X - cx) / (w * (1 - 0.12 * up ** 3 + 0.1 * np.sin(dn * math.pi * 0.8)))) ** 2 + ((Y - cy) / hh) ** 2 <= 1
    m &= Y <= base
    return m

def gel(img, m, ramp=GOLD, sky=True, shine=True):
    """shade m as gold jelly: soft round light, the bottom glowing from within, a big wet shine top-left"""
    d = ndi.distance_transform_edt(m); hgt = np.sqrt(d / max(d.max(), 1)) * d.max()
    hgt = ndi.gaussian_filter(hgt, 2.2) * m          # smooth: no creases, it should shade like soft gel
    gy, gx = np.gradient(hgt); n = np.dstack([-gx, -gy, np.ones_like(hgt)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-0.5, -0.75, 0.6]); L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(2), 0, 1)
    R = 2 * n[..., 2:3] * n - np.array([0, 0, 1.0]); ry = R[..., 1]
    env = np.clip(0.55 - ry * 0.6, 0.3, 1.0)                 # a soft sky-to-ground sweep: shiny, but no hard metal band
    t = 0.66 * dif + 0.22 * env + 0.12
    ys = np.where(m.any(1))[0]; y0, y1 = ys.min(), ys.max()
    glow = np.clip((Y - (y0 + (y1 - y0) * 0.6)) / ((y1 - y0) * 0.4), 0, 1) * np.clip(1 - d / 5.0, 0, 1)   # light through its base
    t = t + glow * 0.35
    k = np.clip((t * (len(ramp) - 1)).astype(int), 0, len(ramp) - 2)
    for i in range(len(ramp)):
        s = m & (k == i); img[s, :3] = ramp[i]; img[s, 3] = 255
    xs = np.where(m.any(0))[0]; x0, x1 = xs.min(), xs.max(); W = x1 - x0; H = y1 - y0
    if shine:
        # Dec 3 (Isaac: "make the shine more realistic... it just looks like a sliver of silver"): a gloss that wraps
        # the curve: a soft crescent of light following the round top-left, brightest at its middle and fading out
        # to its tips through warm gold (no hard edge), a small hot glint inside it, and warm light bouncing up
        # along the lower right edge.
        cx0, cy0 = x0 + W * 0.5, y0 + H * 0.52
        u = (X - cx0) / (W * 0.5); v = (Y - cy0) / (H * 0.52); r = np.sqrt(u * u + v * v); ang = np.arctan2(v, u)
        mid = -2.3                                   # the crescent's middle, up and to the left
        da = np.abs((ang - mid + np.pi) % (2 * np.pi) - np.pi)
        band = (r > 0.56) & (r < 0.86) & (da < 0.95) & m & (d > 1.2)
        s = np.clip(1 - da / 0.95, 0, 1) * np.clip(1 - np.abs(r - 0.71) / 0.15, 0, 1)
        img[band & (s > 0.05), :3] = ramp[5]
        img[band & (s > 0.32), :3] = ramp[6]
        img[band & (s > 0.62), :3] = ramp[7]
        gx, gy = cx0 + math.cos(mid) * W * 0.5 * 0.7, cy0 + math.sin(mid) * H * 0.52 * 0.7      # the hot glint
        gr = max(1.0, W * 0.05)
        g = ell(gx, gy, gr, gr) & m; img[g, :3] = (255, 255, 255)
        bounce = m & (r > 0.8) & (r < 0.95) & (np.abs((ang - 0.7 + np.pi) % (2 * np.pi) - np.pi) < 0.6) & (d > 1)
        img[bounce, :3] = ramp[5]
    if sky and False: pass
    rim = m & (d <= 1.5) & (Y > y0 + H * 0.55); img[rim, :3] = ramp[5]
    return k

def outline(img, c=OUT):
    a = img[..., 3] > 0; o = ndi.binary_dilation(a) & ~a; img[o, :3] = c; img[o, 3] = 255
def shadow(img, cx, cy, a, b):
    s = ell(cx, cy, a, b) & (img[..., 3] == 0); img[s, :3] = (0, 0, 0); img[s, 3] = 80

def eyes(img, cx, cy, sep, h, w, look=0):
    """big glossy eyes: deep brown-black ovals, two catch-lights"""
    for s in (-1, 1):
        ex = int(round(cx + s * sep / 2.0))
        e = ell(ex, cy, w / 2.0, h / 2.0)
        img[e, :3] = (26, 12, 4); img[e, 3] = 255
        img[e & (Y > cy + h * 0.2), :3] = (60, 30, 10)
        put(img, ex - w // 4 + look, cy - h // 4, (255, 255, 255)); put(img, ex - w // 4 + 1 + look, cy - h // 4, (255, 255, 255))
        put(img, ex - w // 4 + look, cy - h // 4 + 1, (255, 255, 255)); put(img, ex + w // 4, cy + h // 4, (255, 240, 200))
def blush(img, cx, cy, sep):
    for s in (-1, 1):
        b = ell(cx + s * sep, cy, 2.6, 1.3) & (img[..., 3] > 0); img[b, :3] = (255, 150, 110)

def bloop(img, cx, cy, r, ramp=GOLD, tilt=0):
    """the little drop of gel bobbing above its head"""
    m = ell(cx, cy, r, r) | ((np.abs(X - cx) <= (cy - Y) * -0.6 + r * 0.9) & (Y < cy) & (Y >= cy - r * 1.6))
    sub = blank(); gel(sub, m, ramp, sky=False, shine=False); img[m] = sub[m]
    put(img, cx - r * 0.35, cy - r * 0.3, ramp[7]); put(img, cx - r * 0.35, cy - r * 0.3 + 1, ramp[6])
    return m
def bloop_marks(img, cx, cy, r):
    for s in (-1, 1):
        for k in range(2): put(img, cx + s * (r + 3 + k), cy + r * 0.3 - k, (255, 236, 150))

def grill(img, cx, cy, w, kind="diamond", ramp=GOLD):
    """a wide grin with a grill: diamond (white with ice-blue facets) or gold teeth on a dark mouth"""
    mouth = (((X - cx) / w) ** 2 + ((Y - cy) / (w * 0.45)) ** 2 <= 1) & (Y >= cy)
    img[mouth, :3] = (50, 14, 10); img[mouth, 3] = 255
    tongue = ell(cx, cy + w * 0.42, w * 0.45, w * 0.18) & mouth; img[tongue, :3] = (200, 70, 80)
    top = mouth & (Y <= cy + max(2, w * 0.22))
    n = max(4, int(w * 2 / 3))
    for i in range(n):
        x0 = cx - w + 1 + i * (2 * w - 1) / n; x1 = x0 + (2 * w - 1) / n - 1
        th = top & (X >= x0) & (X <= x1)
        if kind == "diamond" or (kind == "mixed" and i in (1, n - 2)):
            img[th, :3] = (240, 250, 255); img[th & (X > (x0 + x1) / 2), :3] = (170, 220, 255); put(img, x0 + 0.4, cy + 1, (255, 255, 255))
        else:
            img[th, :3] = ramp[5]; img[th & (X > (x0 + x1) / 2), :3] = ramp[3]; put(img, x0 + 0.4, cy + 1, ramp[7])
    ln = mouth & ~ndi.binary_erosion(mouth); img[ln, :3] = (30, 8, 4)
    if kind in ("diamond", "mixed"):
        for (sx, sy) in ((cx + w + 3, cy - 3),):
            for d in (-1, 0, 1): put(img, sx + d, sy, (255, 255, 255)); put(img, sx, sy + d, (255, 255, 255))

def sparkle(img, x, y, r=2):
    for d in range(-r, r + 1): put(img, x + d, y, (255, 255, 236)); put(img, x, y + d, (255, 255, 236))

R = []
def concept(name, says):
    def d(fn): R.append((name, says, fn)); return fn
    return d

@concept("Goldie", "round gold jelly, a drop of itself bobbing over its head")
def goldie():
    img = blank(); shadow(img, 42, 74, 20, 3)
    m = body(42, 73, 17, 34); gel(img, m)
    bloop(img, 42, 30, 4); bloop_marks(img, 42, 30, 4)
    outline(img); eyes(img, 42, 58, 13, 8, 5); blush(img, 42, 64, 11)
    return img

@concept("Goldie, plain", "the same round gel with no drop: just a happy gold blob")
def goldie2():
    img = blank(); shadow(img, 42, 74, 21, 3)
    m = body(42, 73, 18, 35); gel(img, m)
    outline(img); eyes(img, 42, 57, 13, 9, 5); blush(img, 42, 64, 11)
    return img

@concept("Big Goldie", "bigger and heavier, squashing wide, two drops bobbing over it")
def big():
    img = blank(); shadow(img, 42, 80, 33, 4)
    m = body(42, 79, 27, 52); gel(img, m)
    bloop(img, 34, 22, 4.5); bloop(img, 51, 17, 3.5); bloop_marks(img, 34, 22, 4.5)
    outline(img); eyes(img, 42, 56, 17, 12, 7); blush(img, 42, 66, 15)
    return img

@concept("Diamond Grill", "a big gold grin full of diamond teeth")
def dgrill():
    img = blank(); shadow(img, 42, 80, 31, 4)
    m = body(42, 79, 25, 48); gel(img, m)
    bloop(img, 42, 22, 4.5)
    outline(img); eyes(img, 42, 52, 16, 11, 6); grill(img, 42, 64, 10, "diamond")
    return img

@concept("Gold Grill", "a rose-gold slime grinning with solid gold teeth")
def ggrill():
    img = blank(); shadow(img, 42, 80, 31, 4)
    m = body(42, 79, 25, 48); gel(img, m, ROSE)
    bloop(img, 42, 22, 4.5, ROSE)
    outline(img); eyes(img, 42, 52, 16, 11, 6); grill(img, 42, 64, 10, "gold")
    return img

@concept("Mixed Grill", "gold teeth with two diamonds set in, and a wink of a glint")
def mgrill():
    img = blank(); shadow(img, 42, 80, 31, 4)
    m = body(42, 79, 25, 48); gel(img, m)
    outline(img); eyes(img, 42, 52, 16, 11, 6); grill(img, 42, 64, 10, "mixed")
    bloop(img, 55, 24, 3.5); bloop(img, 30, 28, 3); outline(img)
    return img

@concept("Big Diamond Grill", "the biggest one: huge, three drops, a grill full of diamonds")
def biggest():
    img = blank(); shadow(img, 42, 82, 36, 4)
    m = body(42, 81, 31, 62); gel(img, m)
    for x, y, r in ((28, 15, 3.5), (42, 9, 4.5), (56, 15, 3.5)): bloop(img, x, y, r)
    outline(img); eyes(img, 42, 48, 19, 13, 8); grill(img, 42, 62, 13, "diamond")
    return img

@concept("Sleepy Goldie", "eyes half shut, content, its drop drifting lazily")
def sleepy():
    img = blank(); shadow(img, 42, 74, 21, 3)
    m = body(42, 73, 18, 35); gel(img, m)
    bloop(img, 47, 32, 3.5)
    outline(img)
    for s in (-1, 1):
        ex = 42 + s * 7
        for dx in range(-3, 4): put(img, ex + dx, 58 + (1 if abs(dx) == 3 else 0), (26, 12, 4)); put(img, ex + dx, 59 + (1 if abs(dx) == 3 else 0), (26, 12, 4))
    blush(img, 42, 63, 11)
    return img

if __name__ == "__main__":
    out = sys.argv[1]; Z = 6; CW = N * Z + 40
    f1 = ImageFont.load_default(size=30); f2 = ImageFont.load_default(size=17)
    cols = 4; rows = (len(R) + cols - 1) // cols
    can = Image.new("RGB", (cols * CW + 20, rows * (N * Z + 100) + 20), (28, 32, 44)); dr = ImageDraw.Draw(can)
    for i, (name, says, fn) in enumerate(R):
        x = 10 + (i % cols) * CW; y = 10 + (i // cols) * (N * Z + 100)
        dr.rounded_rectangle((x + 4, y, x + CW - 4, y + N * Z + 90), 14, fill=(46, 82, 56))
        im = Image.fromarray(fn(), "RGBA").resize((N * Z, N * Z), Image.NEAREST); can.paste(im, (x + 20, y + 2), im)
        dr.text((x + 22, y + N * Z + 4), "%d. %s" % (i + 1, name), fill=(255, 226, 120), font=f1)
        dr.text((x + 22, y + N * Z + 44), says, fill=(230, 240, 230), font=f2)
    can.save(out)
