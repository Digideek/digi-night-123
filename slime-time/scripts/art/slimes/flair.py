"""Flair for the twelve Emperors added on Dec 5 (js/branches.js NEW_EMP).
Isaac: "they look really good, but add a few more artistic flares to them to make them not look so cookie cutter".
Each gets its own feature, drawn on every frame after the body (build_game.py), anchored to the body as drawn in
that frame so it rides the hop, and moving with the frame count so it loops cleanly:
  Flumomar  a crest of flickering flame tongues        Whimorus  two swept obsidian horns, glowing tips
  Belogon   twin conductor rods with an arc between   Zumbomar  toxic drips running down its sides
  Zimomar   a cluster of spore-capped toadstools       Embogon   three vents puffing green smoke
  Halmorus  mossy boulder plates and a fern             Nimbomar  geode crystals jutting from its back
  Lumogon   a sapling growing from its crown           Brimogon  a ridge of stone plates down its back
  Shilomar  a crown of dark thorns, wisps rising        Morborus  a floating halo and rays of light
Drawn at U sheet pixels an art pixel, with the slimes' dark outline.
"""
import math
import numpy as np
from PIL import Image, ImageDraw

U = 3
INK = (24, 16, 22, 255)

def _hex(s, a=255):
    s = s.lstrip("#"); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)

def _body(img):
    """centre x, top y, width, height of the body in this frame (art units), and a top() per column"""
    a = img[..., 3] > 200                    # solid body only (not a faint aura round it)
    H, W = a.shape
    # the body: columns whose run of solid pixels is long (floating drops above are short)
    tops = np.full(W, -1)
    for x in range(W):
        col = a[:, x]
        ys = np.nonzero(col)[0]
        if len(ys) == 0: continue
        # the first y from which at least 10 rows below are solid
        for y in ys:
            if y + 10 < H and col[y:y + 10].all(): tops[x] = y; break
    # the body proper starts at the first row that is a fair share of its widest (sparkles and drops above are narrow)
    rows = a.sum(axis=1); first = int(np.nonzero(rows >= rows.max() * 0.3)[0][0])
    tops[(tops >= 0) & (tops < first - 14)] = -1
    xs = np.nonzero(tops >= 0)[0]
    if len(xs) == 0: return None
    x0, x1 = xs.min(), xs.max(); cx = (x0 + x1) / 2; bw = x1 - x0
    ytop = tops[xs].min()
    ybot = np.nonzero(a.any(axis=1))[0].max()
    def top(x):
        x = int(round(x)); x = max(x0, min(x1, x))
        t = tops[x]
        return t if t >= 0 else ytop
    return dict(cx=cx, y0=ytop, bw=bw, bh=ybot - ytop, x0=x0, x1=x1, top=top, ybot=ybot)

class Pen:
    """draws on a low-res layer (art units); out() returns it at sheet size with an ink outline"""
    def __init__(self, W, H):
        self.w, self.h = W // U, H // U
        self.im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
        self.glow = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0)); self.gd = ImageDraw.Draw(self.glow)
        self.skin = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0)); self.sd = ImageDraw.Draw(self.skin)   # on the body only
    def px(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h: self.im.putpixel((x, y), c)
    def poly(self, pts, c): self.d.polygon([(p[0], p[1]) for p in pts], fill=c)
    def line(self, pts, c, w=1): self.d.line([(p[0], p[1]) for p in pts], fill=c, width=w)
    def ell(self, x, y, rx, ry, c): self.d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=c)
    def gl(self, x, y, r, c): self.gd.ellipse([x - r, y - r, x + r, y + r], fill=c)      # soft light, no outline
    def out(self, outline=True):
        a = np.array(self.im)
        if outline:
            m = a[..., 3] > 0
            o = np.zeros_like(m)
            o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
            o &= ~m
            a[o] = INK
        g = np.array(self.glow); k = np.array(self.skin)
        big = lambda z: np.repeat(np.repeat(z, U, axis=0), U, axis=1)
        self.skin_big = big(k)
        return big(a), big(g)

def _over(dst, src):
    sa = src[..., 3:4].astype(np.float32) / 255
    if not sa.any(): return dst
    da = dst[..., 3:4].astype(np.float32) / 255
    oa = sa + da * (1 - sa)
    rgb = (src[..., :3] * sa + dst[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-6)
    out = np.concatenate([rgb, oa * 255], axis=2)
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)

def _shade(c, k):
    return tuple(int(max(0, min(255, v * k))) for v in c[:3]) + (c[3],)

