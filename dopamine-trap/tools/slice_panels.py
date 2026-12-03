"""Slice 2x2 storyboard grids into 32 clean full-bleed panels.

Usage: python3 slice_panels.py <upload_dir> <out_dir>
Scene order -> source file prefix is fixed below (matched by content).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

SCENES = ["9b9adc7c", "613954bb", "77c558c5", "f9f73c66",
          "e33d3659", "5094ff05", "9ed11517", "e4f0a73c"]
BORDER = np.array([13, 15, 20])  # #0D0F14
OUT_W, OUT_H = 720, 1280


def is_border_line(px):
    """A line is border if nearly all pixels are close to the border colour."""
    d = np.abs(px.astype(int) - BORDER).sum(axis=-1)
    return (d < 28).mean() > 0.92


def find_gutter(a, axis, lo, hi):
    """Return (start, end) of the gutter band between lo..hi along axis."""
    idx = []
    for i in range(lo, hi):
        line = a[:, i] if axis == 1 else a[i, :]
        if is_border_line(line):
            idx.append(i)
    if not idx:
        mid = (lo + hi) // 2
        return mid - 3, mid + 3
    # take the longest contiguous run nearest the centre
    runs, cur = [], [idx[0]]
    for i in idx[1:]:
        if i == cur[-1] + 1:
            cur.append(i)
        else:
            runs.append(cur); cur = [i]
    runs.append(cur)
    c = (lo + hi) / 2
    runs.sort(key=lambda r: (abs((r[0] + r[-1]) / 2 - c) > 25, -len(r)))
    r = runs[0]
    return r[0], r[-1]


def outer(a, axis, from_end, limit=30):
    n = a.shape[1] if axis == 1 else a.shape[0]
    k = 0
    for j in range(limit):
        i = n - 1 - j if from_end else j
        line = a[:, i] if axis == 1 else a[i, :]
        if is_border_line(line):
            k = j + 1
        else:
            break
    return k


def main(src, dst):
    for s, pref in enumerate(SCENES, 1):
        im = Image.open(f"{src}/{pref}-image.jpg").convert("RGB")
        a = np.asarray(im)
        h, w, _ = a.shape
        # gutters searched separately per half so a dark panel cannot fake one
        vx0, vx1 = find_gutter(a, 1, int(w * .44), int(w * .56))
        hy0, hy1 = find_gutter(a, 0, int(h * .44), int(h * .56))
        L, R = outer(a, 1, False), outer(a, 1, True)
        T, B = outer(a, 0, False), outer(a, 0, True)
        pad = 4
        boxes = [
            (L + pad, T + pad, vx0 - pad, hy0 - pad),
            (vx1 + 1 + pad, T + pad, w - R - pad, hy0 - pad),
            (L + pad, hy1 + 1 + pad, vx0 - pad, h - B - pad),
            (vx1 + 1 + pad, hy1 + 1 + pad, w - R - pad, h - B - pad),
        ]
        print(f"scene{s} {pref} v=({vx0},{vx1}) h=({hy0},{hy1}) LRTB={L},{R},{T},{B}")
        for p, box in enumerate(boxes, 1):
            c = im.crop(box)
            # cover-fit to 9:16
            cw, ch = c.size
            tr = OUT_W / OUT_H
            if cw / ch > tr:
                nw = int(ch * tr); x = (cw - nw) // 2; c = c.crop((x, 0, x + nw, ch))
            else:
                nh = int(cw / tr); y = (ch - nh) // 2; c = c.crop((0, y, cw, y + nh))
            c = c.resize((OUT_W, OUT_H), Image.LANCZOS)
            c = c.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
            c.save(f"{dst}/s{s}p{p}.jpg", quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
