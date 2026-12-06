"""Goo Coins as goo (Dec 5, Isaac: "I want the goo coins to look like goo... green, translucent, and a little gooey,
instead of just gold coins"). Writes assets/items/pickups/bits_0..2.png (28x28): a round blob of green see-through goo
with a darker rim, a wet highlight and a bubble inside, squashing and stretching across the three frames (the game
plays 0,1,2,1). Run from the game folder: python3 scripts/art/make_goo_coins.py"""
import numpy as np
from PIL import Image

N = 28
RIM = (24, 96, 30)
DEEP = (60, 170, 50)
MID = (110, 220, 80)
LIT = (190, 250, 150)
SHINE = (250, 255, 240)

def blob(w, h, dy, drip):
    a = np.zeros((N, N, 4), np.uint8)
    cx, cy = (N - 1) / 2, N - 4 - h / 2 + dy
    ys, xs = np.mgrid[0:N, 0:N]
    # a soft superellipse, flatter at the bottom like a drop of goo sitting on the ground
    nx = (xs - cx) / (w / 2); ny = (ys - cy) / (h / 2)
    ny_b = np.where(ny > 0, ny * 1.15, ny)
    d = np.abs(nx) ** 2.3 + np.abs(ny_b) ** 2.1
    body = d <= 1.0
    # a little drip hanging off one side
    if drip:
        dx0, dy0, dr = cx + w * 0.28, cy + h * 0.32, drip
        body |= ((xs - dx0) ** 2 + ((ys - dy0) / 1.6) ** 2) <= dr * dr
    rim = body & ~(np.roll(body, 1, 0) & np.roll(body, -1, 0) & np.roll(body, 1, 1) & np.roll(body, -1, 1))
    # shading: lit up-left, deep down-right, see-through in the middle
    l = (nx + 0.35) ** 2 + (ny + 0.4) ** 2
    for y in range(N):
        for x in range(N):
            if not body[y, x]: continue
            if rim[y, x]: a[y, x] = RIM + (255,); continue
            v = l[y, x]
            if v < 0.18: c, al = LIT, 235
            elif v < 0.55: c, al = MID, 200
            else: c, al = DEEP, 215
            a[y, x] = c + (al,)
    # the wet highlight and a bubble
    hx, hy = int(round(cx - w * 0.22)), int(round(cy - h * 0.25))
    for (x, y) in ((hx, hy), (hx + 1, hy), (hx, hy + 1)):
        if 0 <= x < N and 0 <= y < N and body[y, x]: a[y, x] = SHINE + (255,)
    bx, by = int(round(cx + w * 0.15)), int(round(cy + h * 0.1))
    for (x, y, c) in ((bx, by, LIT), (bx + 1, by, LIT), (bx, by + 1, LIT), (bx + 1, by + 1, MID), (bx, by - 1, SHINE)):
        if 0 <= x < N and 0 <= y < N and body[y, x] and not rim[y, x]: a[y, x] = c + (230,)
    return Image.fromarray(a, "RGBA")

frames = [blob(18, 16, 0, 1.6), blob(21, 13.5, 1, 1.4), blob(16, 18.5, -1, 1.9)]
for i, im in enumerate(frames):
    im.save("assets/items/pickups/bits_%d.png" % i)
print("wrote", len(frames), "goo coin frames")