# ---- the twelve ----
def flame_crest(P, B, ph, hot=False):
    cx, y0, bw = B["cx"] / U, B["y0"] / U, B["bw"] / U
    cols = [_hex("ff4a1c"), _hex("ff9a2a"), _hex("ffe066")] if not hot else [_hex("b8240c"), _hex("ff6a1a"), _hex("ffc040")]
    n = 5
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2)
        x = cx + u * bw * 0.3; base = B["top"](x * U) / U + 2
        h = (9 + 5 * (1 - abs(u))) * (0.8 + 0.25 * math.sin(2 * math.pi * (ph * 2 + i * 0.37)))
        sway = 1.5 * math.sin(2 * math.pi * (ph + i * 0.21))
        for k, c in enumerate(cols):
            s = 1 - k * 0.32
            w = (3.2 - k) * (0.9 + 0.1 * (1 - abs(u)))
            P.poly([(x - w, base), (x + w, base), (x + sway * s + w * 0.25, base - h * s), (x + sway * s, base - h * s - 1)], c)
        P.gl(x, base - h * 0.5, 4, cols[2][:3] + (40,))

def obsidian_horns(P, B, ph, hot=False):
    cx, y0, bw = B["cx"] / U, B["y0"] / U, B["bw"] / U
    body, lit, tip = _hex("2a2030"), _hex("4a3a52"), (_hex("ffb02a") if not hot else _hex("ff7a1a"))
    glow = 0.6 + 0.4 * math.sin(2 * math.pi * ph * 2)
    for sgn in (-1, 1):
        bx = cx + sgn * bw * 0.22; by = B["top"](bx * U) / U + 3
        pts_o, pts_i = [], []
        for j in range(9):
            t = j / 8
            x = bx + sgn * (t * 10 - t * t * 3); y = by - t * 13 - t * t * 5
            w = 5.2 * (1 - t) + 0.8
            pts_o.append((x - w * 0.6 * sgn, y)); pts_i.append((x + w * 0.6 * sgn, y + w * 0.3))
        P.poly(pts_o + pts_i[::-1], body)
        P.line([(p[0], p[1] + 0.6) for p in pts_o[1:6]], lit)
        tx, ty = pts_o[-1]
        P.line([pts_o[-3], pts_o[-1]], tip, 2); P.px(tx, ty, (255, 240, 200, 255))
        P.gl(tx, ty, 1.5 + glow, tip[:3] + (int(120 * glow),))

def conductor_rods(P, B, ph):
    cx, y0, bw = B["cx"] / U, B["y0"] / U, B["bw"] / U
    metal, lit, cap = _hex("6a7088"), _hex("b8c0d8"), _hex("ffe45a")
    ends = []
    for sgn in (-1, 1):
        x = cx + sgn * bw * 0.18; base = B["top"](x * U) / U + 3; top = base - 15
        P.poly([(x - 1.8, base), (x + 1.8, base), (x + 1.1, top), (x - 1.1, top)], metal)
        P.line([(x - 0.4, base - 1), (x - 0.4, top + 1)], lit)
        for r in range(3): P.line([(x - 2, base - 3 - r * 4), (x + 2, base - 3 - r * 4)], _hex("3e4258"))
        P.ell(x, top - 1, 2.2, 2.2, cap); ends.append((x, top - 1))
    (ax, ay), (bx, by) = ends
    k = int(ph * 16) % 4
    if k != 3:                                   # the arc flickers: off one beat in four
        pts = [(ax, ay)]; segs = 6
        for i in range(1, segs):
            t = i / segs
            pts.append((ax + (bx - ax) * t, ay + (by - ay) * t - 3 * math.sin(math.pi * t) + ((i * 7 + k * 3) % 5 - 2)))
        pts.append((bx, by))
        P.line(pts, _hex("fff7b0"), 2)
        for (x, y) in pts: P.gl(x, y, 3, (255, 240, 120, 45))

def toxic_drips(P, B, ph):
    """bright toxic ooze running down its face and sides: no outline, it is part of the gel"""
    cx, bw = B["cx"] / U, B["bw"] / U
    g1, g2, g3 = _hex("b8f03a"), _hex("e8ff8a"), _hex("6aa818")
    d = P.gd
    for i, u in enumerate((-0.4, -0.27, 0.25, 0.39)):
        x = cx + u * bw; y = B["top"](x * U) / U + 2
        L = 7 + 6 * ((math.sin(2 * math.pi * (ph + i * 0.27)) + 1) / 2) + (i % 2) * 3
        d.polygon([(x - 1.6, y), (x + 1.6, y), (x + 0.9, y + L), (x - 0.9, y + L)], fill=g1)
        d.ellipse([x - 1.8, y + L - 1, x + 1.8, y + L + 2.6], fill=g1)
        d.line([(x - 0.8, y + 1), (x - 0.5, y + L)], fill=g2)
        d.point((x + 0.8, y + L + 1.6), fill=g3)
    # bubbles on the crown, popping in turn
    for i in range(3):
        x = cx + (i - 1) * bw * 0.14; y = B["top"](x * U) / U
        r = 1.5 + 1.5 * ((ph * 3 + i / 3) % 1)
        if r < 2.8: P.ell(x, y - r * 0.6, r, r, g2); P.px(x - r * 0.4, y - r, (255, 255, 255, 255))

