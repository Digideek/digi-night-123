"""Debris a slime slurps up (Dec 4, Isaac: "put some extra juice into the debris, extra pixels, so they aren't too
blocky... I want it to look like leaves, sticks, bones"). Each is a 16x16 pixel sprite drawn from a shape with real
shading: a dark outline, light from the top left, a shadow side, and its own detail (a leaf's veins, a stick's bark
and side twig, a bone's knobbly ends, a shell's ridges...). Writes assets/sprites/debris.png, one row of 16x16 cells
in the order of KINDS (js/ground-fx.js DEB_KINDS reads the same order)."""
from PIL import Image
import math, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "assets", "sprites", "debris.png")
N = 16
KINDS = ["leaf", "leaf_fall", "twig", "pebble", "petal", "acorn", "shell", "bone", "pinecone", "icechip", "ember", "reed", "chip", "bolt", "crystal"]
def hx(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def finish(cell, outline=(26, 20, 16)):
    """dark outline round the shape, then return it"""
    W = N; px = cell
    out = {}
    for y in range(W):
        for x in range(W):
            if px[y][x] is None and any(0 <= x + dx < W and 0 <= y + dy < W and px[y + dy][x + dx] is not None and px[y + dy][x + dx] != "skip"
                                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[(x, y)] = outline
    for (x, y), c in out.items(): px[y][x] = c
    return px
def grid(): return [[None] * N for _ in range(N)]
def shade(base, lit):
    """lit: -1 shadow .. 1 light"""
    if lit >= 0: return mix(base, (255, 255, 240), lit * 0.45)
    return mix(base, (20, 14, 30), -lit * 0.5)

def leaf(green=True):
    g = grid(); B = hx("#5aa83a") if green else hx("#e0882a"); V = hx("#c8f08a") if green else hx("#ffd890"); S = hx("#2a6a20") if green else hx("#8a3a14")
    # a leaf lying corner to corner: an ellipse along the diagonal, pointed at the tip
    for y in range(N):
        for x in range(N):
            u = ((x - 7.5) + (7.5 - y)) / math.sqrt(2); v = ((x - 7.5) - (7.5 - y)) / math.sqrt(2)   # u along, v across
            if u < -6.2 or u > 6.8: continue
            half = 3.6 * math.sqrt(max(0, 1 - (u / 6.6) ** 2)) * (1 - 0.18 * max(0, u) / 6.6)
            if abs(v) <= half + (0.35 if (int(u * 2) % 3 == 0) else 0):     # a slightly serrated edge
                lit = -v / 4 * 0.9 + (0.25 if u > 0 else 0)
                c = shade(B, max(-1, min(1, lit)))
                if abs(v) < 0.55 and u > -5.5: c = V                          # the midrib
                elif abs(abs(v) - (u * 0.5 + 2.4) * 0.0) < 0 : pass
                if abs(v) > 0.6 and abs(abs(v) - (abs(u - round(u / 2.2) * 2.2)) * 0.9) < 0.45 and abs(v) < half - 0.6: c = mix(c, V, 0.55)   # side veins
                if abs(v) >= half - 0.5: c = mix(c, S, 0.5)
                g[y][x] = c
    # its stalk, out of the bottom left
    for k in range(3): g[13 + k - 1 if 13 + k - 1 < N else N - 1][1 + k - 1 if k else 1] = hx("#6a4a2a")
    g[14][1] = hx("#6a4a2a"); g[15][0] = hx("#6a4a2a"); g[13][2] = hx("#6a4a2a")
    return finish(g, mix(S, (10, 10, 10), 0.5))

def twig():
    g = grid(); B = hx("#8a5a30"); L = hx("#c08850"); D = hx("#4a2c14")
    # a stick from bottom left to top right, two pixels thick, with bark lines, a knot and a side twig
    def put(x, y, c):
        if 0 <= x < N and 0 <= y < N: g[y][x] = c
    for i in range(2, 14):
        x, y = i, 15 - i
        put(x, y, L); put(x + 1, y, B); put(x, y + 1, B); put(x + 1, y + 1, D)
        if i % 3 == 0: put(x + 1, y, D)             # bark
    # a side twig and its leaf bud
    for k in range(4): put(6 - k, 7 - k, B if k < 3 else L)
    put(3, 3, hx("#6ab04a")); put(2, 3, hx("#4a8a2a")); put(3, 2, hx("#8ad05a"))
    put(9, 7, D); put(10, 6, hx("#6a4020"))        # a knot
    put(13, 2, hx("#e0b080")); put(2, 14, hx("#e0b080"))   # broken ends, pale wood
    return finish(g, hx("#24160c"))

def pebble():
    g = grid(); B = hx("#8e887c")
    for y in range(N):
        for x in range(N):
            dx = (x - 7.5) / 6.2; dy = (y - 8.5) / 4.6
            r = dx * dx + dy * dy + 0.08 * math.sin(x * 1.7 + y)
            if r <= 1:
                lit = -(dx * 0.55 + dy * 0.75)
                c = shade(B, max(-1, min(1, lit * 0.9)))
                if (x * 7 + y * 13) % 11 == 0: c = mix(c, (60, 56, 50), 0.5)     # speckles
                g[y][x] = c
    g[6][5] = (240, 236, 226); g[6][6] = (220, 214, 202); g[7][5] = (210, 204, 192)   # its shine
    return finish(g, (40, 38, 34))

def petal():
    g = grid(); B = hx("#ff8ac8"); H = hx("#ffe4f2"); D = hx("#c04888")
    # a petal lying on its side: round and full at one end, narrowing to a point at the other, gently curved
    for y in range(N):
        for x in range(N):
            u = (x - 2) / 12.0                       # 0 at the point, 1 at the round end
            if u < 0 or u > 1: continue
            cyl = 8 + math.sin(u * math.pi) * 1.2    # its curve
            w = 4.6 * math.sin(min(1, u * 1.15) * math.pi * 0.62) * (1 if u < 0.85 else math.sqrt(max(0, 1 - ((u - 0.85) / 0.17) ** 2)))
            if abs(y - cyl) <= w:
                lit = -(y - cyl) / 5 + (u - 0.5) * 0.3
                c = shade(B, max(-1, min(1, lit)))
                if abs(y - cyl) < 0.6 and 0.25 < u < 0.9: c = mix(c, D, 0.3)       # its vein
                g[y][x] = c
    g[6][9] = H; g[6][10] = H; g[7][11] = H
    return finish(g, hx("#6a1a44"))

def acorn():
    g = grid(); N1 = hx("#b87a3a"); C = hx("#6a4a28")
    for y in range(N):
        for x in range(N):
            dx = (x - 7.5); dy = y - 9.5
            if dy >= -2 and (dx / 4.6) ** 2 + (max(0, dy) / 5.2) ** 2 <= 1:       # the nut
                g[y][x] = shade(N1, max(-1, min(1, -dx / 5 - dy / 8)))
            if -6 <= dy <= -1 and (dx / 5.6) ** 2 + ((dy + 2.5) / 3.6) ** 2 <= 1:   # the cap, crosshatched
                c = shade(C, -dx / 7)
                if (x + y) % 3 == 0 or (x - y) % 3 == 0: c = mix(c, (30, 20, 10), 0.45)
                g[y][x] = c
    g[3][8] = hx("#4a301a"); g[2][8] = hx("#4a301a"); g[2][9] = hx("#4a301a")     # its stalk
    g[10][5] = (255, 230, 190); g[11][5] = (240, 200, 150)                           # shine on the nut
    g[14][8] = hx("#6a3a1a")                                                         # the tip
    return finish(g, (34, 22, 12))

def shell():
    g = grid(); B = hx("#f4dcc4"); R = hx("#c89070")
    hx0, hy0 = 7.5, 14.0                              # the hinge, at the bottom
    for y in range(N):
        for x in range(N):
            dx = x - hx0; dy = y - hy0; r = math.hypot(dx, dy); a = math.atan2(dy, dx)    # a fans upward: -pi .. 0
            if not (-math.pi * 0.86 <= a <= -math.pi * 0.14): continue
            scallop = 11.6 + 0.9 * math.cos(a * 14)   # a wavy top edge
            if r <= scallop and r >= 1.0:
                c = shade(B, max(-1, min(1, -dx / 10 + (r - 6) / 14)))
                if abs((a * 14 / (2 * math.pi)) - round(a * 14 / (2 * math.pi))) < 0.12: c = mix(c, R, 0.8)    # ribs out from the hinge
                g[y][x] = c
    for x in range(5, 11): g[14][x] = hx("#e0c0a0"); g[13][x] = g[13][x] or hx("#e8ccb0")   # the little wings at the hinge
    g[5][6] = (255, 255, 252); g[6][5] = (255, 250, 244)
    return finish(g, hx("#6a4a34"))

def bone():
    g = grid(); B = hx("#ece6d4")
    # a bone lying across: a round shaft and a pair of knobs at each end
    def disc(cx, cy, r):
        for y in range(N):
            for x in range(N):
                if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r: g[y][x] = "B"
    for x in range(4, 12):
        for y in (7, 8): g[y][x] = "B"
    disc(3.0, 6.0, 2.1); disc(3.0, 10.0, 2.1); disc(13.0, 6.0, 2.1); disc(13.0, 10.0, 2.1)
    for y in range(N):
        for x in range(N):
            if g[y][x] == "B":
                lit = -(y - 8) / 4.5
                g[y][x] = shade(B, max(-1, min(1, lit * 0.8)))
    g[7][6] = (255, 255, 255); g[7][7] = (255, 255, 255); g[5][2] = (255, 255, 255); g[5][12] = (255, 255, 255)
    return finish(g, hx("#5a5240"))

def pinecone():
    g = grid(); B = hx("#8a5a30")
    for y in range(N):
        for x in range(N):
            dx = x - 7.5; dy = y - 8.5
            if (dx / 4.4) ** 2 + (dy / 6.8) ** 2 <= 1:
                c = shade(B, -dx / 6 - dy / 12)
                # rows of scales: a dark edge under each one
                if ((y + (1 if (x // 2) % 2 else 0)) % 3) == 0: c = mix(c, (40, 22, 10), 0.55)
                elif ((y + (1 if (x // 2) % 2 else 0)) % 3) == 1 and x % 2 == 0: c = mix(c, (230, 190, 130), 0.35)
                g[y][x] = c
    g[1][7] = hx("#5a3a1a"); g[1][8] = hx("#5a3a1a"); g[0][8] = hx("#5a3a1a")
    return finish(g, (34, 20, 10))

def icechip():
    g = grid(); B = hx("#a8dcff")
    pts = [(7, 1), (12, 5), (11, 13), (4, 14), (2, 7)]
    def inside(x, y):
        s = 0
        for i in range(len(pts)):
            x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
            if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) < 0: return False
        return True
    for y in range(N):
        for x in range(N):
            if inside(x + 0.5, y + 0.5):
                # three facets: lit, mid, shadow
                f = (x - 7) * 0.6 + (y - 8) * 0.4
                c = mix(B, (255, 255, 255), 0.55) if x + y < 13 else (B if x - y < 2 else mix(B, (40, 90, 160), 0.35))
                g[y][x] = c
    for k in range(4): g[3 + k][6 - k // 2] = (255, 255, 255)
    return finish(g, hx("#2a5a8a"))

def ember():
    g = grid(); B = hx("#3a2a24")
    for y in range(N):
        for x in range(N):
            dx = (x - 7.5) / 6.4; dy = (y - 8.5) / 5.2
            if dx * dx + dy * dy + 0.1 * math.sin(x * 2.1 + y * 1.3) <= 1:
                g[y][x] = shade(B, -(dx * 0.5 + dy * 0.6) * 0.8)
    # glowing cracks
    for (x, y) in [(5, 7), (6, 8), (7, 8), (8, 9), (9, 9), (10, 8), (7, 9), (7, 10), (6, 11), (10, 10), (11, 11)]:
        g[y][x] = hx("#ff6a10")
    for (x, y) in [(7, 8), (8, 9), (7, 10)]: g[y][x] = hx("#ffd060")
    g[5][5] = (120, 104, 96)
    return finish(g, (16, 10, 8))

def reed():
    g = grid()
    for y in range(2, 16):
        g[y][7] = hx("#8ab040") if y > 7 else hx("#6a9030"); g[y][8] = hx("#5a7a28")
    for y in range(2, 8):                                   # the cattail head
        for x in range(6, 10): g[y][x] = shade(hx("#7a4a24"), -(x - 7.5) / 3 - (y - 4) / 10)
    g[1][8] = hx("#6a9030"); g[0][8] = hx("#6a9030")
    g[3][6] = hx("#b07a44"); g[4][6] = hx("#a8743e")
    g[11][9] = hx("#8ab040"); g[10][10] = hx("#8ab040"); g[9][11] = hx("#a8d060")   # a leaf blade
    return finish(g, hx("#24301a"))

def chip():
    g = grid(); B = hx("#26303a")
    for y in range(4, 12):
        for x in range(3, 13): g[y][x] = shade(B, -(x - 8) / 12 - (y - 8) / 12)
    for x in range(4, 13, 2):                               # its legs, gold
        g[3][x] = hx("#ffd040"); g[12][x] = hx("#ffd040"); g[2][x] = hx("#c89a20"); g[13][x] = hx("#c89a20")
    g[5][4] = (120, 140, 160); g[5][5] = (90, 110, 130)     # its shine and a dot
    for x in range(6, 11): g[8][x] = hx("#3a8a5a")
    g[7][9] = hx("#6aff9a")
    return finish(g, (10, 12, 16))

def bolt():
    g = grid(); B = hx("#a8b0b8")
    for y in range(1, 7):                                   # the hex head
        for x in range(4, 12):
            if abs(x - 7.5) + abs(y - 3.5) * 0.6 <= 4.4: g[y][x] = shade(B, -(x - 7.5) / 6 - (y - 3.5) / 6)
    for y in range(7, 15):                                  # the thread
        for x in range(6, 10):
            c = shade(B, -(x - 7.5) / 3)
            if (y + (x > 7)) % 2 == 0: c = mix(c, (40, 44, 50), 0.5)
            g[y][x] = c
    g[2][6] = (255, 255, 255); g[3][5] = (230, 236, 240)
    return finish(g, (30, 34, 40))

def crystal():
    g = grid(); B = hx("#b060f0")
    for y in range(1, 15):
        w = 1 + (y - 1) * 0.55 if y < 6 else max(1, 3.8 - (y - 6) * 0.32)
        for x in range(N):
            if abs(x - 7.5) <= w:
                c = mix(B, (255, 230, 255), 0.5) if x < 7.5 else mix(B, (40, 10, 70), 0.3)
                if abs(x - 7.5) < 0.6: c = mix(B, (255, 255, 255), 0.25)
                g[y][x] = c
    g[3][6] = (255, 255, 255); g[4][6] = (255, 240, 255)
    return finish(g, hx("#3a1060"))

ART = {"leaf": lambda: leaf(True), "leaf_fall": lambda: leaf(False), "twig": twig, "pebble": pebble, "petal": petal, "acorn": acorn, "shell": shell,
       "bone": bone, "pinecone": pinecone, "icechip": icechip, "ember": ember, "reed": reed, "chip": chip, "bolt": bolt, "crystal": crystal}
if __name__ == "__main__":
    sheet = Image.new("RGBA", (N * len(KINDS), N), (0, 0, 0, 0))
    for i, k in enumerate(KINDS):
        g = ART[k]()
        for y in range(N):
            for x in range(N):
                c = g[y][x]
                if c is not None and c != "B": sheet.putpixel((i * N + x, y), tuple(c) + (255,))
    sheet.save(OUT); print("wrote", OUT, len(KINDS), "kinds")
