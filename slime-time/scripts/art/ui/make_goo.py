"""Slime Time menu skin (Dec 3, Isaac: "make them more slimy... plenty of pixels, plenty of color, plenty of slime").
Writes assets/ui/goo-<colour>-panel.png (a 9-slice frame with goo dripping off its top edge), goo-<colour>-btn.png
(a glossy goo button, 9-slice, with fill) and goo-bubbles.png (a tile of rising bubbles for panel backs).
Drawn at 1x; the CSS shows them at 2x or 3x with image-rendering: pixelated. css/slime-ui.css uses them."""
from PIL import Image
import os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "assets", "ui")
def hx(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,)
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)
GOO = {  # base, light, dark, outline
  "lime":  "#7ee04a", "pink": "#ff6ec2", "aqua": "#3fd0ff", "grape": "#a670ff",
  "gold":  "#ffc53a", "orange": "#ff8a3d", "mint": "#3fe0b0", "berry": "#ff5470", "slate": "#7a8cb8",
}
def pal(base):
    b = hx(base); W = (255, 255, 255, 255); K = (8, 10, 22, 255)
    return {"b": b, "l": mix(b, W, 0.38), "ll": mix(b, W, 0.72), "d": mix(b, K, 0.32), "dd": mix(b, K, 0.62), "o": mix(b, K, 0.86)}
