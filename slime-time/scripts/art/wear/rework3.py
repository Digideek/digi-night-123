"""Isaac's changes: wings that flap (lazily standing still, harder running), a bigger moustache, goggles without the
snorkel, and a sprout that grows with the slime (sprout, seedling, bud, flower, big bloom)."""
import math, numpy as np, os, subprocess
from PIL import Image, ImageDraw, ImageFont
import rework2 as Q
from rework2 import X, Y, W, H, CX, TOP, EYE_T, EYE_B, EL, ER, ell, rell, poly, line, shade, outline, over, put, blank, slime, contact_shadow, FEATH, MEM, BONE, BRASS, RUB, LEAF
def rot(p, o, a):
    c, s = math.cos(a), math.sin(a); dx, dy = p[0] - o[0], p[1] - o[1]; return (o[0] + dx * c - dy * s, o[1] + dx * s + dy * c)

def angel_wings(phi, base=None, lift=0):
    """phi: how far the wings are raised (radians, + is up). Returns the slime with its wings."""
    b = blank()
    for s in (-1, 1):
        sh = (CX + s * 22, TOP + 16 - lift)
        a = -s * phi
        wr = rot((CX + s * 52, TOP - 14 - lift), sh, a); tp = rot((CX + s * 70, TOP - 6 - lift), sh, a)
        for i in range(8):
            k = i / 7.0
            ax = sh[0] + (wr[0] - sh[0]) * min(1, k * 1.3) + (tp[0] - wr[0]) * max(0, k * 1.3 - 1) / 0.3
            ay = sh[1] + (wr[1] - sh[1]) * min(1, k * 1.3) + (tp[1] - wr[1]) * max(0, k * 1.3 - 1) / 0.3
            L = 14 + 20 * k; ang = math.radians(90 + s * (-10 - 40 * k)) + a * 0.8
            shade(b, rell(ax + math.cos(ang) * L * 0.5, ay + math.sin(ang) * L * 0.5, L * 0.55, 4.2, ang), FEATH, soft=1.0, gloss=False)
        for i in range(7):
            k = i / 6.0; ax = sh[0] + (wr[0] - sh[0]) * k; ay = sh[1] + (wr[1] - sh[1]) * k
            shade(b, rell(ax + s * 2, ay + 6, 7, 4.5, math.radians(90 + s * -30) + a), FEATH, soft=1.0, gloss=False)
        for i in range(5):
            k = i / 4.0; shade(b, ell(sh[0] + (wr[0] - sh[0]) * k, sh[1] + (wr[1] - sh[1]) * k, 6.5, 5), FEATH, soft=1.2, gloss=False)
    outline(b); return over(b, base if base is not None else slime())

def bat_wings(phi, base=None, lift=0):
    b = blank(); bones = blank()
    for s in (-1, 1):
        sh = (CX + s * 22, TOP + 16 - lift); a = -s * phi
        wr = rot((CX + s * 44, TOP - 18 - lift), sh, a)
        tips = [rot(p, sh, a) for p in ((CX + s * 74, TOP - 10 - lift), (CX + s * 76, TOP + 12 - lift), (CX + s * 62, TOP + 26 - lift), (CX + s * 40, TOP + 26 - lift))]
        pts = [sh, wr, tips[0]]
        for a_, b_ in zip(tips, tips[1:]):
            mx, my = (a_[0] + b_[0]) / 2.0, (a_[1] + b_[1]) / 2.0; pts += [(wr[0] + (mx - wr[0]) * 0.72, wr[1] + (my - wr[1]) * 0.72), b_]
        pts += [(CX + s * 24, TOP + 22 - lift)]
        mem = poly(pts); shade(b, mem, MEM, soft=1.6, gloss=False)
        for tp_ in tips:
            near = mem & line([wr, tp_], 5); b[near, :3] = np.minimum(255, b[near, :3].astype(int) + 18).astype(np.uint8)
        arm = line([sh, wr], 3)
        for tp_ in tips: arm |= line([wr, tp_], 2)
        shade(bones, arm, BONE, soft=0.4, gloss=False)
        shade(bones, poly([(wr[0] - 2, wr[1] - 1), (wr[0] + s * 1, wr[1] - 8), (wr[0] + 2, wr[1])]), [(200, 190, 210), (240, 236, 244)], soft=0.2)
    outline(b); out = over(b, base if base is not None else slime())
    m = bones[..., 3] > 0; sl = (base if base is not None else slime())[..., 3] > 0; out[m & ~sl] = bones[m & ~sl]; return out

