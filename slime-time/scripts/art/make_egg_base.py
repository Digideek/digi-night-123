#!/usr/bin/env python3
"""Draws the plain egg every shell is painted on, from nothing: an original outline (pointed top, full
bottom), three flat tones lit from the upper left, a glint. make_eggs.py paints each line's egg on it.

    python3 scripts/art/make_egg_base.py      # writes scripts/art/egg_base.png, then run make_eggs.py
"""
import math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, '..', '..', 'assets', 'sprites', 'frames', 'eggs')
W, H = 24, 29
def half(y):                      # half-width of the egg at row y (rows 1..27)
    t = (y - 1) / 26.0
    if t < 0 or t > 1: return -1
    return 10.6 * (math.sin(math.pi * t) ** 0.62) * (0.66 + 0.40 * t) * (1.0 if t < 0.82 else 1.0 - (t - 0.82) * 0.9)
def base():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load(); inside = set()
    for y in range(H):
        hw = half(y)
        for x in range(W):
            if hw > 0 and abs(x + 0.5 - 12) <= hw: inside.add((x, y))
    for (x, y) in inside:
        edge = any((x + dx, y + dy) not in inside for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge: px[x, y] = (24, 24, 24, 255); continue
        d = math.hypot((x - 8.5) / 11.0, (y - 9.0) / 15.0)
        px[x, y] = (255, 120, 110, 255) if d < 0.36 else ((255, 33, 33, 255) if d < 1.0 else (189, 16, 24, 255))
    for (x, y) in ((8, 6), (7, 7), (7, 8)): px[x, y] = (255, 196, 190, 255)        # the glint
    return im
def main():
    base().save(os.path.join(HERE, 'egg_base.png'))
    print('wrote scripts/art/egg_base.png; now run make_eggs.py')
if __name__ == '__main__': main()
