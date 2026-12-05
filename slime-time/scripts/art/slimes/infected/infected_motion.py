"""Dec 4 (Isaac: "glow purple and emanate a little bit of purple mist as they're going around"): an animated preview of
infected slimes with a purple glow round them and mist puffing off as they hop. Concept only.
  python3 -I infected_motion.py <game folder> <out.gif>"""
import sys, math
sys.path.insert(0, __import__("os").path.dirname(__file__))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import infected_concepts as I

def frames(game, name, n):
    im = Image.open("%s/assets/sprites/atlases-slimes/%s.png" % (game, name)).convert("RGBA")
    w = im.size[1] // 2; return [np.array(im.crop((i * (w + 1), 0, i * (w + 1) + w, w))).astype(float) for i in range(n)]

def glow_mist(f, t, seed, puffs):
    """a soft purple glow hugging the body, and mist puffs that rise, spread and fade"""
    sc = f.shape[0] / 64.0; P = int(14 * sc); f = np.pad(f, ((P, 2), (P, P), (0, 0)))
    H, W = f.shape[:2]; out = np.zeros((H, W, 4))
    m = f[..., 3] > 128
    halo = ndi.gaussian_filter(m.astype(float), 3.5 * sc) * (0.8 + 0.2 * math.sin(t * 2 * math.pi * 2))
    halo = np.floor(np.clip(halo * 2.2, 0, 1) * 5) / 5 * (~m)
    out[..., :3] = I.VIR; out[..., 3] = halo * 150
    # mist: each puff born at the body's edge, drifts up and out, grows and fades over its life
    ys, xs = np.nonzero(m); top, bot, l, r = ys.min(), ys.max(), xs.min(), xs.max()
    YY, XX = np.mgrid[0:H, 0:W]
    for (ph, side, h0, dx) in puffs:
        u = (t + ph) % 1.0
        x = (l + r) / 2 + side * (r - l) * 0.45 + dx * u * 10 * sc
        y = top + (bot - top) * h0 - u * 18 * sc
        rad = (1.6 + 3.2 * u) * sc; a = math.sin(u * math.pi) * 0.5
        g = np.exp(-((XX - x) ** 2 + (YY - y) ** 2) / (2 * rad * rad)) * a
        g = np.floor(g * 6) / 6                                     # stepped, to stay pixel-art
        out[..., :3] = out[..., :3] * (1 - g[..., None] * 0.3) + np.array((200, 140, 235)) * g[..., None] * 0.3
        out[..., 3] = np.maximum(out[..., 3], g * 255)
    # body on top
    a = f[..., 3:4] / 255.0
    rgb = f[..., :3] * a + out[..., :3] * (1 - a); al = np.maximum(f[..., 3], out[..., 3])
    return np.dstack([rgb, al])

def main(game, out):
    picks = [("plub", "glowvein"), ("zima", "rotter"), ("nimb2", "sprouted"), ("bel", "split"), ("plubar", "pustule"), ("zimar", "melting")]
    N = 16; S = 3; rows = []
    rng = np.random.default_rng(7)
    for j, (b, st) in enumerate(picks):
        fr = frames(game, b, N)
        puffs = [(rng.random(), rng.choice([-1, 1]) * rng.uniform(0.3, 1.0), rng.uniform(0.2, 0.7), rng.uniform(-1, 1)) for k in range(6)]
        seq = []
        for i, f in enumerate(fr):
            z = I.zombify(f, st, 2000 + j)                            # same seed every frame: the marks stay put
            seq.append(glow_mist(z, i / N, j, puffs))
        rows.append(seq)
    # layout: 3 small on top, giants below, each drawn at its own size
    tiles = []
    for seq in rows:
        z = S if seq[0].shape[0] < 100 else 1
        tiles.append([Image.fromarray(np.clip(f, 0, 255).astype(np.uint8)).resize((f.shape[1] * z, f.shape[0] * z), Image.NEAREST) for f in seq])
    gifs = []
    for i in range(N):
        canvas = Image.new("RGBA", (230 * 4 + 40, 240 * 2 + 40), (32, 40, 30, 255))
        for k, t in enumerate(tiles[:4]): canvas.alpha_composite(t[i], (10 + k * 232, 10))
        for k, t in enumerate(tiles[4:]): canvas.alpha_composite(t[i], (150 + k * 340, 250))
        gifs.append(canvas.convert("RGB").quantize(colors=200, dither=0))
    gifs[0].save(out, save_all=True, append_images=gifs[1:], duration=70, loop=0, disposal=2)
    gifs[0].convert("RGB").save(out.replace(".gif", ".png"))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