def gentleman():
    """a proper handlebar: thick, droops over its mouth, sweeps out and curls up in a big loop"""
    f = blank(); base = slime()
    HAIR = [(26, 14, 8), (48, 26, 14), (76, 44, 24), (106, 66, 38), (140, 94, 58), (176, 128, 84)]
    my = EYE_B + 10
    for s in (-1, 1):
        topl, botl = [], []
        for k in range(25):
            u = k / 24.0; x = CX + s * (34 * u)
            th = 8.5 * math.sin(min(1, u * 1.15) * math.pi) ** 0.7 + 1.5              # thick in the middle, thin at both ends
            yc = my + 6 * math.sin(u * math.pi * 0.9) - max(0, u - 0.72) * 17          # droops, then sweeps up
            topl.append((x, yc - th * 0.45)); botl.append((x, yc + th * 0.55))
        body = poly(topl + botl[::-1])
        ex, ey = topl[-1]
        curl = ell(ex - s * 1, ey - 4, 5.5, 5.5) & ~ell(ex - s * 1.5, ey - 3.5, 2.6, 2.6)
        shade(f, body | curl, HAIR, soft=1.0)
        for k in range(7):                                                          # strands combed outward
            u = 0.1 + k * 0.1; hx = CX + s * 34 * u; hy = my + 6 * math.sin(u * math.pi * 0.9)
            st = body & line([(hx, hy - 2), (hx + s * 3, hy + 1)], 1); f[st, :3] = HAIR[1]
            hl = body & line([(hx + s, hy - 3), (hx + s * 3, hy - 2)], 1); f[hl, :3] = HAIR[4]
    mid = ell(CX, my + 1, 5, 4); shade(f, mid, HAIR, soft=0.6)
    cx = (ER[0] + ER[1]) / 2.0; cy = (EYE_T + EYE_B) / 2.0
    GOLD = [(140, 84, 10), (198, 128, 20), (242, 178, 34), (255, 218, 78), (255, 247, 184)]
    shade(f, ell(cx, cy, 10, 10) & ~ell(cx, cy, 7.5, 7.5), GOLD, soft=0.6)
    glass = ell(cx, cy, 7.5, 7.5); base[glass, :3] = np.minimum(255, base[glass, :3].astype(int) + 34).astype(np.uint8)
    gl = glass & (np.abs((X - cx) + (Y - cy) + 3) < 1.2); base[gl, :3] = (255, 255, 255)
    for k in range(9):
        u = k / 8.0; x = cx + 8 + u * 12; y = cy + 8 + u * 22 + 4 * math.sin(u * math.pi)
        shade(f, ell(x, y, 1.6, 1.2) if k % 2 else ell(x, y, 1.2, 1.6), GOLD[1:4], soft=0.2)
    outline(f); contact_shadow(base, f[..., 3] > 0, 1); return over(base, f)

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
        put(f, [(cx + 4, cy + 3), (cx + 5, cy + 3), (cx + 4, cy + 4)], (210, 245, 255))
    brg = (np.abs(Y - yb) <= 2) & (X > EL[1] + 3) & (X < ER[0] - 3); shade(f, brg, BRASS, soft=0.4, flat=1)
    outline(f); return over(slime(), f)

PETAL = {"pink": [(170, 40, 90), (220, 80, 130), (250, 130, 170), (255, 190, 215), (255, 235, 245)],
         "sun": [(170, 100, 10), (220, 150, 20), (250, 200, 50), (255, 232, 120), (255, 250, 200)]}
def leaf(f, bx, by, tip, s, size=1.0):
    pts = []; low = []
    for k in range(13):
        u = k / 12.0; x = bx + (tip[0] - bx) * u; y = by + (tip[1] - by) * u - 6 * size * math.sin(u * math.pi)
        pts.append((x, y)); low.append((x, y + 9 * size * math.sin(u * math.pi) + 1))
    lf = poly(pts + low[::-1]); shade(f, lf, LEAF, soft=1.2)
    v = lf & line([(bx, by + 1), (tip[0] - s * 3, tip[1] + 2)], 1); f[v, :3] = LEAF[2]
def flower(f, cx, cy, r, kind="pink", n=6):
    P = PETAL[kind]
    for k in range(n):
        an = k * 2 * math.pi / n - math.pi / 2; shade(f, rell(cx + math.cos(an) * r * 0.85, cy + math.sin(an) * r * 0.85, r * 0.75, r * 0.45, an), P, soft=0.9)
    shade(f, ell(cx, cy, r * 0.48, r * 0.48), [(110, 60, 20), (160, 96, 30), (210, 140, 50), (240, 190, 90)] if kind == "sun" else [(200, 140, 20), (240, 190, 40), (255, 230, 110), (255, 250, 200)], soft=0.5)
