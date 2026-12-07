# Split each 2x2 grid into 4 panels, whiten leftover hairline borders, export 1080x1920.
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
order = sys.argv[3:]  # 7 files in story order
DARK = 90

def groups(mask):
    g, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: g.append((s, i - 1)); s = None
    return g

def bounds(prof, n):
    # line groups across whole image; pick outer/middle edges of the panel area
    gs = [g for g in groups(prof > 0.55) if g[1] - g[0] <= 10]  # hairlines only
    mid = n / 2
    left = [g for g in gs if g[1] < n * 0.06]
    right = [g for g in gs if g[0] > n * 0.94]
    middle = [g for g in gs if abs((g[0] + g[1]) / 2 - mid) < n * 0.05]
    # outermost hairline = panel border; inner ones are art
    a0 = left[0][1] + 1 if left else 0
    b1 = right[-1][0] - 1 if right else n - 1
    c = min(middle, key=lambda g: abs((g[0] + g[1]) / 2 - mid))
    middle = [g for g in middle if abs(g[0] - c[0]) < 22]  # gutter = 1-2 lines
    m0 = min(g[0] for g in middle) - 1
    m1 = max(g[1] for g in middle) + 1
    return (a0, m0), (m1, b1)

def clean(p):
    a = np.asarray(p.convert('L')).astype(int)
    rgb = np.array(p)
    h, w = a.shape
    for axis in (0, 1):
        dark = (a < 60)  # ink black only, not dark-coloured art
        frac = dark.mean(axis=1 - axis)
        n = len(frac)
        for s, e in groups(frac > 0.85):
            if e - s > 6: continue  # thick dark band = art, keep
            above = frac[max(0, s - 5)]; below = frac[min(n - 1, e + 5)]
            if min(above, below) < 0.2:
                sl = slice(max(0, s - 1), min(n, e + 2))
                if axis == 0: rgb[sl, :, :] = 255
                else: rgb[:, sl, :] = 255
        a = np.asarray(Image.fromarray(rgb).convert('L')).astype(int)
    return Image.fromarray(rgb)

# hand-measured panel bounds per grid: (x ranges), (y ranges)
BOX = {
 1: (((1, 380), (387, 766)), ((4, 684), (691, 1371))),
 2: (((7, 378), (389, 760)), ((10, 682), (693, 1375))),
 3: (((1, 381), (386, 766)), ((4, 685), (690, 1371))),
 4: (((15, 373), (394, 753)), ((20, 694), (698, 1347))),
 5: (((18, 374), (393, 749)), ((32, 678), (697, 1343))),
 6: (((33, 365), (402, 734)), ((40, 669), (706, 1333))),
 7: (((1, 381), (386, 766)), ((4, 684), (691, 1371))),
}
for i, f in enumerate(order, 1):
    im = Image.open(f'{src}/{f}').convert('RGB')
    xs, ys = BOX[i]
    k = 0
    for (y0, y1) in ys:
        for (x0, x1) in xs:
            k += 1
            p = clean(im.crop((x0 + 2, y0 + 2, x1 - 1, y1 - 1)))
            # cover-crop to 9:16 (anchor bottom: art sits low, keep it)
            W, H = p.size
            tw = min(W, int(H * 9 / 16)); th = min(H, int(W * 16 / 9))
            l = (W - tw) // 2; t = H - th
            p = p.crop((l, t, l + tw, t + th)).resize((1080, 1920), Image.LANCZOS)
            p = p.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=3))
            p.save(f'{out}/i{i}p{k}.jpg', quality=80, optimize=True, progressive=True)
            print(f'i{i}p{k}', (x0, y0, x1, y1), (W, H))
