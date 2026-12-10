# Detect each 2x2 grid's divider band and crop the four panels at native size.
import sys, os
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
order = ['ec664100','e61cb6d5','5902263c','f61f29d6','5f96e975','932304fb','8e5f7726','4a41f139']
os.makedirs(out, exist_ok=True)
def band(prof, lo, hi, thr=24):
    mid = lo + int(np.argmin(prof[lo:hi]))
    a = mid
    while a > 0 and prof[a-1] < thr: a -= 1
    b = mid
    while b < len(prof)-1 and prof[b+1] < thr: b += 1
    return a, b
def edge(prof, thr=24):
    a = 0
    while prof[a] < thr: a += 1
    b = len(prof)-1
    while prof[b] < thr: b -= 1
    return a, b
for s, key in enumerate(order, 1):
    im = Image.open(os.path.join(src, key + '-image.png')).convert('RGB')
    g = np.asarray(im.convert('L')).astype(float)
    h, w = g.shape
    col, row = g.mean(0), g.mean(1)
    ca, cb = band(col, int(w*.4), int(w*.6)); ra, rb = band(row, int(h*.4), int(h*.6))
    l, r = edge(col); t, b = edge(row)
    pad = 3  # trim anti-aliased edge of the divider
    boxes = [(l, t, ca-pad, ra-pad), (cb+1+pad, t, r+1, ra-pad), (l, rb+1+pad, ca-pad, b+1), (cb+1+pad, rb+1+pad, r+1, b+1)]
    for p, bx in enumerate(boxes, 1):
        im.crop(bx).save(os.path.join(out, f's{s}p{p}.png'))
    print(key, 'S%d' % s, 'col band', ca, cb, 'row band', ra, rb, 'edges', l, r, t, b, [ (bx[2]-bx[0], bx[3]-bx[1]) for bx in boxes])
