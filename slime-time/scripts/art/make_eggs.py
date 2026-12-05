#!/usr/bin/env python3
"""Draws the eggs: one for each starter line, as many eggs as there are Sprouts.

The egg's outline and shading come from the plain egg drawn by make_egg_base.py
(scripts/art/egg_base.png); one pattern per line is painted over it
in the line's colours and then shaded the same way, so the new eggs sit
exactly where the old ones did.

Patterns: polka dots, big spots, wavy stripes, zigzag band, flames, stars,
patches, diagonal sash, diamonds, and a two-tone cracked-shell look.

    python3 scripts/art/make_eggs.py            # writes egg_08_p0..9 (fire starter line) and egg_09_p0..9 (ice starter line)
    python3 scripts/art/make_eggs.py sheet.png  # also writes a preview sheet
"""
import math, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, '..', '..', 'assets', 'sprites', 'frames', 'eggs')

def rgb(h):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
def lum(c): return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]

def tri(x, period):
    """Triangle wave 0..1."""
    f = (x % period) / period
    return 1 - abs(2 * f - 1)

def p_dots(x, y):
    yy = y // 6; xx = x + (3 if yy % 2 else 0)
    return ((xx % 7) - 3) ** 2 + ((y % 6) - 3) ** 2 <= 3
def p_spots(x, y):
    return any((x - cx) ** 2 + (y - cy) ** 2 <= r * r for cx, cy, r in ((8, 9, 4), (17, 14, 4.5), (9, 21, 3.6), (18, 24, 2.6), (16, 5, 2.2)))
def p_stripes(x, y): return ((y + math.sin(x / 3.0) * 1.5) % 7) < 3
def p_zigzag(x, y):
    mid = 12 + tri(x, 8) * 5
    return mid <= y < mid + 4 or (mid + 9 <= y < mid + 11)
