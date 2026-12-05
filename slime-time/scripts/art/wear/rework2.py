"""Cosmetics, Isaac's second seven, redrawn: a wider canvas (so wings can spread), feathers and bones, shading."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
import rework1 as R
SIDE = 28; PADT = 64
W = 128 + 2 * SIDE; H = 128 + PADT
Y, X = np.mgrid[0:H, 0:W]
CX = 63.5 + SIDE; TOP = 42 + PADT; EYE_T = 64 + PADT; EYE_B = 75 + PADT; EL = (42 + SIDE, 51 + SIDE); ER = (74 + SIDE, 83 + SIDE)
MID = TOP + 40; BOT = TOP + 82
SL = R.SL
def slime():
    b = np.zeros((H, W, 4), np.uint8); b[PADT:PADT + 128, SIDE:SIDE + 128] = SL; return b
def blank(): return np.zeros((H, W, 4), np.uint8)
def ell(cx, cy, a, b): return ((X - cx) / a) ** 2 + ((Y - cy) / b) ** 2 <= 1
def rell(cx, cy, a, b, ang):
    c, s = math.cos(ang), math.sin(ang); dx = X - cx; dy = Y - cy
    return ((dx * c + dy * s) / a) ** 2 + ((-dx * s + dy * c) / b) ** 2 <= 1
def poly(pts):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=1); return np.array(im) > 0
def line(pts, w=1):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).line([(float(x), float(y)) for x, y in pts], fill=1, width=w); return np.array(im) > 0
shade = R.shade; outline = R.outline; over = R.over
def contact_shadow(base, m, dy=2):
    sh = np.roll(m, dy, axis=0) & (base[..., 3] > 0) & ~m; base[sh, :3] = (base[sh, :3] * 0.62).astype(np.uint8)
def put(img, pts, col):
    for x, y in pts:
        if 0 <= x < W and 0 <= y < H: img[int(y), int(x), :3] = col[:3]; img[int(y), int(x), 3] = 255
def finish(back=None, front=None, base=None, shadow=True):
    base = slime() if base is None else base
    if back is not None: outline(back); base = over(back, base)
    if front is not None:
        outline(front)
        if shadow: contact_shadow(base, front[..., 3] > 0, 2)
        base = over(base, front)
    return base

FEATH = [(150, 160, 190), (186, 196, 222), (214, 222, 240), (236, 240, 250), (250, 252, 255), (255, 255, 255)]
def angel():
    b = blank()
    for s in (-1, 1):
        # the wing's arm: from its back near the top, up and out to the wrist, then the tip
        sh = (CX + s * 22, TOP + 16); wr = (CX + s * 52, TOP - 14); tp = (CX + s * 70, TOP - 6)
        # long flight feathers hang from the arm, longest out at the tip
        for i in range(8):
            k = i / 7.0
            ax = sh[0] + (wr[0] - sh[0]) * min(1, k * 1.3) + (tp[0] - wr[0]) * max(0, k * 1.3 - 1) / 0.3
            ay = sh[1] + (wr[1] - sh[1]) * min(1, k * 1.3) + (tp[1] - wr[1]) * max(0, k * 1.3 - 1) / 0.3
            L = 14 + 20 * k; ang = math.radians(90 + s * (-10 - 40 * k))
            fx, fy = ax + math.cos(ang) * L * 0.5, ay + math.sin(ang) * L * 0.5
            shade(b, rell(fx, fy, L * 0.55, 4.2, ang), FEATH, soft=1.0, gloss=False)
        for i in range(7):                                   # covert feathers over the arm, in two rows
            k = i / 6.0; ax = sh[0] + (wr[0] - sh[0]) * k; ay = sh[1] + (wr[1] - sh[1]) * k
            shade(b, rell(ax + s * 2, ay + 6, 7, 4.5, math.radians(90 + s * -30)), FEATH, soft=1.0, gloss=False)
        for i in range(5):
            k = i / 4.0; ax = sh[0] + (wr[0] - sh[0]) * k; ay = sh[1] + (wr[1] - sh[1]) * k
            shade(b, ell(ax, ay, 6.5, 5), FEATH, soft=1.2, gloss=False)
    # a soft glow round them
    g = np.zeros((H, W, 4), np.uint8); m = ndi.binary_dilation(b[..., 3] > 0, iterations=4) & ~(b[..., 3] > 0)
    g[m, :3] = (255, 250, 220); g[m, 3] = 60
    out = finish(back=b); return over(g, out) if False else over(out, g * 0) if False else _glow(out, m)
def _glow(img, m):
    a = img.copy(); bgm = m & (a[..., 3] == 0); a[bgm, :3] = (255, 248, 210); a[bgm, 3] = 70; return a

MEM = [(46, 22, 66), (70, 36, 98), (98, 54, 132), (128, 78, 164), (160, 110, 196)]
BONE = [(24, 12, 34), (44, 24, 60), (66, 40, 88)]
def bat():
    b = blank(); bones = blank()
    for s in (-1, 1):
        sh = (CX + s * 22, TOP + 16); wr = (CX + s * 44, TOP - 18)
        tips = [(CX + s * 74, TOP - 10), (CX + s * 76, TOP + 12), (CX + s * 62, TOP + 26), (CX + s * 40, TOP + 26)]
        # the skin between the fingers, scalloped in between the tips
        pts = [sh, wr, tips[0]]
        for a_, b_ in zip(tips, tips[1:]):
            mx, my = (a_[0] + b_[0]) / 2.0, (a_[1] + b_[1]) / 2.0
            inx, iny = wr[0] + (mx - wr[0]) * 0.72, wr[1] + (my - wr[1]) * 0.72
            pts += [(inx, iny), b_]
        pts += [(CX + s * 24, TOP + 22)]
        mem = poly(pts) & (X >= 0) & (X < W)
        shade(b, mem, MEM, soft=1.6, gloss=False)
        for tp_ in tips:                                          # lighter skin along each finger
            near = mem & line([wr, tp_], 5); b[near, :3] = np.minimum(255, b[near, :3].astype(int) + 18).astype(np.uint8)
        arm = line([sh, wr], 3)
        for tp_ in tips: arm |= line([wr, tp_], 2)
        shade(bones, arm, BONE, soft=0.4, gloss=False)
        claw = poly([(wr[0] - 2, wr[1] - 1), (wr[0] + s * 1, wr[1] - 8), (wr[0] + 2, wr[1])]); shade(bones, claw, [(200, 190, 210), (240, 236, 244)], soft=0.2)
    outline(b); base = over(b, slime()); base = over(bones, base) if False else base
    bb = bones.copy(); out = over(blank(), bb)
    return over(bones_under(base, bones), blank())
def bones_under(base, bones):
    m = bones[..., 3] > 0; cover = base.copy(); sl = slime()[..., 3] > 0
    cover[m & ~sl] = bones[m & ~sl]; return cover

def gentleman():
    f = blank(); base = slime()
    HAIR = [(30, 16, 10), (54, 30, 16), (82, 48, 26), (112, 70, 40), (146, 98, 60)]
    my = EYE_B + 11
    for s in (-1, 1):
        pts = [(CX, my - 1)]
        for k in range(1, 21):
            u = k / 20.0; x = CX + s * (26 * u); y = my + 4 * math.sin(u * math.pi) - (u > 0.75) * (u - 0.75) * 22
            pts.append((x, y))
        top = [(x, y - 3.5 * math.sin(min(1, (abs(x - CX) / 26.0)) * math.pi * 0.9 + 0.2)) for x, y in pts]
        body = poly(pts + top[::-1])
        curl = ell(CX + s * 25, my - 6, 3.4, 3.4) & ~ell(CX + s * 25, my - 6, 1.6, 1.6)
        shade(f, body | curl, HAIR, soft=0.8)
        for k in range(5):                                           # hair strands
            hx = CX + s * (5 + k * 4); put(f, [(hx, my), (hx + s, my + 1)], HAIR[1])
    cx = (ER[0] + ER[1]) / 2.0; cy = (EYE_T + EYE_B) / 2.0
    ring = ell(cx, cy, 10, 10) & ~ell(cx, cy, 7.5, 7.5); GOLD = [(140, 84, 10), (198, 128, 20), (242, 178, 34), (255, 218, 78), (255, 247, 184)]
    shade(f, ring, GOLD, soft=0.6)
    glass = ell(cx, cy, 7.5, 7.5); base[glass, :3] = np.minimum(255, base[glass, :3].astype(int) * 1.0 + 34).astype(np.uint8)
    gl = glass & (np.abs((X - cx) + (Y - cy) + 3) < 1.2); base[gl, :3] = (255, 255, 255)
    for k in range(9):                                                # the chain: little links swinging down
        u = k / 8.0; x = cx + 8 + u * 12; y = cy + 8 + u * 22 + 4 * math.sin(u * math.pi)
        link = ell(x, y, 1.6, 1.2) if k % 2 else ell(x, y, 1.2, 1.6); shade(f, link, GOLD[1:4], soft=0.2)
    outline(f); contact_shadow(base, f[..., 3] > 0, 1); return over(base, f)

CLOTH = [(16, 18, 34), (30, 32, 56), (46, 50, 82), (66, 72, 110), (92, 100, 144)]
STEEL = [(80, 86, 100), (120, 128, 144), (166, 174, 190), (210, 216, 228), (244, 248, 255)]
def ninja():
    f = blank(); s0 = slime()[..., 3] > 0
    yb = TOP + 13
    band = (np.abs(Y - yb - ((X - CX) / 44.0) ** 2 * 5) <= 4.5) & s0
    shade(f, band, CLOTH, soft=1.0, flat=0.7, gloss=False)
    for k in range(int(CX) - 40, int(CX) + 41, 7):                   # creases in the cloth
        cr = band & (np.abs(X - k - (Y - yb) * 0.6) <= 0.6); f[cr, :3] = CLOTH[1]
    plate = (np.abs(X - CX) <= 12) & (np.abs(Y - (yb + 0.5)) <= 5)
    shade(f, plate, STEEL, soft=0.7, flat=0.9)
    for (rx, ry) in ((CX - 10, yb - 3), (CX + 10, yb - 3), (CX - 10, yb + 4), (CX + 10, yb + 4)): put(f, [(rx, ry)], STEEL[4])
    emb = (ell(CX, yb + 1.5, 3.2, 3) | ((np.abs(X - CX) <= (yb - Y) * 0.6) & (Y < yb) & (Y > yb - 4))) & plate    # a slime-drop emblem engraved
    f[emb, :3] = STEEL[0]
    # the knot at its side, and the tails streaming back
    kx, ky = CX + 42, yb + 4
    shade(f, ell(kx, ky, 5, 4), CLOTH, soft=0.8, gloss=False)
    for j, (dy, L, ph) in enumerate(((-3, 34, 0.0), (4, 28, 1.3))):
        pts = []
        for k in range(16):
            u = k / 15.0; pts.append((kx + 2 + u * L, ky + dy + u * 6 + 3 * math.sin(u * 5 + ph)))
        tail = line(pts, 5) | poly([pts[-1], (pts[-1][0] + 5, pts[-1][1] - 3), (pts[-1][0] + 4, pts[-1][1] + 3)])
        shade(f, tail, CLOTH, soft=0.8, gloss=False)
    outline(f); base = slime(); contact_shadow(base, f[..., 3] > 0, 2); return over(base, f)

BRASS = [(110, 66, 14), (160, 104, 24), (206, 148, 40), (238, 190, 74), (255, 230, 140), (255, 250, 214)]
RUB = [(20, 22, 30), (36, 40, 52), (56, 62, 78), (80, 88, 106)]
def goggles():
    f = blank(); s0 = slime()[..., 3] > 0; yb = EYE_T + 5
    strap = (np.abs(Y - yb - ((X - CX) / 50.0) ** 2 * 2) <= 3.5) & s0; shade(f, strap, RUB, soft=0.8, flat=1, gloss=False)
    for k in range(int(CX) - 48, int(CX) + 49, 4): put(f, [(k, yb - 2)], RUB[3])
    for (a, b) in (EL, ER):
        cx = (a + b) / 2.0; cy = yb
        rim = ell(cx, cy, 12, 11); lens = ell(cx, cy, 8.5, 7.8)
        shade(f, rim & ~lens, BRASS, soft=0.9)
        for k in range(8):
            an = k * math.pi / 4; put(f, [(cx + math.cos(an) * 10.2, cy + math.sin(an) * 9.4)], BRASS[5])
        g = np.clip((Y - (cy - 8)) / 16.0, 0, 1)
        for c in range(3): f[lens, c] = ((150, 230, 255)[c] * (1 - g[lens]) + (30, 100, 160)[c] * g[lens]).astype(np.uint8)
        f[lens, 3] = 215
        hl = lens & (np.abs((X - cx) + (Y - cy) * 0.8 + 3) < 1.4) & (Y < cy); f[hl, :3] = (255, 255, 255); f[hl, 3] = 255
        put(f, [(cx + 4, cy + 3), (cx + 5, cy + 3), (cx + 4, cy + 4)], (210, 245, 255))      # a bubble
    # a snorkel up the side
    sx = CX + 50; tube = line([(sx, yb + 2), (sx + 6, yb - 6), (sx + 6, TOP - 18)], 5); shade(f, tube, [(200, 120, 30), (240, 160, 40), (255, 200, 80), (255, 230, 150)], soft=0.8)
    cap = ell(sx + 6, TOP - 20, 4, 3); shade(f, cap, [(180, 30, 40), (230, 70, 80), (255, 140, 140)], soft=0.4)
    outline(f); base = slime(); return over(base, f)

CLOUD = [(110, 122, 150), (150, 162, 190), (190, 200, 222), (226, 232, 246), (250, 252, 255)]
def raincloud():
    f = blank(); cy = TOP - 26
    m = ell(CX - 16, cy + 2, 13, 10) | ell(CX + 15, cy + 2, 14, 10) | ell(CX - 3, cy - 7, 15, 13) | ell(CX + 9, cy - 3, 11, 10) | ell(CX - 24, cy + 5, 8, 7) | ell(CX + 26, cy + 5, 8, 7)
    shade(f, m, CLOUD, soft=2.4, gloss=False)
    under = m & (Y > cy + 4); f[under, :3] = (f[under, :3] * 0.8).astype(np.uint8)
    for s in (-1, 1): shade(f, ell(CX + s * 6, cy, 1.8, 2.4), [(30, 30, 44)], soft=0.1); put(f, [(CX + s * 6 - 0.5, cy - 1)], (255, 255, 255))
    for s in (-1, 1): bl = ell(CX + s * 11, cy + 3, 2.6, 1.4); f[bl, :3] = (255, 170, 190)
    put(f, [(CX - 1, cy + 3), (CX, cy + 4), (CX + 1, cy + 3)], (30, 30, 44))
    outline(f, (70, 78, 110))
    base = slime()
    DROP = [(60, 130, 220), (110, 180, 255), (190, 230, 255)]
    for k, x in enumerate(range(int(CX) - 22, int(CX) + 23, 9)):
        y0 = cy + 14 + (k * 9) % 22
        d_ = ell(x, y0, 1.8, 2.4) | poly([(x - 1.6, y0), (x, y0 - 5), (x + 1.6, y0)]); shade(f, d_, DROP, soft=0.2, gloss=False)
    for (sx, sy) in ((CX - 12, TOP + 2), (CX + 8, TOP + 1)):                    # splashes on its head
        for (dx, dy) in ((-3, -2), (3, -2), (0, -3)): put(f, [(sx + dx, sy + dy)], DROP[2])
    wet = (base[..., 3] > 0) & (Y < TOP + 10) & (np.abs(X - CX) < 26); base[wet, :3] = (base[wet, :3] * np.array([0.88, 0.94, 1.08])).clip(0, 255).astype(np.uint8)
    return over(base, f)

LEAF = [(24, 80, 30), (40, 112, 40), (62, 150, 52), (96, 190, 72), (150, 226, 110), (210, 250, 180)]
def sprout():
    f = blank()
    stem = line([(CX, TOP + 4), (CX + 1, TOP - 4), (CX - 1, TOP - 12), (CX + 1, TOP - 18)], 3); shade(f, stem, LEAF[:4], soft=0.4)
    for s in (-1, 1):
        bx, by = CX + s * 1, TOP - 17
        tip = (CX + s * 22, TOP - 26)
        pts = []
        for k in range(13):
            u = k / 12.0; x = bx + (tip[0] - bx) * u; y = by + (tip[1] - by) * u - 6 * math.sin(u * math.pi); pts.append((x, y))
        low = [(x, y + 9 * math.sin(u * math.pi) + 1) for (x, y), u in zip(pts, [k / 12.0 for k in range(13)])]
        leaf = poly(pts + low[::-1]); shade(f, leaf, LEAF, soft=1.2)
        vein = leaf & line([(bx, by + 1), (tip[0] - s * 3, tip[1] + 2)], 1); f[vein, :3] = LEAF[2]
        for k in range(3):
            u = 0.25 + k * 0.22; vx = bx + (tip[0] - bx) * u; vy = by + (tip[1] - by) * u + 1
            sv = leaf & line([(vx, vy), (vx + s * 3, vy - 3)], 1); f[sv, :3] = LEAF[2]
    shade(f, ell(CX, TOP - 21, 2.6, 3.2), [(200, 230, 110), (240, 250, 160), (255, 255, 220)], soft=0.3)       # a little bud
    dew = ell(CX - 14, TOP - 18, 1.8, 1.8); shade(f, dew, [(140, 210, 255), (210, 240, 255), (255, 255, 255)], soft=0.2)
    outline(f, (20, 50, 20)); base = slime(); contact_shadow(base, f[..., 3] > 0, 2); return over(base, f)

ITEMS = [("Angel Wings", "layered feathers on a curved wing, a soft glow", angel), ("Bat Wings", "finger bones, scalloped skin, a claw at the wrist", bat),
         ("Gentleman", "a waxed handlebar moustache, monocle and chain", gentleman), ("Ninja Headband", "creased cloth, a steel plate, tails streaming", ninja),
         ("Diving Goggles", "riveted brass, blue glass, a snorkel", goggles), ("Rain Cloud", "a fluffy little cloud with a face, raining on it", raincloud),
         ("Sprout", "two veined leaves, a bud and a drop of dew", sprout)]
if __name__ == "__main__":
    import sys
    Z = 3; cw = W * Z + 24; ch = H * Z + 66; cols = 4
    f1 = ImageFont.load_default(size=28); f2 = ImageFont.load_default(size=16); f0 = ImageFont.load_default(size=34)
    can = Image.new('RGB', (cols * cw + 20, 74 + 2 * ch), (28, 32, 44)); dr = ImageDraw.Draw(can)
    dr.text((20, 18), "Your second seven, redrawn", fill=(255, 255, 255), font=f0)
    for i, (nm, says, fn) in enumerate(ITEMS):
        x = 10 + (i % cols) * cw; y = 74 + (i // cols) * ch
        dr.rounded_rectangle((x + 4, y, x + cw - 4, y + ch - 8), 12, fill=(46, 82, 56))
        im = Image.fromarray(fn(), 'RGBA').resize((W * Z, H * Z), Image.NEAREST); can.paste(im, (x + 12, y - 22), im)
        dr.text((x + 16, y + H * Z - 28), nm, fill=(255, 226, 120), font=f1); dr.text((x + 16, y + H * Z + 8), says, fill=(230, 240, 230), font=f2)
    x = 10 + 3 * cw; y = 74 + ch
    dr.rounded_rectangle((x + 4, y, x + cw - 4, y + ch - 8), 12, fill=(46, 82, 56)); dr.text((x + 16, y + 10), "In the game, about this size:", fill=(255, 226, 120), font=f2)
    for i, (nm, says, fn) in enumerate(ITEMS):
        im = Image.fromarray(fn(), 'RGBA'); can.paste(im, (x + 6 + (i % 3) * 180, y + 20 + (i // 3) * 170), im)
    can.save(sys.argv[1])