def sprout(stage):
    """0 sprout, 1 seedling, 2 bud, 3 flower, 4 big bloom"""
    f = blank()
    hgt = [18, 26, 34, 40, 46][stage]
    stem = line([(CX, TOP + 4), (CX + 1, TOP - hgt * 0.3), (CX - 1, TOP - hgt * 0.65), (CX + 1, TOP - hgt)], 3 if stage < 3 else 4)
    shade(f, stem, LEAF[:4], soft=0.4)
    if stage == 0:
        for s in (-1, 1): leaf(f, CX + s, TOP - 17, (CX + s * 22, TOP - 26), s)
        shade(f, ell(CX, TOP - 21, 2.6, 3.2), [(200, 230, 110), (240, 250, 160), (255, 255, 220)], soft=0.3)
    else:
        leaf(f, CX - 1, TOP - 6, (CX - 22, TOP - 12), -1, 0.9); leaf(f, CX + 1, TOP - 10, (CX + 22, TOP - 18), 1, 0.9)
        if stage >= 1: leaf(f, CX, TOP - hgt * 0.7, (CX - 16, TOP - hgt * 0.7 - 10), -1, 0.7)
        if stage == 1:
            leaf(f, CX, TOP - hgt + 2, (CX + 14, TOP - hgt - 8), 1, 0.7); leaf(f, CX, TOP - hgt + 2, (CX - 12, TOP - hgt - 9), -1, 0.6)
        if stage == 2:                                                    # a closed bud, pink peeking out of green
            shade(f, ell(CX, TOP - hgt - 5, 5, 7), PETAL["pink"], soft=0.8)
            for s in (-1, 1): shade(f, rell(CX + s * 3, TOP - hgt - 2, 3, 6, s * 0.4), LEAF[1:5], soft=0.5)
        if stage == 3: flower(f, CX, TOP - hgt - 6, 9, "pink")
        if stage == 4:
            flower(f, CX, TOP - hgt - 9, 14, "sun", 10)
            line_ = line([(CX, TOP - hgt * 0.55), (CX + 16, TOP - hgt * 0.75)], 2); shade(f, line_, LEAF[:4], soft=0.3)
            flower(f, CX + 18, TOP - hgt * 0.8 - 2, 6, "pink", 5)
    shade(f, ell(CX - 14, TOP - 18, 1.8, 1.8), [(140, 210, 255), (210, 240, 255), (255, 255, 255)], soft=0.2)
    outline(f, (20, 50, 20)); base = slime(); contact_shadow(base, f[..., 3] > 0, 2); return over(base, f)

def wings_video(path):
    """standing still: a slow lazy flap; running: hops and quick hard flaps"""
    os.makedirs("/tmp/wv", exist_ok=True); FPS = 24; Z = 3; n = 0
    f1 = ImageFont.load_default(size=24)
    for i in range(FPS * 8):
        t = i / FPS; run = t >= 4
        if run:
            u = (t * 2.2) % 1; lift = int(round(10 * max(0, math.sin(u * math.pi)))); phi = math.radians(10 + 26 * math.sin(t * 2 * math.pi * 2.6))
        else:
            lift = 0; phi = math.radians(4 + 11 * math.sin(t * 2 * math.pi * 0.6))
        sb = np.zeros_like(slime()); s_ = slime(); sb[: H - lift] = s_[lift:] if lift else s_
        frames = [angel_wings(phi, sb, lift), bat_wings(phi, sb, lift)]
        can = Image.new('RGB', (2 * W * Z + 60, H * Z + 60), (46, 82, 56)); dr = ImageDraw.Draw(can)
        dr.text((20, 12), "RUNNING: hops, flaps hard" if run else "STANDING STILL: a slow, lazy flap", fill=(255, 255, 255), font=f1)
        for k, fr in enumerate(frames):
            im = Image.fromarray(fr, 'RGBA').resize((W * Z, H * Z), Image.NEAREST); can.paste(im, (20 + k * (W * Z + 20), 40), im)
        can.save("/tmp/wv/f%04d.png" % i)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "/tmp/wv/f%04d.png", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", path], check=True)

def sheet(path):
    Z = 3; cw = W * Z + 24; ch = H * Z + 60; cols = 4
    f1 = ImageFont.load_default(size=26); f2 = ImageFont.load_default(size=16); f0 = ImageFont.load_default(size=34)
    cells = [("Gentleman", "a big handlebar: thick, droopy, curled", gentleman()), ("Goggles", "just goggles now, no snorkel", goggles())]
    names = ["Sprout (Seedling)", "Seedling (Squire)", "Bud (Knight)", "Flower (Baron, King)", "Big Bloom (Emperor)"]
    for k in range(5): cells.append((names[k], "it grows as your slime does", sprout(k)))
    can = Image.new('RGB', (cols * cw + 20, 74 + 2 * ch), (28, 32, 44)); dr = ImageDraw.Draw(can)
    dr.text((20, 18), "Changes: the moustache, the goggles, and the sprout growing up", fill=(255, 255, 255), font=f0)
    for i, (nm, says, arr) in enumerate(cells):
        x = 10 + (i % cols) * cw; y = 74 + (i // cols) * ch
        dr.rounded_rectangle((x + 4, y, x + cw - 4, y + ch - 8), 12, fill=(46, 82, 56))
        im = Image.fromarray(arr, 'RGBA').resize((W * Z, H * Z), Image.NEAREST); can.paste(im, (x + 12, y - 22), im)
        dr.text((x + 16, y + H * Z - 28), nm, fill=(255, 226, 120), font=f1); dr.text((x + 16, y + H * Z + 6), says, fill=(230, 240, 230), font=f2)
    can.save(path)
if __name__ == "__main__":
    sheet("/home/claude/work/cos/cosmetics-changes.png"); wings_video("/home/claude/work/cos/wings-flap.mp4"); print("ok")
