"""Headphones, animated (Isaac: "shoot like little musical notes off of them and kind of like move as if... they're
listening to loud music... continuously"). A beat of 0.5 s: on each beat the slime bops its head (dips and squashes a
little), the cups thump out, and a note pops off a cup, drifting up and sideways on a wobble and fading out."""
import math, numpy as np, subprocess, os
from PIL import Image
import rework1 as R
W, H = R.W, R.H
FPS = 24; BEAT = 0.5; SECS = 4
NOTE8 = ["..##", "..#.", "..#.", "..#.", "###.", "###.", ".#.."]          # a single note, its flag up to the right
NOTE16 = [".#####", ".#...#", ".#...#", ".#...#", "##..##", "##..##"]      # two notes joined
COLS = [(255, 120, 170), (120, 210, 255), (255, 220, 90), (170, 140, 255), (130, 230, 150)]

def sprite(rows, col):
    h = len(rows); w = len(rows[0]); m = np.zeros((2 * h + 2, 2 * w + 2), bool)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == "#": m[2 * y + 1:2 * y + 3, 2 * x + 1:2 * x + 3] = True
    return m
def stamp(img, m, x, y, col, alpha):
    from scipy import ndimage as ndi
    o = ndi.binary_dilation(m) & ~m
    for mask, c in ((o, (34, 20, 36)), (m, col)):
        ys, xs = np.where(mask)
        for yy, xx in zip(ys, xs):
            X, Y = int(x + xx), int(y + yy)
            if 0 <= X < img.shape[1] and 0 <= Y < img.shape[0]:
                a = alpha; img[Y, X, :3] = (np.array(c) * a + img[Y, X, :3] * (1 - a)).astype(np.uint8); img[Y, X, 3] = max(img[Y, X, 3], int(255 * a))
    hl = np.where(m)
    if len(hl[0]): pass

def frame(t):
    ph = (t % BEAT) / BEAT                           # 0 at the beat
    hit = math.exp(-ph * 7)                          # sharp on the beat, easing off
    img = R.headphones()
    # the head bop: the whole slime (and what it wears) dips and squashes on the beat
    dip = int(round(3 * hit)); sq = 1 - 0.05 * hit
    im = Image.fromarray(img, 'RGBA'); bw = int(round(W * (1 + 0.04 * hit))); bh = int(round(H * sq))
    im = im.resize((bw, bh), Image.NEAREST)
    out = Image.new('RGBA', (W + 60, H + 8), (0, 0, 0, 0)); out.paste(im, ((W + 60 - bw) // 2, H + 8 - bh - 4 + dip - 4), im)
    a = np.array(out)
    # the cups thump: a ring pulses out from each cup on the beat
    cy = R.TOP + 32 + 4 + dip - int((H - bh))
    for s in (-1, 1):
        cx = (W + 60) / 2 + s * 52 * (bw / W)
        rr = 8 + 10 * (1 - hit)
        Yg, Xg = np.mgrid[0:H + 8, 0:W + 60]
        ring = np.abs(np.sqrt((Xg - cx) ** 2 + ((Yg - cy) * 0.8) ** 2) - (14 + rr)) < 0.8
        ring &= a[..., 3] == 0
        alpha = 0.7 * hit
        a[ring, :3] = (np.array((255, 200, 225)) * alpha + a[ring, :3] * (1 - alpha)).astype(np.uint8); a[ring, 3] = np.maximum(a[ring, 3], int(255 * alpha))
    # notes: one pops off a cup each beat (alternating sides), and lives 1.6 s
    n_beats = int(t / BEAT)
    for b2 in range(2 * (n_beats - 3), 2 * n_beats + 2):
        b = b2 // 2
        if b < 0: continue
        age = t - b * BEAT - (b2 % 2) * 0.12
        if age < 0 or age > 1.6: continue
        s = -1 if b2 % 2 == 0 else 1
        k = age / 1.6
        x0 = (W + 60) / 2 + s * 56; y0 = R.TOP + 18
        x = x0 + s * (10 * k + 4 * math.sin(age * 9)); y = y0 - 50 * k - 6 * math.sin(k * math.pi)
        m = sprite(NOTE16 if b2 % 3 == 2 else NOTE8, None)
        alpha = min(1, age * 8) * (1 - max(0, (k - 0.6) / 0.4))
        stamp(a, m, x - m.shape[1] / 2, y, COLS[b2 % len(COLS)], max(0, alpha))
    return a

if __name__ == "__main__":
    os.makedirs("/tmp/ph", exist_ok=True); Z = 4; frames = []
    for i in range(FPS * SECS):
        a = frame(i / FPS)
        bg = Image.new('RGBA', (a.shape[1], a.shape[0]), (46, 82, 56, 255)); bg.alpha_composite(Image.fromarray(a, 'RGBA'))
        im = bg.convert('RGB').resize((a.shape[1] * Z, a.shape[0] * Z), Image.NEAREST); im.save("/tmp/ph/f%04d.png" % i); frames.append(im)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "/tmp/ph/f%04d.png", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "/home/claude/work/cos/headphones-beat.mp4"], check=True)
    small = [f.resize((f.size[0] // 2, f.size[1] // 2), Image.NEAREST) for f in frames]
    small[0].save("/home/claude/work/cos/headphones-beat.gif", save_all=True, append_images=small[1:], duration=int(1000 / FPS), loop=0)
    print("ok")
