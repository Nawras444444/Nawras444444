# Detect inner rect of each 2x2 panel (excluding white margins + black frame lines) and the first content row.
import numpy as np, json, sys
from PIL import Image
def edge(prof, idxs):
    # walk inward over margin/border rows; stop at the first row after the last dark line within 45px
    last = None
    for k, i in enumerate(idxs[:45]):
        if prof[i] > 0.85: last = k
    return (last + 3) if last is not None else 2
out = {}
for n in range(1, 8):
    g = np.asarray(Image.open(f'assets/img{n}.jpg').convert('L')).astype(float)
    H, W = g.shape; dark = g < 90
    rects = []
    for qy in (0, 1):
        for qx in (0, 1):
            x0, x1 = qx * W // 2, (qx + 1) * W // 2; y0, y1 = qy * H // 2, (qy + 1) * H // 2
            rows = dark[y0:y1, x0:x1].mean(1); cols = dark[y0:y1, x0:x1].mean(0)
            t = edge(rows, list(range(len(rows)))); b = edge(rows, list(range(len(rows) - 1, -1, -1)))
            l = edge(cols, list(range(len(cols)))); r = edge(cols, list(range(len(cols) - 1, -1, -1)))
            X0, Y0, X1, Y1 = x0 + l, y0 + t, x1 - r, y1 - b
            sub = g[Y0:Y1, X0:X1]
            nonwhite = (sub < 225).mean(1)
            top = int(np.argmax(nonwhite > 0.02)) / (Y1 - Y0)
            rects.append([X0, Y0, X1, Y1, round(top, 3)])
    out[n] = rects
    print(n, rects)
json.dump(out, open('assets/panels.json', 'w'))