def spore_caps(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    caps = [(-0.2, 9, _hex("b04ad8")), (0.05, 13, _hex("8a2ab8")), (0.26, 7, _hex("c860e8"))]
    for i, (u, h, c) in enumerate(caps):
        x = cx + u * bw; base = B["top"](x * U) / U + 3; ty = base - h
        P.poly([(x - 1.4, base), (x + 1.4, base), (x + 1, ty), (x - 1, ty)], _hex("e8e0c8"))
        r = 3 + h * 0.3
        P.d.pieslice([x - r, ty - r * 0.9, x + r, ty + r * 0.9], 180, 360, fill=c)
        P.line([(x - r + 1, ty - 0.5), (x + r - 1, ty - 0.5)], _shade(c, 0.6))
        for s in (-0.5, 0.1, 0.55): P.px(x + s * r, ty - r * 0.45, (240, 220, 255, 255))
        # spores drifting up, looping
        for k in range(2):
            q = (ph + k * 0.5 + i * 0.17) % 1
            if q < 0.9: P.px(x + math.sin(q * 6 + i) * 3, ty - r - q * 14, (220, 255, 140, 255))

def smoke_vents(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    for i, u in enumerate((-0.22, 0.0, 0.22)):
        x = cx + u * bw; base = B["top"](x * U) / U + 3; h = 5 + (1 - abs(u) * 3) * 3
        P.poly([(x - 2.4, base), (x + 2.4, base), (x + 1.8, base - h), (x - 1.8, base - h)], _hex("4a5a2a"))
        P.line([(x - 1.8, base - h), (x + 1.8, base - h)], _hex("2a3414"), 2)
        P.line([(x - 1.6, base - 1), (x - 1.2, base - h + 1)], _hex("7a8a3a"))
        for k in range(3):
            q = (ph * 1 + k / 3 + i * 0.13) % 1
            r = 1.2 + q * 3
            P.ell(x + math.sin(q * 5 + i) * 2, base - h - 2 - q * 14, r, r, (196, 236, 130, int(255 * (1 - q * 0.6))) if q < 0.85 else (0, 0, 0, 0))
            P.px(x + math.sin(q * 5 + i) * 2 - r * 0.4, base - h - 2 - q * 14 - r * 0.4, (236, 255, 200, 255) if q < 0.85 else (0, 0, 0, 0))

def mossy_boulders(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    rock, lit, dark, moss = _hex("7a7064"), _hex("a89c8a"), _hex("4e463c"), _hex("5a9a2a")
    for i, (u, r) in enumerate(((-0.28, 4.5), (-0.02, 6.0), (0.25, 4.0))):
        x = cx + u * bw; y = B["top"](x * U) / U + 2
        P.ell(x, y - r * 0.5, r * 1.2, r, rock)
        P.ell(x - r * 0.3, y - r * 0.8, r * 0.6, r * 0.45, lit)
        P.line([(x + r * 0.1, y - r * 0.3), (x + r * 0.6, y)], dark)
        P.ell(x - r * 0.2, y - r * 1.25, r * 0.9, r * 0.35, moss)
    # a little sprout on the big one, nodding
    x = cx - 0.02 * bw; y = B["top"](x * U) / U - 9; s = math.sin(2 * math.pi * ph) * 1.0
    P.line([(x, y + 1), (x + s, y - 5)], _hex("3a7a1a"))
    P.ell(x - 2.5 + s, y - 5, 2.6, 1.4, _hex("5ac83a")); P.ell(x + 2.5 + s, y - 6, 2.6, 1.4, _hex("4aa82a")); P.ell(x + s, y - 7.5, 1.4, 2.2, _hex("7ae04a"))

def geodes(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    cols = [_hex("9a5ad8"), _hex("c48aff"), _hex("6a2aa8")]
    for i, (u, h, lean) in enumerate(((-0.3, 8, -0.5), (-0.1, 13, -0.15), (0.12, 11, 0.2), (0.3, 7, 0.55))):
        x = cx + u * bw; base = B["top"](x * U) / U + 3; w = 2.6
        tx, ty = x + lean * h, base - h
        P.poly([(x - w, base), (x + w, base), (tx + 0.8, ty + 2), (tx, ty), (tx - 0.8, ty + 2)], cols[0])
        P.poly([(x - w * 0.2, base), (x + w, base), (tx + 0.8, ty + 2), (tx, ty)], cols[2])
        P.line([(x - w * 0.6, base - 1), (tx - 0.3, ty + 2)], cols[1])
        if int(ph * 16 + i * 4) % 16 == 0: P.gl(tx, ty, 3, (255, 255, 255, 160))
        P.ell(x, base, w + 1, 1.2, _hex("6a6058"))

def sapling(P, B, ph):
    cx = B["cx"] / U; base = B["top"](cx * U) / U + 2
    s = math.sin(2 * math.pi * ph) * 1.5
    trunk = _hex("6a4626")
    P.poly([(cx - 1.4, base), (cx + 1.4, base), (cx + 0.8 + s * 0.5, base - 12), (cx - 0.8 + s * 0.5, base - 12)], trunk)
    P.line([(cx + s * 0.3, base - 7), (cx + 5 + s, base - 11)], trunk, 1)
    P.line([(cx + s * 0.3, base - 9), (cx - 4 + s, base - 13)], trunk, 1)
    for (dx, dy, r, c) in ((0, -16, 5.5, "4aa82a"), (5, -13, 3.8, "5ac83a"), (-4.5, -14.5, 3.6, "3a8a1a"), (1.5, -19, 3.2, "7ae04a")):
        P.ell(cx + dx + s, base + dy, r, r * 0.85, _hex(c))
    for k in range(3): P.px(cx + s + (k - 1) * 2.5, base - 17 + k, _hex("aaf07a"))
    # a leaf drifting down, looping
    q = ph % 1
    P.px(cx + 6 + math.sin(q * 8) * 2 + s, base - 14 + q * 12, _hex("8ad85a"))

def stone_ridge(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    rock, lit, dark = _hex("8a7a68"), _hex("b8a690"), _hex("54483a")
    n = 5
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2) * 0.34
        x = cx + u * bw; base = B["top"](x * U) / U + 3; h = 8 + 4 * (1 - abs(u) / 0.34)
        P.poly([(x - 3.4, base), (x + 3.4, base), (x + 0.8, base - h), (x - 0.6, base - h - 0.5)], rock)
        P.poly([(x - 3.4, base), (x - 0.6, base - h - 0.5), (x - 1.6, base)], lit)
        P.line([(x + 1.2, base - h * 0.5), (x + 2.4, base - 1)], dark)
    # a pebble tumbling off now and then
    q = (ph * 2) % 1
    if q < 0.5: P.px(cx + bw * 0.42, B["top"]((cx + bw * 0.42) * U) / U + q * 16, rock)

def thorn_crown(P, B, ph):
    cx, bw = B["cx"] / U, B["bw"] / U
    thorn, lit = _hex("2a1840"), _hex("6a3a9a")
    n = 7
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2)
        x = cx + u * bw * 0.26; base = B["top"](x * U) / U + 3; h = 6 + 5 * (1 - abs(u)) + (i % 2) * 2
        lean = u * 2
        P.poly([(x - 1.8, base), (x + 1.8, base), (x + lean, base - h)], thorn)
        P.line([(x - 0.8, base - 1), (x + lean * 0.8 - 0.2, base - h + 1)], lit)
    for k in range(4):
        q = (ph + k / 4) % 1
        x = cx + (k - 1.5) * bw * 0.12 + math.sin(q * 7 + k) * 2.5
        if q < 0.85: P.ell(x, B["y0"] / U - 4 - q * 16, 1 + q * 1.8, 1 + q * 1.8, (110, 50, 170, 255) if q < 0.5 else (70, 30, 110, 255))

def halo(P, B, ph):
    cx = B["cx"] / U; y = B["y0"] / U - 9 + math.sin(2 * math.pi * ph) * 1.2; bw = B["bw"] / U
    rx, ry = bw * 0.2, 4.2
    gold, lit = _hex("f0c040"), _hex("fff4b0")
    P.d.ellipse([cx - rx, y - ry, cx + rx, y + ry], outline=gold, width=1); P.d.ellipse([cx - rx + 1, y - ry + 1, cx + rx - 1, y + ry - 1], outline=_hex("c89020"), width=1)
    P.d.arc([cx - rx, y - ry, cx + rx, y + ry], 200, 330, fill=lit, width=1)
    for k in range(6):
        a = 2 * math.pi * (k / 6 + ph * 0.25)
        L = 4 + 2 * math.sin(2 * math.pi * (ph * 2 + k / 6))
        x0, y0 = cx + math.cos(a) * (rx + 2), y + math.sin(a) * (ry + 2)
        P.gl(x0 + math.cos(a) * L * 0.5, y0 + math.sin(a) * L * 0.5, 1.6, (255, 244, 180, 150))


# ---- Dec 5, round 2 (Isaac: the Molten pair looked just like the fire pair, "the molten ones a little more rocky, and the
# flame ones a little more vapid and flamey"; Belogon's rods "more pixels... more stylized"; Halmorus's boulders "look like
# a different animation... more pixels... more real and more diverse"). These draw at a finer U (FINE below). ----
def _wave(ph, k): return math.sin(2 * math.pi * (ph + k))

def wisp_flames(P, B, ph):
    """Flumomar: tall wispy flames, see-through at the edges, licking up and leaning, with embers rising"""
    cx, bw = B["cx"] / U, B["bw"] / U
    d = P.gd
    n = 6
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2)
        x = cx + u * bw * 0.32; base = B["top"](x * U) / U + 3
        h = (16 + 10 * (1 - abs(u))) * (0.75 + 0.3 * (_wave(ph * 2, i * 0.37) + 1) / 2)
        for layer, (c, wk) in enumerate((((255, 70, 20, 150), 1.0), ((255, 140, 30, 220), 0.72), ((255, 220, 90, 255), 0.45), ((255, 250, 210, 255), 0.2))):
            pts_l, pts_r = [], []
            for j in range(9):
                t = j / 8
                sway = 2.6 * _wave(ph, i * 0.21 + t * 0.6) * t
                w = (4.4 * wk) * (1 - t) ** 0.8 + 0.2
                y = base - h * t * (1 - layer * 0.12)
                pts_l.append((x + sway - w, y)); pts_r.append((x + sway + w, y))
            d.polygon(pts_l + pts_r[::-1], fill=c)
    for k in range(7):                                         # embers drifting up
        q = (ph * 1.5 + k / 7) % 1
        ex = cx + ((k * 37) % 13 - 6) / 6 * bw * 0.3 + _wave(q, k * 0.3) * 2
        ey = B["y0"] / U - 2 - q * 26
        if q < 0.9: P.px(ex, ey, (255, 200, 80, 255) if q < 0.5 else (255, 110, 40, 255))

def _crust(P, B, seed, n=7, cols=((52, 34, 30), (70, 44, 36), (38, 26, 24)), seam=(255, 120, 30), ph=0.0):
    """rocky plates over the top of the body with glowing seams between them (on the body only)"""
    import random
    rng = random.Random(seed)
    cx, y0, bw, bh = B["cx"] / U, B["y0"] / U, B["bw"] / U, B["bh"] / U
    sd = P.sd
    sd.rectangle([0, 0, P.w, P.h], fill=None)
    # seams first (a glowing underlayer over the crust area), then plates leave gaps
    glow = 0.75 + 0.25 * _wave(ph, 0)
    sc = tuple(int(v * glow + 255 * (1 - glow) * 0.2) for v in seam) + (255,)
    sd.ellipse([cx - bw * 0.5, y0 - 2, cx + bw * 0.5, y0 + bh * 0.62], fill=sc)
    for i in range(n * 5):
        px_ = cx + rng.uniform(-0.48, 0.48) * bw; py_ = y0 + rng.uniform(0.0, 0.58) * bh
        r = rng.uniform(0.07, 0.13) * bw
        pts = []
        m = rng.randint(5, 7)
        for j in range(m):
            a = 2 * math.pi * j / m + rng.uniform(-0.3, 0.3)
            rr = r * rng.uniform(0.75, 1.1)
            pts.append((px_ + math.cos(a) * rr, py_ + math.sin(a) * rr * 0.8))
        c = cols[rng.randrange(len(cols))]
        sd.polygon(pts, fill=c + (255,), outline=(26, 16, 14, 255))
        sd.line([pts[-1], pts[0], pts[1]], fill=tuple(min(255, v + 34) for v in c) + (255,))   # lit upper edge
    # fade to the gel lower down: the crust only covers the top
    return

def lava_crown(P, B, ph):
    """Molten Flumomar: a crown of jagged basalt with lava glowing in its cracks, a lava dribble, a puff of smoke"""
    import random
    rng = random.Random("lava-crown")
    _crust(P, B, "mg-flumomar", ph=ph)
    cx, bw = B["cx"] / U, B["bw"] / U
    rock, lit, dark, lava, hot = _hex("3a2622"), _hex("5e4036"), _hex("22160f"), _hex("ff6a1a"), _hex("ffd060")
    for i, (u, h, lean) in enumerate(((-0.3, 10, -0.3), (-0.15, 16, -0.1), (0.02, 21, 0.05), (0.18, 15, 0.15), (0.32, 9, 0.35))):
        x = cx + u * bw; base = B["top"](x * U) / U + 4; w = 4.5 + h * 0.12
        tx, ty = x + lean * h, base - h
        pts = [(x - w, base), (x - w * 0.7, base - h * 0.4), (tx - 1.4, ty + 2), (tx, ty), (tx + 1.6, ty + 3), (x + w * 0.8, base - h * 0.35), (x + w, base)]
        P.poly(pts, rock)
        P.poly([(x - w, base), (x - w * 0.7, base - h * 0.4), (tx - 1.4, ty + 2), (tx, ty), (x - w * 0.1, base)], lit)
        # a glowing crack up the middle
        g = 0.6 + 0.4 * (_wave(ph * 2, i * 0.2) + 1) / 2
        cc = tuple(int(a * g + b * (1 - g)) for a, b in zip(hot[:3], lava[:3])) + (255,)
        P.line([(x + rng.uniform(-1, 1), base - 1), (x + lean * h * 0.4, base - h * 0.45), (tx + 0.3, ty + 3)], cc, 1)
        P.gl(tx, ty + 3, 2, lava[:3] + (int(90 * g),))
    # a lava dribble down one side, swelling and dropping
    x = cx + 0.12 * bw; y = B["top"](x * U) / U + 2; L = 4 + 7 * ((ph * 1.0) % 1)
    P.gd.polygon([(x - 1.4, y), (x + 1.4, y), (x + 0.8, y + L), (x - 0.8, y + L)], fill=lava)
    P.gd.ellipse([x - 1.6, y + L - 1, x + 1.6, y + L + 2], fill=hot)
    q = (ph + 0.3) % 1                                          # smoke from the tallest spire
    if q < 0.85: P.ell(cx + 0.05 * bw + q * 3, B["top"](cx * U) / U - 24 - q * 12, 1.5 + q * 3, 1.5 + q * 3, (90, 84, 82, int(255 * (1 - q * 0.7))))

def flame_horns(P, B, ph):
    """Whimorus: obsidian horns wreathed in flame, fire streaming off the tips"""
    cx, bw = B["cx"] / U, B["bw"] / U
    body, lit = _hex("2a2030"), _hex("5a4866")
    d = P.gd
    for sgn in (-1, 1):
        bx = cx + sgn * bw * 0.22; by = B["top"](bx * U) / U + 4
        pts_o, pts_i, mid = [], [], []
        for j in range(12):
            t = j / 11
            x = bx + sgn * (t * 14 - t * t * 4); y = by - t * 12 - t * t * 4
            w = 7 * (1 - t) + 1
            pts_o.append((x - w * 0.55 * sgn, y)); pts_i.append((x + w * 0.55 * sgn, y + w * 0.25)); mid.append((x, y))
        P.poly(pts_o + pts_i[::-1], body)
        P.line([(p[0], p[1] + 0.8) for p in pts_o[1:8]], lit)
        for r in range(3):                                      # ridges round the horn
            a, b = pts_o[2 + r * 3], pts_i[2 + r * 3]; P.line([a, b], _hex("1a1220"))
        tx, ty = mid[-1]
        for (fx, fy, hh, ww, kk) in ((tx, ty + 2, 10, 1.0, 0), (mid[5][0], mid[5][1] + 1, 8, 0.6, 0.3), (mid[8][0], mid[8][1] + 1, 9, 0.7, 0.6)):
          for k, (c, sz) in enumerate((((255, 80, 20, 170), 5.2 * ww), ((255, 160, 40, 230), 3.4 * ww), ((255, 236, 140, 255), 1.6 * ww))):
            fl = []
            for j in range(7):
                t = j / 6; sw = 2.6 * _wave(ph * 2, t * 0.5 + (sgn + 1) * 0.25 + kk) * t
                fl.append((fx + sgn * 1.5 * t + sw - sz * (1 - t), fy - t * hh * (1 - k * 0.12))); 
            fr = [(p[0] + 2 * sz * (1 - j / 6), p[1]) for j, p in enumerate(fl)]
            d.polygon(fl + fr[::-1], fill=c)
        for k in range(3):
            q = (ph * 2 + k / 3 + (sgn + 1) * 0.1) % 1
            if q < 0.8: P.px(tx + sgn * q * 4 + _wave(q, k) * 1.5, ty - 12 - q * 14, (255, 190, 70, 255))

def rock_horns(P, B, ph):
    """Molten Whimorus: heavy horns of cracked volcanic rock, lava showing through the cracks, a crusted body"""
    _crust(P, B, "mg-whimorus", ph=ph)
    cx, bw = B["cx"] / U, B["bw"] / U
    rock, lit, dark, lava = _hex("4a342c"), _hex("6e5246"), _hex("2a1c16"), _hex("ff7a22")
    g = 0.65 + 0.35 * (_wave(ph * 2, 0) + 1) / 2
    for sgn in (-1, 1):
        bx = cx + sgn * bw * 0.22; by = B["top"](bx * U) / U + 4
        segs = 5
        for j in range(segs):                                   # stacked chunks, each a little smaller, bent outward and up
            t0 = j / segs
            x = bx + sgn * (t0 * 13 - t0 * t0 * 3); y = by - t0 * 21 - t0 * t0 * 4
            w = 6.2 * (1 - t0) + 1.6; h = 5.2 * (1 - t0 * 0.5)
            pts = [(x - w, y), (x - w * 0.8, y - h), (x + sgn * 1 - w * 0.3, y - h - 1), (x + w * 0.8, y - h * 0.9), (x + w, y)]
            P.poly(pts, rock if j % 2 == 0 else _shade(rock, 1.12))
            P.line([pts[0], pts[1], pts[2]], lit)
            if j < segs - 1:                                    # glowing seam to the next chunk
                c = tuple(int(a * g) for a in lava[:3]) + (255,)
                P.line([(x - w * 0.8, y - h), (x + w * 0.8, y - h * 0.9)], c)
        tx = bx + sgn * (13 - 3); ty = by - 21 - 4
        P.poly([(tx - 1.6, ty + 1), (tx + sgn * 2.4, ty - 4), (tx + 1.6, ty + 1)], dark)
        P.gl(tx, ty, 2.2, lava[:3] + (int(70 * g),))

def tesla_rods(P, B, ph):
    """Belogon: two small tesla coils leaning out from each other (Dec 5, Isaac: "shrink them down... make them askew,
    like leaning out from each other"): an insulator collar, a copper winding, a polished ball; a forked bolt between"""
    cx, bw = B["cx"] / U, B["bw"] / U
    ends = []
    k = int(ph * 16) % 4
    for sgn in (-1, 1):
        lean = sgn * 0.42
        ux, uy = math.sin(lean), -math.cos(lean)          # up the coil
        vx, vy = -uy, ux                                  # across it
        bx = cx + sgn * bw * 0.16; by = B["top"](bx * U) / U + 4
        def at(a, b_): return (bx + ux * a + vx * b_, by + uy * a + vy * b_)
        def quad(a0, a1, w0, w1, c): P.poly([at(a0, -w0), at(a0, w0), at(a1, w1), at(a1, -w1)], c)
        # the collar: two white insulator rings
        quad(0, 2.2, 4.2, 3.6, _hex("dfe6ee")); P.line([at(2.0, -3.4), at(2.0, 3.4)], _hex("ffffff"))
        quad(2.6, 4.6, 3.4, 2.9, _hex("dfe6ee")); P.line([at(0.2, -4), at(0.2, 4)], _hex("98a4b6"))
        # the winding: copper bands on a dark core
        quad(4.6, 13, 2.2, 1.9, _hex("4e301c"))
        a_ = 5.2
        while a_ < 12.6:
            P.line([at(a_, -2.1), at(a_ + 0.6, 2.0)], _hex("e8943e")); P.px(*at(a_ + 0.2, -0.9), _hex("ffd08a"))
            a_ += 1.6
        quad(13, 14, 2.6, 2.6, _hex("3a3e52"))
        # the ball
        sx, sy = at(17, 0)
        P.ell(sx, sy, 3.3, 3.3, _hex("7a84a4")); P.ell(sx - 0.6, sy - 0.6, 2.4, 2.4, _hex("c4cce4")); P.ell(sx - 1.2, sy - 1.3, 0.9, 0.9, _hex("ffffff"))
        ends.append((sx, sy))
        if k != 3:
            q = 2 * math.pi * ((ph * 3 + (sgn + 1) * 0.3) % 1)
            P.gl(sx + math.cos(q) * 3.8, sy + math.sin(q) * 3.8, 1.0, (255, 250, 170, 230))
    (ax, ay), (bx2, by2) = ends
    if k != 3:
        for fork in range(2):
            pts = [(ax + 3, ay)]; segs = 8
            for i in range(1, segs):
                t = i / segs
                jit = ((i * 7 + k * 3 + fork * 5) % 7 - 3) * (0.8 if fork == 0 else 0.5)
                pts.append((ax + 3 + (bx2 - ax - 6) * t, ay + (by2 - ay) * t - 6 * math.sin(math.pi * t) + jit - fork * 2))
            pts.append((bx2 - 3, by2))
            if fork == 0:
                for (x, y) in pts[1:-1]: P.gl(x, y, 2.0, (150, 200, 255, 90))
            P.gd.line(pts, fill=(190, 225, 255, 255) if fork else (255, 255, 230, 255), width=1 if fork else 2)

def boulders(P, B, ph):
    """Halmorus: a cairn of real-looking stones (granite, sandstone, basalt), faceted and cracked, moss in their
    hollows, pebbles at their feet, a sprout on the biggest"""
    import random
    rng = random.Random("halmorus-stones")
    cx, bw = B["cx"] / U, B["bw"] / U
    stones = [  # u, radius, kind
        (-0.3, 7.5, "granite"), (0.27, 6.5, "sand"), (-0.04, 10.5, "granite2"), (0.11, 5.0, "basalt"), (-0.17, 4.6, "sand2")]
    PAL = {"granite": ("8c8880", "b4b0a6", "5e5a54"), "granite2": ("7e7a74", "aaa69c", "54504a"),
           "sand": ("b09a74", "d4c29a", "7e6a4a"), "sand2": ("a48c66", "c8b48a", "705c3e"), "basalt": ("4e4a4c", "726c6c", "2e2a2c")}
    order = sorted(range(len(stones)), key=lambda i: stones[i][1])   # small at the back... big drawn last? no: back first
    for i in [0, 1, 3, 4, 2]:
        u, r, kind = stones[i]
        base_c, lit_c, dark_c = (_hex(c) for c in PAL[kind])
        x = cx + u * bw; y = B["top"](x * U) / U + 3
        m = 9; pts = []
        for j in range(m):
            a = 2 * math.pi * j / m + rng.uniform(-0.2, 0.2)
            rr = r * rng.uniform(0.8, 1.08)
            pts.append((x + math.cos(a) * rr * 1.15, y - r * 0.75 + math.sin(a) * rr * 0.82))
        P.poly(pts, base_c)
        # faces: the upper-left lit, the lower-right in shade
        P.poly([pts[j] for j in (4, 5, 6, 7)] + [(x - r * 0.1, y - r * 0.8)], lit_c)
        P.poly([pts[j] for j in (0, 1, 2)] + [(x + r * 0.15, y - r * 0.6)], dark_c)
        # grain: speckles for granite, strata for sandstone, a sheen for basalt
        for s in range(int(r * r * 0.5)):
            sx, sy = x + rng.uniform(-r, r) * 0.9, y - r * 0.75 + rng.uniform(-r, r) * 0.65
            if kind.startswith("granite"): P.px(sx, sy, _shade(base_c, rng.choice((0.7, 1.25))))
        if kind.startswith("sand"):
            for sl in range(3): P.line([(x - r * 0.9, y - r * (0.35 + sl * 0.35)), (x + r * 0.9, y - r * (0.45 + sl * 0.35))], _shade(base_c, 0.86))
        if kind == "basalt": P.line([(x - r * 0.5, y - r * 1.1), (x - r * 0.1, y - r * 1.3)], _hex("9a9496"))
        # a crack
        cx0 = x + rng.uniform(-0.3, 0.3) * r
        P.line([(cx0, y - r * 1.3), (cx0 + r * 0.2, y - r * 0.9), (cx0 - r * 0.1, y - r * 0.5)], _shade(dark_c, 0.75))
        # moss on its crown, dithered at the edge
        if kind != "basalt":
            mw = r * 0.8
            for mx in range(int(-mw), int(mw) + 1):
                top_y = y - r * 0.75 - math.sqrt(max(0, 1 - (mx / (r * 1.15)) ** 2)) * r * 0.82
                depth = 1.5 + 1.5 * (1 - abs(mx) / mw) + rng.uniform(-0.5, 0.8)
                for dy in range(int(depth) + 1):
                    c = _hex("6aa83a") if dy == 0 else _hex("4a8a2a")
                    if dy == int(depth) and (mx + dy) % 2: continue
                    P.px(x + mx, top_y + dy, c)
    for j in range(5):                                          # pebbles
        x = cx + rng.uniform(-0.38, 0.38) * bw; y = B["top"](x * U) / U + 3
        P.ell(x, y, 1.4, 1, _hex(rng.choice(("8c8880", "b09a74", "5e5a54"))))
    # the sprout on the big one, nodding
    x = cx - 0.04 * bw; y = B["top"](x * U) / U + 3 - 10.5 * 1.6; s = _wave(ph, 0) * 1.0
    P.line([(x, y + 1), (x + s, y - 6)], _hex("3a7a1a"))
    P.ell(x - 3 + s, y - 6, 3, 1.6, _hex("5ac83a")); P.ell(x + 3 + s, y - 7, 3, 1.6, _hex("4aa82a")); P.ell(x + s, y - 9, 1.6, 2.6, _hex("7ae04a"))

FLAIR = {
    "flumomar": (wisp_flames, {}), "flumomar_mg": (lava_crown, {}),
    "whimorus": (flame_horns, {}), "whimorus_mg": (rock_horns, {}),
    "belogon": (tesla_rods, {}), "zumbomar": (toxic_drips, {}), "zimomar": (spore_caps, {}),
    "embogon": (smoke_vents, {}), "halmorus": (boulders, {}), "nimbomar": (geodes, {}),
    "lumogon": (sapling, {}), "brimogon": (stone_ridge, {}), "shilomar": (thorn_crown, {}), "morborus": (halo, {}),
}
# drawn over the body (drips, bubbles) rather than only above it
FRONT = {"zumbomar"}
CLIP_GLOW = {"zumbomar"}
FINE = {"flumomar": 2, "flumomar_mg": 2, "whimorus": 2, "whimorus_mg": 2, "belogon": 2, "halmorus": 2}   # art pixel size (sheet px) for the round-2 ones

def apply(id_, img, anim, f, n):
    if id_ not in FLAIR: return img
    B = _body(img)
    if B is None: return img
    fn, kw = FLAIR[id_]
    global U
    U = FINE.get(id_, 3)
    H, W = img.shape[:2]
    P = Pen(W, H)
    fn(P, B, (f % n) / n, **kw)
    lay, glow = P.out()
    U = 3
    sk = P.skin_big
    if sk[..., 3].any():                                        # crust and the like: on the body only, fading out lower down
        body = img[..., 3] > 200
        yy = np.arange(H)[:, None] / U if False else np.arange(H)[:, None]
        fade = np.clip(1.0 - (yy - (B["y0"] + B["bh"] * 0.38)) / max(1, B["bh"] * 0.22), 0, 1)
        xx = np.arange(W)[None, :]
        face = (((xx - B["cx"]) / (B["bw"] * 0.3)) ** 2 + ((yy - (B["y0"] + B["bh"] * 0.42)) / (B["bh"] * 0.3)) ** 2) < 1   # leave its face clear
        sk = sk.copy(); sk[..., 3] = (sk[..., 3] * fade * body * ~face).astype(np.uint8)
        img = _over(img, sk)
    if id_ in CLIP_GLOW: glow[..., 3] = np.where(img[..., 3] > 200, glow[..., 3], 0)     # ooze stays on the body
    if id_ in FRONT: out = _over(img, lay)
    else: out = _over(lay, img) if False else _over(img, lay)
    return _over(out, glow)
