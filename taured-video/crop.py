# Cut each 2x2 grid into 4 shots (TL, TR, BL, BR), trimming gutters and ink frames, upscale to 1080x1920.
# Usage: python3 crop.py  -> writes 02_shots/S01.png .. S40.png
import os
from PIL import Image, ImageFilter, ImageDraw
D = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f'{D}/02_shots', exist_ok=True)
XS = [(14, 370), (398, 754)]      # left / right panel x-range inside ink frames
YS = [(14, 672), (702, 1362)]     # top / bottom panel y-range
W, H = 1080, 1920

# Polygons over AI-generated Latin lettering (rule 30: all words come from motion only), shot-pixel coords.
SCRUB = {
    2:  [[(168, 952), (286, 888), (302, 917), (184, 980)],                      # "PASSPORT" on cover
         [(172, 922), (338, 846), (350, 884), (178, 958)]],
    27: [[(66, 732), (336, 664), (350, 712), (80, 782)],                        # "FAKE PASSPORT"
         [(534, 602), (808, 504), (826, 560), (550, 652)]],                     # "FORGED PASSPORT"
    38: [[(140, 1000), (225, 955), (232, 975), (150, 1020)]],                   # tiny "PASSPORT"
}

def scrub(im, polys):
    if not polys: return im
    import cv2, numpy as np
    m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon(p, fill=255)
    a = cv2.inpaint(np.asarray(im)[:, :, ::-1].copy(), np.asarray(m), 9, cv2.INPAINT_TELEA)
    return Image.fromarray(a[:, :, ::-1].copy())

n = 0
for g in range(1, 11):
    grid = Image.open(f'{D}/01_grids/grid{g:02d}.jpg').convert('RGB')
    for (y0, y1) in YS:
        for (x0, x1) in XS:
            n += 1
            p = grid.crop((x0, y0, x1, y1))
            # cover-fit to 9:16
            pw, ph = p.size; s = max(W / pw, H / ph)
            p = p.resize((round(pw * s), round(ph * s)), Image.LANCZOS)
            l = (p.width - W) // 2; t = (p.height - H) // 2
            p = p.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(2, 60, 2))
            p = scrub(p, SCRUB.get(n, []))
            p.save(f'{D}/02_shots/S{n:02d}.png', optimize=False)
print('shots', n)
