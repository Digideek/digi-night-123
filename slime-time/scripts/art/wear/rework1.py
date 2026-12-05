"""Cosmetics, the five Isaac picked, redrawn finer: twice the slime's pixels, full shading (light from the upper left)."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
PAD = 64; S = 2                                   # fine pixels per sprite pixel
SL = np.array(Image.open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'plub0.png')).convert('RGBA').resize((128, 128), Image.NEAREST))
W, H = 128, 128 + PAD
Y, X = np.mgrid[0:H, 0:W]
CX = 63.5; TOP = 42 + PAD; EYE_T = 64 + PAD; EYE_B = 75 + PAD; EL = (42, 51); ER = (74, 83)
OUT = (34, 20, 36)

def ell(cx, cy, a, b): return ((X - cx) / a) ** 2 + ((Y - cy) / b) ** 2 <= 1
def shade(img, m, ramp, light=(-0.55, -0.7, 0.55), soft=1.6, gloss=True, flat=0.0):
    """fill m with ramp (dark..light), lit like a rounded solid"""
    if not m.any(): return
    d = ndi.distance_transform_edt(m); hgt = np.sqrt(d / max(d.max(), 1)) * d.max()
    hgt = ndi.gaussian_filter(hgt, soft) * m
    gy, gx = np.gradient(hgt); n = np.dstack([-gx, -gy, np.ones_like(hgt) * (1 + flat * 4)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array(light); L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(2), 0, 1); t = 0.15 + 0.85 * dif
    if gloss:
        R = 2 * n[..., 2:3] * n - np.array([0, 0, 1.0]); spec = np.clip((R * L).sum(2), 0, 1) ** 18; t = t + spec * 0.6
    k = np.clip((t * (len(ramp) - 1) + 0.5).astype(int), 0, len(ramp) - 1)
    for i in range(len(ramp)):
        s = m & (k == i); img[s, :3] = ramp[i][:3]; img[s, 3] = 255
def outline(img, col=OUT):
    a = img[..., 3] > 0; o = ndi.binary_dilation(a) & ~a; img[o, :3] = col; img[o, 3] = 255
def contact_shadow(base, m, dy=2):
    """a soft shadow of the item where it meets the slime"""
    sh = np.roll(m, dy, axis=0) & (base[..., 3] > 0) & ~m
    base[sh, :3] = (base[sh, :3] * 0.62).astype(np.uint8)
def put(img, pts, col):
    for x, y in pts:
        if 0 <= x < W and 0 <= y < H: img[int(y), int(x), :3] = col[:3]; img[int(y), int(x), 3] = 255
def slime():
    b = np.zeros((H, W, 4), np.uint8); b[PAD:PAD + 128] = SL; return b
def over(base, top):
    a = top[..., 3:4] / 255.0; base[..., :3] = (top[..., :3] * a + base[..., :3] * (1 - a)).astype(np.uint8); base[..., 3] = np.maximum(base[..., 3], top[..., 3]); return base

BROWN = [(70, 38, 18), (100, 58, 28), (132, 80, 40), (164, 104, 54), (192, 132, 74), (218, 164, 104), (240, 200, 146)]
LEATHER = [(40, 22, 14), (64, 38, 22), (88, 54, 32)]
def cowboy():
    base = slime(); it = np.zeros((H, W, 4), np.uint8)
    # the brim: a wide flat oval seen a little from above, curling up at both sides
    brim = ell(CX, TOP + 4, 44, 9)
    curl = np.clip((np.abs(X - CX) - 26) / 18.0, 0, 1) ** 2 * 9
    brim = ((X - CX) / 44.0) ** 2 + ((Y - (TOP + 4) + curl) / 9.0) ** 2 <= 1
    shade(it, brim, BROWN, soft=2.5, flat=0.6, gloss=False)
    under = brim & (Y > TOP + 4 + 3 - curl * 0.3); it[under, :3] = (it[under, :3] * 0.72).astype(np.uint8)     # the underside of the brim, in shade
    # the crown: rounded sides that lean in a little, a top that dips into a crease down the middle
    cw = 17 + 5 * np.clip((Y - (TOP - 26)) / 26.0, 0, 1)
    topY = TOP - 26 + 5 * ((X - CX) / 21.0) ** 2 + 4 * np.exp(-((X - CX) / 3.5) ** 2)
    crown = (np.abs(X - CX) <= cw) & (Y >= topY) & (Y <= TOP + 2)
    shade(it, crown, BROWN, soft=2.4)
    for s in (-1, 1):
        ridge = crown & (np.abs(X - CX - s * 5) <= 0.8) & (Y < TOP - 12) & (Y > topY + 2); it[ridge, :3] = BROWN[5] if s < 0 else BROWN[2]
    crease = crown & (np.abs(X - CX) <= 1.2) & (Y < TOP - 13); it[crease, :3] = BROWN[1]
    # the band, with stitching and a silver concho
    band = crown & (Y >= TOP - 7) & (Y <= TOP - 1)
    shade(it, band, LEATHER + [(120, 76, 46)], soft=1, flat=1)
    for x in range(int(CX - 22), int(CX + 23), 3): put(it, [(x, TOP - 4)], (176, 128, 84))
    cm = ell(CX + 10, TOP - 4, 3.2, 3.2); shade(it, cm, [(90, 96, 110), (150, 158, 172), (210, 216, 228), (250, 252, 255)], soft=0.6)
    outline(it); m = it[..., 3] > 0; contact_shadow(base, m, 3); return over(base, it)

def shades():
    base = slime(); it = np.zeros((H, W, 4), np.uint8)
    FR = [(14, 14, 20), (30, 30, 40), (54, 54, 70), (90, 92, 112)]
    lenses = []
    for (a, b) in (EL, ER):
        cx = (a + b) / 2.0; cy = (EYE_T + EYE_B) / 2.0 + 1
        frame = ((np.abs(X - cx) <= 10) & (np.abs(Y - cy) <= 7)) & ~((np.abs(X - cx) > 7) & (Y - cy > 3.5) & (np.abs(X - cx) + (Y - cy) > 11))
        lens = frame & ((np.abs(X - cx) <= 7.5) & (Y - cy >= -5) & (Y - cy <= 5)) & ~((np.abs(X - cx) > 5.5) & (Y - cy > 2.5) & (np.abs(X - cx) + (Y - cy) > 9))
        shade(it, frame & ~lens, FR, soft=0.6)
        # the lens: a dark mirror with the sky in it, bluer at the top, and a streak of light across
        g = np.clip((Y - (cy - 5)) / 10.0, 0, 1)
        for c in range(3):
            top_c = (70, 60, 140)[c]; bot_c = (20, 18, 34)[c]
            it[lens, c] = (top_c * (1 - g[lens]) + bot_c * g[lens]).astype(np.uint8)
        it[lens, 3] = 255
        streak = lens & (np.abs((X - cx) + (Y - cy) * 0.9 + 1) < 1.1); it[streak, :3] = (230, 236, 255)
        streak2 = lens & (np.abs((X - cx) + (Y - cy) * 0.9 - 3) < 0.6); it[streak2, :3] = (150, 150, 210)
        lenses.append(cx)
    br = (np.abs(Y - (EYE_T + 2)) <= 1) & (X > lenses[0] + 8) & (X < lenses[1] - 8); shade(it, br, FR, soft=0.4)
    for s, x0 in ((-1, lenses[0] - 9), (1, lenses[1] + 9)):
        arm = (np.abs(Y - (EYE_T + 2) + 0.0) <= 0.9) & ((X - x0) * s >= 0) & ((X - x0) * s <= 10) & (base[..., 3] > 0); it[arm, :3] = FR[1]; it[arm, 3] = 255
    outline(it); m = it[..., 3] > 0; contact_shadow(base, m, 2); return over(base, it)

def headphones():
    base = slime(); it = np.zeros((H, W, 4), np.uint8)
    BAND = [(30, 30, 40), (48, 48, 62), (70, 70, 88), (100, 100, 124), (140, 140, 170)]
    SHELL = [(120, 20, 50), (170, 34, 70), (214, 58, 96), (240, 100, 136), (255, 160, 188), (255, 230, 240)]
    CUSH = [(26, 26, 32), (44, 44, 54), (64, 64, 78)]
    cy0 = TOP + 34
    band = (((X - CX) / 52.0) ** 2 + ((Y - cy0) / 44.0) ** 2 <= 1) & (((X - CX) / 46.0) ** 2 + ((Y - cy0) / 38.0) ** 2 > 1) & (Y < cy0 - 8)
    shade(it, band, BAND, soft=1.2)
    pad = band & (Y < cy0 - 32) & (np.abs(X - CX) < 20); shade(it, pad, [(60, 40, 50), (90, 60, 74), (124, 88, 104), (160, 120, 140)], soft=1)
    for x in range(int(CX - 18), int(CX + 19), 3): put(it, [(x, cy0 - 40 + abs(x - CX) * 0.05)], (190, 150, 170))
    for s in (-1, 1):
        cx = CX + s * 50; cush = ell(cx - s * 4, cy0 - 2, 6, 15); shade(it, cush, CUSH, soft=1)
        shell = ell(cx + s * 1, cy0 - 2, 9, 16); shade(it, shell & ~cush, SHELL, soft=1.8)
        dot = ell(cx + s * 2, cy0 - 2, 3, 3); shade(it, dot, [(200, 200, 210), (240, 240, 250), (255, 255, 255)], soft=0.4)
        yoke = (np.abs(X - (cx - s * 2)) <= 1.5) & (Y > cy0 - 24) & (Y < cy0 - 16); it[yoke, :3] = BAND[3]; it[yoke, 3] = 255
    outline(it); m = it[..., 3] > 0; contact_shadow(base, m, 2); return over(base, it)

GOLD = [(120, 70, 6), (176, 110, 16), (222, 156, 30), (246, 196, 60), (255, 226, 120), (255, 246, 196), (255, 255, 240)]
def halo():
    base = slime(); it = np.zeros((H, W, 4), np.uint8); cy = TOP - 12
    ring = (((X - CX) / 26.0) ** 2 + ((Y - cy) / 7.5) ** 2 <= 1) & (((X - CX) / 19.0) ** 2 + ((Y - cy) / 3.8) ** 2 > 1)
    shade(it, ring, GOLD, soft=1.0, light=(-0.4, -0.85, 0.5))
    back = ring & (Y < cy) ; it[back, :3] = (it[back, :3] * 0.8).astype(np.uint8)
    outline(it, (120, 66, 10))
    # its glow: soft light round it, and on the top of the head below it
    glow = np.zeros((H, W, 4), np.uint8); r = np.sqrt(((X - CX) / 34.0) ** 2 + ((Y - cy) / 13.0) ** 2)
    a = np.clip(1 - np.abs(r - 0.8) / 0.45, 0, 1) * 110; glow[..., :3] = (255, 236, 150); glow[..., 3] = a.astype(np.uint8)
    base = over(base, glow)
    lit = (base[..., 3] > 0) & (Y < TOP + 12) & (np.abs(X - CX) < 22); base[lit, :3] = np.minimum(255, base[lit, :3].astype(int) + 26).astype(np.uint8)
    base = over(base, it)
    for (sx, sy, rr) in ((CX - 34, cy - 4, 3), (CX + 33, cy + 3, 2), (CX + 12, cy - 13, 2)):
        for d in range(-rr, rr + 1): put(base, [(sx + d, sy), (sx, sy + d)], (255, 250, 210))
        put(base, [(sx, sy)], (255, 255, 255))
    return base

CLOTH = [(150, 156, 172), (190, 196, 210), (220, 224, 234), (240, 242, 248), (252, 252, 255)]
def chef():
    base = slime(); it = np.zeros((H, W, 4), np.uint8)
    puffs = ell(CX - 15, TOP - 22, 13, 12) | ell(CX + 15, TOP - 22, 13, 12) | ell(CX, TOP - 30, 15, 14) | ell(CX - 6, TOP - 18, 12, 10) | ell(CX + 7, TOP - 18, 12, 10)
    shade(it, puffs, CLOTH, soft=2.4, gloss=False)
    band = (np.abs(X - CX) <= 19) & (Y >= TOP - 12) & (Y <= TOP + 3)
    shade(it, band, CLOTH, soft=1.2, flat=0.8, gloss=False)
    for x in range(int(CX - 17), int(CX + 18), 6):
        pl = band & (np.abs(X - x) <= 0.6) & (Y > TOP - 10); it[pl, :3] = CLOTH[1]
    rim = band & (Y >= TOP); it[rim, :3] = (it[rim, :3] * 0.9).astype(np.uint8)
    outline(it, (70, 74, 96)); m = it[..., 3] > 0; contact_shadow(base, m, 3); return over(base, it)

ITEMS = [("Cowboy Hat", "creased crown, curled brim, stitched band", cowboy),
         ("Cool Shades", "glossy frames, mirrored lenses with a glint", shades),
         ("Headphones", "padded band, glossy cups, soft cushions", headphones),
         ("Halo", "a polished gold ring that glows, lighting its head", halo),
         ("Chef Hat", "a puffy pleated toque", chef)]
if __name__ == "__main__":
    import sys
    Z = 3; cw = W * Z + 30; ch = H * Z + 80; cols = 3
    f1 = ImageFont.load_default(size=28); f2 = ImageFont.load_default(size=16); f0 = ImageFont.load_default(size=34)
    can = Image.new('RGB', (cols * cw + 20, 74 + 2 * ch), (28, 32, 44)); dr = ImageDraw.Draw(can)
    dr.text((20, 18), "Your five, redrawn: twice the pixels, full shading", fill=(255, 255, 255), font=f0)
    for i, (nm, says, fn) in enumerate(ITEMS):
        x = 10 + (i % cols) * cw; y = 74 + (i // cols) * ch
        dr.rounded_rectangle((x + 4, y, x + cw - 4, y + ch - 8), 12, fill=(46, 82, 56))
        im = Image.fromarray(fn(), 'RGBA').resize((W * Z, H * Z), Image.NEAREST); can.paste(im, (x + 15, y - 10), im)
        dr.text((x + 16, y + H * Z - 12), nm, fill=(255, 226, 120), font=f1); dr.text((x + 16, y + H * Z + 24), says, fill=(230, 240, 230), font=f2)
    # the last cell: the five side by side, at the size they'd be in the game (2x)
    x = 10 + 2 * cw; y = 74 + ch
    dr.rounded_rectangle((x + 4, y, x + cw - 4, y + ch - 8), 12, fill=(46, 82, 56))
    dr.text((x + 16, y + 10), "In the game, about this size:", fill=(255, 226, 120), font=f2)
    for i, (nm, says, fn) in enumerate(ITEMS):
        im = Image.fromarray(fn(), 'RGBA').resize((W, H), Image.NEAREST); can.paste(im, (x + 10 + (i % 3) * 120, y + 40 + (i // 3) * 190), im)
    can.save(sys.argv[1])
