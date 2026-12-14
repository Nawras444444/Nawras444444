# Crop each 2x2 source grid into 4 panels (TL,TR,BL,BR), upscale 2x for canvas sharpness.
import sys, glob
from PIL import Image, ImageFilter
SRC = sys.argv[1]
ORDER = ['ff274378','84f2b9da','47f4a6b7','50a38797','7b1c91fa','38e6f867','fcfee759','995a12cf','351f15cf','bb46c953']
O, G = 24, 16  # inset from outer edge / from gutter centre (cx=384, cy=688)
for s, key in enumerate(ORDER, 1):
    im = Image.open(glob.glob(f'{SRC}/{key}*')[0]).convert('RGB')
    w, h = im.size; cx, cy = w // 2, 688
    boxes = [(O, O, cx - G, cy - G), (cx + G, O, w - O, cy - G), (O, cy + G, cx - G, h - O), (cx + G, cy + G, w - O, h - O)]
    for p, b in enumerate(boxes, 1):
        c = im.crop(b); c = c.resize((c.width * 2, c.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
        c.save(f'panels/s{s:02d}p{p}.jpg', quality=92)
