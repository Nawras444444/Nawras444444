# Slice each 2x2 board into 4 full-screen quarters, upscale, and clean baked labels.
# Usage: python3 prep.py   (reads src/s1..s8.jpg, writes q/sNqM.jpg)
import numpy as np
from PIL import Image, ImageFilter

QW = 1080  # quarter output width; height follows source aspect (~1942)


def fill_rows(a, y0, y1, xl, xr, noise=1.6, rng=np.random.default_rng(7), color=None):
    """Fill rows y0..y1 between per-row bounds xl[y]..xr[y] by interpolating
    the colours sampled just outside each side (inpaint-lite for flat backgrounds)."""
    H, W, _ = a.shape
    ys = np.arange(y0, y1)
    L, R = [], []
    for i, y in enumerate(ys):
        l, r = int(xl[i]), int(xr[i])
        rs = slice(max(0, y - 2), min(H, y + 3))
        L.append(np.median(a[rs, max(0, l - 16):l - 4].reshape(-1, 3), 0) if l - 4 > 0 else None)
        R.append(np.median(a[rs, r + 4:min(W, r + 16)].reshape(-1, 3), 0) if r + 4 < W else None)
    if color is not None:
        L = R = [np.array(color, float)] * len(ys)
    L = [x if x is not None else y for x, y in zip(L, R)]
    R = [x if x is not None else y for x, y in zip(R, L)]
    L, R = np.array(L, float), np.array(R, float)
    k = np.ones(25) / 25  # smooth sampled colours along y to avoid streaks
    L = np.stack([np.convolve(np.pad(L[:, c], 12, mode='edge'), k, 'valid') for c in range(3)], 1)
    R = np.stack([np.convolve(np.pad(R[:, c], 12, mode='edge'), k, 'valid') for c in range(3)], 1)
    out = a.copy()
    mask = np.zeros((H, W), np.uint8)
    for i, y in enumerate(ys):
        l, r = int(xl[i]), int(xr[i])
        t = np.linspace(0, 1, r - l)[:, None]
        out[y, l:r] = L[i] * (1 - t) + R[i] * t + rng.normal(0, noise, (r - l, 3))
        mask[y, l:r] = 255
    m = np.asarray(Image.fromarray(mask).filter(ImageFilter.GaussianBlur(3)), float)[..., None] / 255
    return a * (1 - m) + out * m


def rect(a, x0, y0, x1, y1):
    n = y1 - y0
    return fill_rows(a, y0, y1, [x0] * n, [x1] * n)


# baked labels / garbled text to remove, in upscaled quarter coords
RECTS = {
    's1q1': [(35, 35, 185, 185)],
    's1q2': [(35, 35, 185, 185)],
    's1q3': [(35, 35, 185, 185)],
    's1q4': [(35, 35, 185, 185)],
    's2q3': [(1015, 0, 1080, 70)],
    's3q1': [(30, 55, 210, 185)],
    's3q2': [(30, 55, 225, 185)],
    's3q3': [(30, 30, 215, 160), (30, 1760, 215, 1900)],
    's3q4': [(30, 40, 205, 160), (30, 1770, 205, 1900), (140, 870, 945, 1455)],
    's4q1': [(860, 55, 1035, 225), (875, 1740, 1035, 1900), (15, 45, 180, 220)],
    's4q2': [(860, 55, 1035, 225), (875, 1740, 1035, 1900), (15, 45, 180, 220)],
    's4q3': [(860, 45, 1035, 215), (880, 1735, 1035, 1900), (15, 45, 180, 220)],
    's4q4': [(865, 35, 1040, 205), (885, 1740, 1040, 1900), (15, 45, 180, 220)],
    's7q4': [(760, 1140, 940, 1212), (860, 1415, 948, 1497), (130, 1665, 260, 1735), (965, 40, 1045, 238)],
    's8q2': [(60, 80, 285, 305)],
    's8q4': [(60, 1700, 365, 1892), (845, 55, 1015, 235)],
}


def s8q4_text(a):
    # remove the baked headline right of the diagonal coral band
    H, W, _ = a.shape
    coral = (a[..., 0] > 200) & (a[..., 1] < 120) & (a[..., 2] < 120)

    def edge(y):
        xs = np.where(coral[y, :420])[0]
        return xs.max() if len(xs) else 0
    e0, e1 = edge(640), edge(1300)
    y0, y1 = 660, 1270
    ys = np.arange(y0, y1)
    xl = [int(e0 + (e1 - e0) * (y - 640) / 660) + 10 for y in ys]
    return fill_rows(a, y0, y1, xl, [995] * len(ys), color=(245, 241, 229))  # flat cream panel


def s2q4_text(a):
    # remove the garbled baked subtitle under "-90%", right of the plum diagonal
    dark = (a[..., 0] < 70) & (a[..., 1] < 50) & (a[..., 2] < 70)
    ys = np.arange(930, 1905)
    xl = []
    for y in ys:
        run = np.argmin(dark[y, :300])  # width of the dark run touching the left edge
        xl.append(run + 10 if run > 0 else 0)
    return fill_rows(a, 930, 1905, xl, [1080] * len(ys), color=(245, 241, 229))


for s in range(1, 9):
    im = Image.open(f'src/s{s}.jpg').convert('RGB')
    W, H = im.size
    hw, hh, g = W // 2, H // 2, 3  # 3px inset hides board gutters
    boxes = [(0, 0, hw - g, hh - g), (hw + g, 0, W, hh - g), (0, hh + g, hw - g, H), (hw + g, hh + g, W, H)]
    for k, b in enumerate(boxes, 1):
        name = f's{s}q{k}'
        c = im.crop(b)
        c = c.resize((QW, round(QW * c.height / c.width)), Image.LANCZOS)
        a = np.asarray(c, float)
        for r in RECTS.get(name, []):
            a = rect(a, *r)
        if name == 's8q4':
            a = s8q4_text(a)
        if name == 's2q4':
            a = s2q4_text(a)
        c = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        c = c.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
        c.save(f'q/{name}.jpg', quality=93)
print('ok')