def rr_inside(x, y, w, h, r):
    # pixel rounded rect test
    cx = min(max(x, r), w - 1 - r); cy = min(max(y, r), h - 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.6

def shade(mask, W, H, P, shine=True):
    """colour a goo shape from its mask: a dark outline just outside it, light where its top edge is, dark along its
    bottom, a bright shine one row in from the top, and white beads of light here and there"""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()
    M = lambda x, y: 0 <= x < W and 0 <= y < H and mask[y][x]
    for y in range(H):
        for x in range(W):
            if M(x, y):
                up1, up2 = M(x, y - 1), M(x, y - 2)
                dn1, dn2 = M(x, y + 1), M(x, y + 2)
                lf, rt = M(x - 1, y), M(x + 1, y)
                c = P["b"]
                if not up1: c = P["l"]
                elif not up2: c = P["ll"] if shine else P["l"]
                if not dn1: c = P["dd"]
                elif not dn2: c = P["d"]
                if not rt and up1 and dn1: c = P["d"]
                if not lf and up1 and dn1 and c == P["b"]: c = P["l"]
                px[x, y] = c
            elif M(x - 1, y) or M(x + 1, y) or M(x, y - 1) or M(x, y + 1):
                px[x, y] = P["o"]
    return im, px

def capsule(mask, x0, top, L, w, W, H):
    """a drip: hangs from row top, w wide at its root, thinning a little, ending in a round bead below row top+L"""
    for k in range(L + 1):
        hw = w / 2.0 * (1.0 - 0.35 * k / max(1, L))
        for x in range(W):
            if abs(x + 0.5 - x0) <= hw and 0 <= top + k < H: mask[top + k][x] = True
    r = w / 2.0 + 0.6; cy = top + L
    for y in range(int(cy - r) - 1, int(cy + r) + 2):
        for x in range(int(x0 - r) - 1, int(x0 + r) + 2):
            if 0 <= x < W and 0 <= y < H and (x + 0.5 - x0) ** 2 + (y + 0.5 - cy) ** 2 <= r * r: mask[y][x] = True
    # a fillet where it leaves the band
    for x in range(W):
        if abs(x + 0.5 - x0) <= w / 2.0 + 1 and 0 <= top < H: mask[top][x] = True

import math
def panel(name, base):
    P = pal(base); W, H = 48, 44
    mask = [[False] * W for _ in range(H)]
    def band(x):                                     # the top goo: thick, with a soft wave along its underside
        return 6 + round(1.2 * math.sin(x * 0.55) + 0.8 * math.sin(x * 1.3 + 1))
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if not rr_inside(x - 1, y - 1, W - 2, H - 2, 6): continue
            inner = (x >= 6 and x <= W - 7 and y >= band(x) and y <= H - 7)
            mask[y][x] = not inner
    for (x0, L, w) in [(11.5, 5, 3), (17, 2, 2), (22.5, 7, 4), (28, 3, 2), (32.5, 6, 3), (38, 2, 2)]:
        capsule(mask, x0, band(int(x0)) - 1, L, w, W, H)
    im, px = shade(mask, W, H, P)
    # the inside: a deep goo of the frame's own colour, a touch lighter at the top, a little see-through
    K = (6, 8, 18, 255)
    for y in range(H):
        for x in range(W):
            if px[x, y][3] == 0 and rr_inside(x - 1, y - 1, W - 2, H - 2, 6) and 2 <= x <= W - 3 and 2 <= y <= H - 3:
                f = 0.74 + 0.12 * (y / H)
                c = mix(P["b"], K, f); px[x, y] = (c[0], c[1], c[2], 238)
    for (x, y) in [(8, 3), (9, 3), (8, 4)]: px[x, y] = (255, 255, 255, 255)
    for (x0, L, w) in [(22.5, 7, 4), (32.5, 6, 3), (11.5, 5, 3)]:
        by = band(int(x0)) - 1 + L; px[int(x0 - 1), by - 1] = (255, 255, 255, 255)
    im.save(os.path.join(OUT, "goo-%s-panel.png" % name))

def button(name, base):
    P = pal(base); W, H = 26, 19; BH = 18
    mask = [[False] * W for _ in range(H)]
    for y in range(1, BH):
        for x in range(1, W - 1):
            if rr_inside(x - 1, y - 1, W - 2, BH - 1, 5): mask[y][x] = True
    im, px = shade(mask, W, H, P)
    for x in range(5, W - 10): px[x, 3] = P["ll"]
    for (x, y) in [(4, 4), (4, 5), (5, 4)]: px[x, y] = (255, 255, 255, 255)
    im.save(os.path.join(OUT, "goo-%s-btn.png" % name))

def card(name, base):
    """a small card for inside a menu: a thin jelly rim, no drips (a screen of them stays calm), deep goo inside"""
    P = pal(base); W, H = 24, 24
    mask = [[False] * W for _ in range(H)]
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if rr_inside(x - 1, y - 1, W - 2, H - 2, 4): mask[y][x] = not (4 <= x <= W - 5 and 4 <= y <= H - 5)
    im, px = shade(mask, W, H, P)
    K = (6, 8, 18, 255)
    for y in range(H):
        for x in range(W):
            if px[x, y][3] == 0 and 3 <= x <= W - 4 and 3 <= y <= H - 4:
                c = mix(P["b"], K, 0.80 + 0.06 * (y / H)); px[x, y] = (c[0], c[1], c[2], 240)
    px[3, 2] = (255, 255, 255, 255); px[4, 2] = (255, 255, 255, 255)
    im.save(os.path.join(OUT, "goo-%s-card.png" % name))

def bubbles():
    W = H = 48; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()
    def ring(cx, cy, r, a):
        for y in range(cy - r - 1, cy + r + 2):
            for x in range(cx - r - 1, cx + r + 2):
                d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
                if abs(d - r) < 0.55: px[x % W, y % H] = (255, 255, 255, a)
        px[(cx - r // 2) % W, (cy - r // 2) % H] = (255, 255, 255, min(255, a + 60))
    for (cx, cy, r, a) in [(8, 10, 3, 40), (30, 6, 2, 34), (40, 28, 4, 30), (16, 34, 2, 40), (26, 22, 1, 50), (4, 44, 1, 44), (44, 42, 2, 30)]:
        ring(cx, cy, r, a)
    im.save(os.path.join(OUT, "goo-bubbles.png"))

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for n, c in GOO.items(): panel(n, c); button(n, c); card(n, c)
    bubbles()
    print("wrote", len(GOO) * 3 + 1, "files")
