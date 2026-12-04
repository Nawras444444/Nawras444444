# Slice uploaded 2x2 scene grids and 2x3 prop grids into individual assets.
import sys, numpy as np
from PIL import Image
U = sys.argv[1]
scenes = ['809c0433','4eb39b29','8aeb274e','7560efb0','a4658db5','4261c268']  # grids 1..6
props = ['434f315a','026dd3f2','ae3ce1cb','150fa85f']                          # grids 1..4

def trim(a):
    """Shrink box while edge row/col is flat (border/margin): low std-dev."""
    g = a.mean(axis=2)
    t, b, l, r = 0, g.shape[0], 0, g.shape[1]
    flat = lambda v: v.std() < 18
    while b - t > 50 and flat(g[t, l:r]): t += 1
    while b - t > 50 and flat(g[b-1, l:r]): b -= 1
    while r - l > 50 and flat(g[t:b, l]): l += 1
    while r - l > 50 and flat(g[t:b, r-1]): r -= 1
    i = 3  # inset past anti-aliased ink edge
    return a[t+i:b-i, l+i:r-i]

n = 1
for k, gid in enumerate(scenes):
    a = np.asarray(Image.open(f'{U}/{gid}-image.jpg').convert('RGB'))
    H, W = a.shape[:2]
    for row in range(2):
        for col in range(2):
            q = trim(a[row*H//2:(row+1)*H//2, col*W//2:(col+1)*W//2])
            Image.fromarray(q).save(f'assets/scenes/s{n:02d}.jpg', quality=92); print('s', n, q.shape); n += 1
n = 1
for gid in props:
    a = np.asarray(Image.open(f'{U}/{gid}-image.jpg').convert('RGB'))
    H, W = a.shape[:2]
    for row in range(3):
        for col in range(2):
            q = a[row*H//3:(row+1)*H//3, col*W//2:(col+1)*W//2]
            Image.fromarray(q).save(f'assets/props/p{n:02d}.jpg', quality=92); print('p', n, q.shape); n += 1
