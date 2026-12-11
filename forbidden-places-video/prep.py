# Crops each 2x2 storyboard into 4 full-frame 1080x1920 panels, dropping the grid borders.
import numpy as np, sys
from PIL import Image, ImageFilter
W, H = 1080, 1920
for n in range(1, 10):
    im = Image.open(f'assets/src/img{n}.png').convert('RGB')
    a = np.asarray(im.convert('L')).astype(float)
    h, w = a.shape
    cx = 400 + int(np.median(np.argsort(a[:, 400:540].mean(0))[:5]))
    cy = 760 + int(np.median(np.argsort(a[760:900, :].mean(1))[:5]))
    boxes = [(6, 6, cx - 7, cy - 8), (cx + 7, 6, w - 6, cy - 8),
             (6, cy + 8, cx - 7, h - 6), (cx + 7, cy + 8, w - 6, h - 6)]
    for k, b in enumerate(boxes, 1):
        p = im.crop(b)
        s = max(W / p.width, H / p.height)
        p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
        l, t = (p.width - W) // 2, (p.height - H) // 2
        p = p.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(2, 70, 2))
        p.save(f'assets/panels/p{n}_{k}.jpg', quality=90)
    print(n, 'split at', cx, cy)