def p_flames(x, y): return y > 21 - tri(x + 2, 7) * 8 or y > 24
def p_stars(x, y):
    for cx, cy, r in ((8, 10, 3), (16, 17, 4), (9, 23, 2), (17, 7, 2)):
        dx, dy = abs(x - cx), abs(y - cy)
        if (dx == 0 and dy <= r) or (dy == 0 and dx <= r) or (dx == dy and dx <= r // 2) or dx + dy <= 1: return True
    return False
def p_patches(x, y):
    return any(((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 for cx, cy, a, b in ((6, 10, 5, 4), (18, 8, 4, 3), (16, 19, 6, 4), (7, 23, 4, 3)))
def p_sash(x, y): return 9 <= (x + y) % 16 < 14 or (x + y) % 16 == 6
def p_diamonds(x, y): return abs((x % 8) - 4) + abs((y % 8) - 4) <= 2
def p_cracked(x, y):
    edge = 14 + tri(x, 6) * 4
    return y >= edge

PATTERNS = [('dots', p_dots), ('spots', p_spots), ('stripes', p_stripes), ('zigzag', p_zigzag), ('flames', p_flames),
            ('stars', p_stars), ('patches', p_patches), ('sash', p_sash), ('diamonds', p_diamonds), ('cracked', p_cracked)]

LINES = {
    'egg_08': [('#f6ecd0', '#f08a28'), ('#f08a28', '#fff0c0'), ('#f8d848', '#e84a2a'), ('#f6ecd0', '#e84a2a'), ('#e86a28', '#f8d848')],   # fire starter: warm
    'egg_09': [('#eef4ff', '#4aa7ff'), ('#4aa7ff', '#eef4ff'), ('#bfe0ff', '#2a4a9a'), ('#eef4ff', '#7a6ae0'), ('#3a6ad8', '#bfe8ff')],   # ice starter: cool
}

# Every other Seedling gets an egg in its own colours, read off its sprite: the
# colour it mostly is, the strongest colour that differs from that, and a
# pale tint of the first for the shell.
BABIES = ['morbi', 'blimi', 'lumi', 'pomi', 'mubi', 'geli', 'bolbi', 'whimi', 'zimi', 'brimi',
          'slumi', 'porbi', 'meli', 'lombi', 'beli', 'flumi', 'embi', 'pumi', 'marbi', 'luli', 'plubi_mg', 'zimi_tx']

def fname(frame): return frame

def hexof(c): return '#%02x%02x%02x' % (max(0, min(255, int(c[0]))), max(0, min(255, int(c[1]))), max(0, min(255, int(c[2]))))
def toward(c, d, f): return tuple(c[i] + (d[i] - c[i]) * f for i in range(3))
def sat(c): return max(c) - min(c)

def palette_of(seedling):
    path = os.path.join(HERE, '..', '..', 'assets', 'sprites', 'atlases-slimes', seedling + '.png')
    im = Image.open(path).convert('RGBA'); im.thumbnail((256, 256), Image.NEAREST); px = im.load(); w, h = im.size
    bins = {}
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 200 or lum((r, g, b)) < 55: continue                       # skip outline
            k = (r // 28, g // 28, b // 28); e = bins.setdefault(k, [0, 0, 0, 0])
            e[0] += r; e[1] += g; e[2] += b; e[3] += 1
    cols = sorted(([v[0] / v[3], v[1] / v[3], v[2] / v[3], v[3]] for v in bins.values()), key=lambda v: -v[3])
    main = tuple(cols[0][:3]); total = sum(v[3] for v in cols)
    accent = None; best = 0
    for v in cols[1:]:
        c = tuple(v[:3]); d = sum((c[i] - main[i]) ** 2 for i in range(3)) ** 0.5
        score = (v[3] / total) * (d / 120.0) * (0.5 + sat(c) / 160.0)
        if d > 70 and v[3] / total > 0.02 and score > best: best = score; accent = c
    if lum(main) > 215: main = toward(main, (150, 170, 210), 0.35)             # a white Slime still needs a visible shell colour
    if lum(main) < 60: main = toward(main, (255, 255, 255), 0.18)
    if accent is None: accent = toward(main, (255, 255, 255), 0.55) if lum(main) < 150 else toward(main, (40, 40, 80), 0.45)
    # shells need a colour that reads against a pale egg: richer, and no lighter than mid-tone
    def rich(c, k=1.6):
        m = sum(c) / 3.0
        return tuple(max(0, min(255, m + (v - m) * k)) for v in c)
    main = rich(main)
    while lum(main) > 150: main = toward(main, tuple(v * 0.45 for v in rich(main, 1.3)), 0.25)
    accent = rich(accent, 1.3)
    if abs(lum(accent) - lum(main)) < 45: accent = toward(accent, (255, 255, 255), 0.5) if lum(main) < 110 else toward(accent, (30, 25, 60), 0.5)
    pale = toward(main, (255, 250, 238), 0.86)
    if lum(pale) - lum(main) < 40: pale = toward(pale, (255, 255, 255), 0.6)
    deep = toward(main, (20, 20, 50), 0.4)
    return [(hexof(pale), hexof(main)), (hexof(main), hexof(pale)), (hexof(pale), hexof(accent)), (hexof(main), hexof(accent)), (hexof(accent), hexof(pale)), (hexof(pale), hexof(deep))]

for _b in BABIES:
    try: LINES['egg_' + _b] = palette_of(_b)
    except Exception as _e: print('no sprite for', _b, _e)

def template():
    im = Image.open(os.path.join(HERE, 'egg_base.png')).convert('RGBA'); px = im.load(); w, h = im.size
    inside = [px[x, y] for y in range(h) for x in range(w) if px[x, y][3] and lum(px[x, y]) > 60]
    inside.sort(key=lum); base = lum(inside[len(inside) // 2])
    return im, base

def paint(tpl, base_l, basec, patc, fn, crack=False):
    w, h = tpl.size; src = tpl.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = out.load()
    for y in range(h):
        for x in range(w):
            c = src[x, y]
            if not c[3]: continue
            l = lum(c)
            col = patc if fn(x, y) else basec
            if l <= 60:                                  # the outline: a dark shade of whatever it wraps
                o[x, y] = (int(col[0] * 0.24 + 14), int(col[1] * 0.22 + 10), int(col[2] * 0.26 + 20), 255); continue
            f = max(0.6, min(1.3, l / base_l))
            if f > 1: o[x, y] = tuple(int(v + (255 - v) * (f - 1) * 1.6) for v in col) + (255,)
            else: o[x, y] = tuple(int(v * (0.35 + 0.65 * f)) for v in col) + (255,)
    if crack:                                            # a thin dark line where the two halves meet
        for x in range(w):
            y = int(14 + tri(x, 6) * 4)
            if 0 <= y < h and src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = (40, 30, 40, 255)
    return out

def wheel(frames):
    """A colour of its own for every egg (Isaac, Dec 1: "more distinct colour"): the hues are spread evenly round the
    colour wheel, the fire starter keeps an orange and the ice starter a blue, and neighbours in the list sit far apart.
    Even eggs are a pale shell with a vivid pattern, odd ones a vivid shell with a pale pattern."""
    import colorsys
    n = len(frames); hues = [k * 360.0 / n for k in range(n)]; out = {}; free = list(range(n))
    def take(frame, want):
        k = min(free, key=lambda j: min(abs(hues[j] - want), 360 - abs(hues[j] - want))); free.remove(k); out[frame] = k
    if 'egg_08' in frames: take('egg_08', 28)
    if 'egg_09' in frames: take('egg_09', 214)
    order = [(j * 7) % n for j in range(n)]
    for f in frames:
        if f in out: continue
        k = next(j for j in order if j in free); free.remove(k); out[f] = k
    pal = {}
    for i, f in enumerate(frames):
        h = hues[out[f]] / 360.0
        vivid = tuple(int(v * 255) for v in colorsys.hls_to_rgb(h, 0.50 if 0.12 < h < 0.2 or 0.45 < h < 0.55 else 0.56, 0.86))
        pale = tuple(int(v * 255) for v in colorsys.hls_to_rgb(h, 0.93, 0.70))
        deep = tuple(int(v * 255) for v in colorsys.hls_to_rgb(h, 0.34, 0.80))
        pal[f] = [(pale, vivid), (vivid, pale), (pale, deep)][i % 3] if f not in ('egg_08', 'egg_09') else (pale, vivid)
    return pal

# ---- Dec 2 (Isaac: "make them somewhat reflect what they are going to be"): an egg now shows its element. ----
# Which element each egg's slime is (its Knight; the same table the Clear Slime chooses from, egg-lines.js CLEAR.pool).
ELEMENT_OF = {"egg_08": "fire", "egg_morbi": "fire", "egg_pomi": "fire", "egg_09": "ice", "egg_beli": "earth", "egg_embi": "earth",
              "egg_geli": "earth", "egg_marbi": "earth", "egg_slumi": "earth", "egg_whimi": "earth", "egg_blimi": "lightning",
              "egg_luli": "lightning", "egg_lumi": "lightning", "egg_bolbi": "wind", "egg_lombi": "wind", "egg_porbi": "wind",
              "egg_brimi": "light", "egg_flumi": "light", "egg_meli": "light", "egg_pumi": "light", "egg_mubi": "dark", "egg_zimi": "water",
              "egg_plubi_mg": "magma", "egg_zimi_tx": "poison"}      # Dec 2: the Magma and Poison Eggs (js/branches.js)
def p_waves(x, y): return ((y + math.sin(x / 2.2) * 2.2) % 8) < 3 and y > 7
def p_drops(x, y):
    for cx, cy in ((7, 11), (16, 8), (12, 18), (18, 21), (7, 22)):
        dx, dy = x - cx, y - cy
        if dx * dx + dy * dy <= 4 or (dy < 0 and dy >= -3 and abs(dx) <= (3 + dy) // 2): return True
    return False
def p_frost(x, y):                # ice: a jagged cap of frost with crystals under it
    if y < 9 + tri(x + 1, 5) * 4: return True
    for cx, cy in ((8, 18), (16, 21), (13, 14)):
        dx, dy = abs(x - cx), abs(y - cy)
        if (dx == 0 and dy <= 2) or (dy == 0 and dx <= 2) or (dx == dy and dx <= 1): return True
    return False
def p_swirl(x, y):                # wind: curling gusts
    for cx, cy, r in ((9, 11, 4.5), (15, 20, 5.0)):
        dx, dy = x - cx, y - cy; d = math.hypot(dx, dy); a = math.atan2(dy, dx)
        if abs(d - (1.2 + (a % (2 * math.pi)) * r / (2 * math.pi))) < 0.8 and d <= r: return True
    return ((y + x // 3) % 9 == 0) and 4 < x < 20
def p_bolt(x, y):                 # lightning: one fat bolt down the shell, and a small one
    for ox, oy, s in ((0, 0, 1.0), (7, 9, 0.6)):
        yy = (y - 4 - oy) / s
        if 0 <= yy < 20:
            cxs = 14 - yy * 0.45 if yy < 9 else (16.5 - (yy - 9) * 0.55 if yy < 20 else 0)
            if abs(x - ox - cxs) <= (2.2 if yy < 9 or yy > 11 else 3.4) * s: return True
    return False
def p_rays(x, y):                 # light: a sun low on the shell with rays
    dx, dy = x - 12, y - 20; d = math.hypot(dx, dy)
    if d <= 4.2: return True
    a = math.atan2(dy, dx)
    return 5.5 < d < 13 and dy < 2 and (a * 5 / math.pi) % 1 < 0.42
def p_moons(x, y):                # dark: crescents and specks
    for cx, cy, r in ((9, 11, 4), (16, 21, 3.2)):
        if math.hypot(x - cx, y - cy) <= r and math.hypot(x - cx - 1.8, y - cy - 1.2) > r * 0.86: return True
    return (x * 7 + y * 13) % 31 == 0
def p_rocks(x, y):                # earth: stacked stones along the bottom, a leaf sprig above
    if y > 19 and ((x + (3 if (y // 4) % 2 else 0)) % 7 != 0) and (y % 4 != 3): return True
    return any(((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 for cx, cy, a, b in ((9, 11, 3.2, 1.8), (15, 9, 3.0, 1.6), (12, 15, 2.6, 1.5)))
# pale shell, vivid mark, deep mark; and the motifs an element's eggs take turns with
ELEMENT_LOOK = {
    "fire":      dict(h=18,  motifs=[p_flames, p_spots, p_zigzag]),
    "water":     dict(h=212, motifs=[p_waves, p_drops]),
    "ice":       dict(h=195, motifs=[p_frost, p_diamonds], light=0.66),
    "wind":      dict(h=62,  motifs=[p_swirl, p_sash, p_stripes], light=0.50),
    "earth":     dict(h=72,  motifs=[p_rocks, p_patches, p_dots, p_spots, p_cracked, p_zigzag], sat=0.55, light=0.42, spread=13),
    "lightning": dict(h=272, motifs=[p_bolt, p_zigzag, p_stars], accent=52),
    "light":     dict(h=46,  motifs=[p_rays, p_stars, p_diamonds, p_dots], light=0.58, pale=0.95),
    "dark":      dict(h=285, motifs=[p_moons], dark=True, accent=312),
    "magma":     dict(h=12,  motifs=[p_zigzag], dark=True, accent=26),            # a dark crust, glowing seams
    "poison":    dict(h=92,  motifs=[p_spots], accent=285, light=0.46),            # sickly green, purple spots
}
def element_palette(el, k, n):
    """shell and mark colours for the k-th of n eggs of an element: the same family, a shade apart"""
    import colorsys
    L = ELEMENT_LOOK[el]; sp = L.get("spread", 9)
    hue = (L["h"] + (k - (n - 1) / 2.0) * (sp if n > 1 else 0)) % 360 / 360.0
    def hls(h, l, s): return tuple(int(v * 255) for v in colorsys.hls_to_rgb(h, l, s))
    vivid = hls(hue, L.get("light", 0.54), L.get("sat", 0.86)); pale = hls(hue, L.get("pale", 0.92), 0.72); deep = hls(hue, 0.40, 0.85)
    if "accent" in L: mark = hls(L["accent"] / 360.0, 0.60, 0.95)
    else: mark = None
    if L.get("dark"): return (hls(hue, 0.20, 0.55), mark or pale)                 # a dark shell with glowing marks
    if mark: return (vivid, mark) if k % 2 == 0 else (pale, vivid)
    return [(pale, vivid), (vivid, pale), (pale, deep)][k % 3]

def clear_egg(tpl, base_l):
    """The Clear Egg: a see-through shell, and the shadow of the slime curled up inside it."""
    w, h = tpl.size; src = tpl.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = out.load()
    for y in range(h):
        for x in range(w):
            c = src[x, y]
            if not c[3]: continue
            l = lum(c)
            if l <= 60: o[x, y] = (96, 112, 138, 235); continue                    # the rim: solid, cool grey
            f = l / base_l
            if f > 1.25: o[x, y] = (255, 255, 255, 230)                             # the glint
            elif f > 1.02: o[x, y] = (236, 244, 252, 150)                            # the lit side
            elif f > 0.8: o[x, y] = (206, 222, 240, 105)                            # the glass
            else: o[x, y] = (150, 172, 202, 140)                                    # its shaded edge
            # the slime inside: a low dome sitting toward the bottom, darker in its middle
            dx = (x + 0.5 - 12) / 6.2; dy = (y + 0.5 - 19.5) / 5.0
            if y <= 23 and dx * dx + dy * dy <= 1 and y >= 14:
                o[x, y] = (52, 62, 86, 185) if dx * dx + dy * dy <= 0.45 else (70, 84, 112, 150)
    for (x, y) in ((9, 18), (10, 18), (14, 18), (15, 18)):                          # two eyes, just visible
        if o[x, y][3]: o[x, y] = (226, 236, 250, 220)
    for (x, y) in ((9, 18), (14, 18)): o[x, y] = (20, 24, 36, 235)
    return out

def metal_egg(tpl, base_l):
    """The Metal Egg (Dec 3, Isaac: "make it look metal... riveted together"): steel plates with a hard mirror
    shine, two seams round it lined with rivets, a seam down the bottom plate, and one thin run of rust."""
    w, h = tpl.size; src = tpl.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = out.load()
    STEEL = [(30, 33, 40), (50, 55, 65), (74, 80, 92), (102, 109, 122), (136, 143, 156), (176, 183, 196), (226, 232, 242)]
    inside = [(x, y) for y in range(h) for x in range(w) if src[x, y][3] and lum(src[x, y]) > 60]
    x0 = min(x for x, y in inside); x1 = max(x for x, y in inside); y0 = min(y for x, y in inside); y1 = max(y for x, y in inside)
    cx = (x0 + x1) / 2.0
    def seam_y(x, at): return at + int(round(1.6 * ((x - cx) / ((x1 - x0) / 2.0)) ** 2))     # bends round the shell
    for y in range(h):
        for x in range(w):
            c = src[x, y]
            if not c[3]: continue
            if lum(c) <= 60: o[x, y] = (16, 18, 24, 255); continue                   # the rim
            f = lum(c) / base_l; v = (y - y0) / float(y1 - y0); u = (x - cx) / ((x1 - x0) / 2.0)
            hz = 0.50 + 0.10 * u * u                                                 # a hard horizon, like chrome
            if v < hz: k = 3 + (f - 0.85) * 6 - 0.8 * u
            elif v < hz + 0.05: k = 1
            else: k = 1.6 + (f - 0.85) * 3 + 0.6 * (1 - abs(u))
            o[x, y] = STEEL[max(0, min(5, int(round(k))))] + (255,)
    for (x, y) in ((7, 6), (7, 7), (8, 5), (6, 8)):                                  # the glint
        if src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = STEEL[6] + (255,)
    for at in (10, 19):                                                              # plate seams, rivets along them
        for x in range(x0, x1 + 1):
            y = seam_y(x, at)
            if 0 <= y < h - 1 and src[x, y][3] and lum(src[x, y]) > 60:
                o[x, y] = STEEL[0] + (255,)
                if at == 10 and y > 0 and src[x, y - 1][3] and lum(src[x, y - 1]) > 60: o[x, y - 1] = STEEL[2] + (255,)    # the top seam is a deeper groove, or the shine hides it
                if src[x, y + 1][3] and lum(src[x, y + 1]) > 60: o[x, y + 1] = STEEL[5 if at == 10 else 4] + (255,)
        for x in range(x0 + 2, x1, 4):
            y = seam_y(x, at) - 2
            if src[x, y][3] and lum(src[x, y]) > 60 and src[x + 1, y + 1][3] and lum(src[x + 1, y + 1]) > 60:
                o[x, y] = STEEL[6] + (255,); o[x + 1, y + 1] = STEEL[0] + (255,)
    for y in range(seam_y(int(cx), 19) + 2, y1):                                     # a seam down the bottom plate
        if src[int(cx) + 3, y][3] and lum(src[int(cx) + 3, y]) > 60: o[int(cx) + 3, y] = STEEL[0] + (255,)
    rx = x1 - 6 + (x1 - 6 - x0) % 4 * 0                                              # rust from one rivet on the lit side
    for x in range(x0 + 2, x1, 4): rx = x if x < x1 - 4 else rx
    for j, col in enumerate(((176, 86, 32), (150, 70, 28), (122, 56, 24), (96, 44, 20))):
        y = seam_y(rx, 19) + 2 + j
        if src[rx, y][3] and lum(src[rx, y]) > 60: o[rx, y] = col + (255,)
    return out

def gold_egg(tpl, base_l):
    """The Gold Egg (Dec 3, Isaac: the Gold slime goes in). Polished gold, lit warm like the Goldies: a soft gold
    horizon, a crescent of shine up its lit side, a ruby set in it (Midas) with a coin's rim round it (Jackpot), and
    two sparkles."""
    w, h = tpl.size; src = tpl.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = out.load()
    G = [(70, 32, 6), (122, 64, 10), (176, 104, 18), (220, 146, 28), (244, 186, 46), (255, 216, 92), (255, 240, 170), (255, 255, 238)]
    inside = [(x, y) for y in range(h) for x in range(w) if src[x, y][3] and lum(src[x, y]) > 60]
    x0 = min(x for x, y in inside); x1 = max(x for x, y in inside); y0 = min(y for x, y in inside); y1 = max(y for x, y in inside)
    cx = (x0 + x1) / 2.0; cy = (y0 + y1) / 2.0
    for y in range(h):
        for x in range(w):
            c = src[x, y]
            if not c[3]: continue
            if lum(c) <= 60: o[x, y] = (60, 26, 4, 255); continue
            f = lum(c) / base_l; u = (x - cx) / ((x1 - x0) / 2.0); v = (y - y0) / float(y1 - y0)
            k = 3.2 + (f - 0.9) * 7 - 1.2 * u - 1.4 * max(0, v - 0.55) + (0.8 if v > 0.86 and abs(u) < 0.6 else 0)
            o[x, y] = G[max(1, min(6, int(round(k))))] + (255,)
    # the crescent shine up the lit side and the hot glint
    for k in range(7):
        x = int(round(x0 + 2.5 + 0.25 * abs(k - 3) ** 1.6)); y = y0 + 4 + k
        if src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = G[7] + (255,)
        if src[x + 1, y][3] and lum(src[x + 1, y]) > 60: o[x + 1, y] = G[6] + (255,)
    for (x, y) in ((int(cx) - 3, y0 + 3), (int(cx) - 2, y0 + 3), (int(cx) - 3, y0 + 4)):
        if src[x, y][3]: o[x, y] = (255, 255, 255, 255)
    # the ruby with a coin rim round it, in the middle of the shell
    ex, ey = int(cx), int(cy) + 2
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            d = dx * dx + dy * dy
            if 6 <= d <= 12: o[ex + dx, ey + dy] = G[2] + (255,)
            elif d <= 5: o[ex + dx, ey + dy] = ((210, 40, 64) if dx + dy > 0 else (238, 80, 100)) + (255,)
    o[ex - 1, ey - 1] = (255, 200, 210, 255)
    for dx in (-3, 3): o[ex + dx, ey - 2] = G[6] + (255,)
    # sparkles
    for (sx, sy) in ((x1 - 3, y0 + 6), (x0 + 3, y1 - 5)):
        for d in (-1, 0, 1):
            for (px, py) in ((sx + d, sy), (sx, sy + d)):
                if src[px, py][3] and lum(src[px, py]) > 60: o[px, py] = (255, 255, 238, 255)
    return out

def gummy_egg(tpl, base_l, col="pink"):
    """The Gummy Egg (Dec 3, Isaac: "a green gummy egg... or pink, but also like see through ish... something that gives
    it kind of a gummy shine"). A see-through gel shell, deeper in colour at its edge like a gumdrop, a wet shine down its
    lit side and a dot of light below, sugar flecks on top, and the little slime's core curled up inside, eyes showing."""
    w, h = tpl.size; src = tpl.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = out.load()
    P = {"pink": [(150, 30, 80), (230, 70, 130), (255, 120, 170), (255, 170, 205), (255, 225, 238)],
         "green": [(40, 110, 30), (90, 190, 60), (140, 230, 90), (190, 250, 150), (235, 255, 220)]}[col]
    inside = [(x, y) for y in range(h) for x in range(w) if src[x, y][3] and lum(src[x, y]) > 60]
    x0 = min(x for x, y in inside); x1 = max(x for x, y in inside); y0 = min(y for x, y in inside); y1 = max(y for x, y in inside)
    cx = (x0 + x1) / 2.0; cy = (y0 + y1) / 2.0
    for y in range(h):
        for x in range(w):
            c = src[x, y]
            if not c[3]: continue
            if lum(c) <= 60: o[x, y] = P[0] + (255,); continue                          # the rim: the gel at its deepest
            u = (x - cx) / ((x1 - x0) / 2.0); v = (y - cy) / ((y1 - y0) / 2.0); r = u * u + v * v
            f = lum(c) / base_l
            if r > 0.78: o[x, y] = P[1] + (215,)                                      # thick at the edge, like a gumdrop
            elif r > 0.6: o[x, y] = P[2] + (170,)
            elif f > 1.02: o[x, y] = P[3] + (125,)                                    # the lit side
            else: o[x, y] = P[2] + (115,)                                             # see-through middle
    # the core inside: a cocoa ball sitting low, with its two eyes
    for y in range(h):
        for x in range(w):
            dx = (x + 0.5 - cx - 0.5) / 4.0; dy = (y + 0.5 - (cy + 5)) / 3.4
            if o[x, y][3] and dx * dx + dy * dy <= 1:
                o[x, y] = ((96, 56, 50, 200) if dx * dx + dy * dy > 0.5 else (126, 80, 64, 190))
    ex = int(cx); ey = int(cy + 4)
    for (x, y) in ((ex - 1, ey), (ex + 2, ey)): o[x, y] = (255, 255, 255, 255)
    # the gummy shine: a long wet streak down the lit side, a small one beside it, and a bounce of light at the foot
    for k in range(6):
        x = int(round(x0 + 3 + k * 0.3)); y = y0 + 5 + k
        if src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = (255, 255, 255, 245)
        if k < 6 and src[x + 1, y][3] and lum(src[x + 1, y]) > 60: o[x + 1, y] = P[4] + (235,)
    for (x, y) in ((x0 + 8, y0 + 3), (x0 + 9, y0 + 3), (x0 + 10, y0 + 4)):
        if src[x, y][3]: o[x, y] = (255, 255, 255, 230)
    for (x, y) in ((x1 - 5, y1 - 4), (x1 - 4, y1 - 5), (x1 - 6, y1 - 3)):
        if src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = P[4] + (220,)
    # sugar flecks on top
    for (x, y) in ((int(cx) + 2, y0 + 2), (int(cx) + 5, y0 + 4), (int(cx) - 1, y0 + 2), (int(cx) + 7, y0 + 7), (int(cx) + 3, y0 + 6)):
        if src[x, y][3] and lum(src[x, y]) > 60: o[x, y] = (255, 255, 255, 255)
    return out

def main():
    tpl, base_l = template(); made = []
    # one egg per line. Its colour and its marks say which element hatches from it; eggs of one element are shades
    # of the same colour and take turns with that element's motifs, so no two are alike.
    frames = list(LINES.keys()); by = {}
    for f in frames: by.setdefault(ELEMENT_OF.get(f, "earth"), []).append(f)
    for frame in frames:
        el = ELEMENT_OF.get(frame, "earth"); k = by[el].index(frame); n = len(by[el]); fn = ELEMENT_LOOK[el]["motifs"][k % len(ELEMENT_LOOK[el]["motifs"])]
        b, p = element_palette(el, k, n)
        im = paint(tpl, base_l, b, p, fn, crack=(fn is p_cracked))
        im.save(os.path.join(DIR, '%s_p0.png' % fname(frame))); made.append(im)
        if frame in ('egg_08', 'egg_09'): im.save(os.path.join(DIR, frame + '.png'))    # what shows while a shell is still loading
    ce = clear_egg(tpl, base_l); ce.save(os.path.join(DIR, 'egg_clear_p0.png')); made.insert(0, ce)
    me = metal_egg(tpl, base_l); me.save(os.path.join(DIR, 'egg_metal_p0.png')); made.insert(1, me)
    go = gold_egg(tpl, base_l); go.save(os.path.join(DIR, 'egg_gold_p0.png')); made.insert(1, go)
    for gc in ("pink", "green"):
        ge = gummy_egg(tpl, base_l, gc); ge.save(os.path.join(DIR, 'egg_gummy%s_p0.png' % ("" if gc == "pink" else "_green"))); made.insert(2, ge)
    if len(sys.argv) > 1:
        Z = 4; w, h = tpl.size; cols = 12
        sheet = Image.new('RGBA', (cols * (w * Z + 8), ((len(made) + cols - 1) // cols) * (h * Z + 8)), (74, 120, 70, 255))
        for k, im in enumerate(made):
            big = im.resize((w * Z, h * Z), Image.NEAREST); sheet.alpha_composite(big, ((k % cols) * (w * Z + 8) + 4, (k // cols) * (h * Z + 8) + 4))
        sheet.save(sys.argv[1])
    print('wrote', len(made), 'eggs')

if __name__ == '__main__':
    main()
