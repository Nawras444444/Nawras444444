# Cut the white ground out of each comic image (flood fill from the border), crop to the subject, record offsets.
import json, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
U = sys.argv[1]; OUT = sys.argv[2]
ORDER = [('umbrella', '2b45e551'), ('skates', '5a3809e6'), ('pages', 'f3ebc0a7'), ('cage', '6d1c4bed'), ('helmet', '4d402da5'),
         ('mirrors', '2445cd39'), ('feeder', '9310a2fa'), ('bike', 'a5b5f008'), ('massage', 'f2cf0140'), ('reader', 'e185592b')]
meta = {}
for name, h in ORDER:
    im = Image.open(f'{U}/{h}-image.png').convert('RGB')
    a = np.asarray(im).astype(np.int16)
    white = (a.min(2) > 236) & ((a.max(2) - a.min(2)) < 14)
    lab, _ = ndimage.label(white)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, border[border > 0])
    # grow the cut by 1 px into the pale anti-alias fringe so no white halo is left
    fringe = ndimage.binary_dilation(bg, iterations=1) & (a.min(2) > 205)
    bg = bg | fringe
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    alpha = np.asarray(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.6)))
    rgba = np.dstack([a.astype(np.uint8), alpha])
    ys, xs = np.where(alpha > 8)
    x0, y0, x1, y1 = max(xs.min() - 4, 0), max(ys.min() - 4, 0), min(xs.max() + 5, a.shape[1]), min(ys.max() + 5, a.shape[0])
    Image.fromarray(rgba[y0:y1, x0:x1]).save(f'{OUT}/{name}.png', optimize=True)
    meta[name] = dict(x0=int(x0), y0=int(y0), w=int(x1 - x0), h=int(y1 - y0), W=a.shape[1], H=a.shape[0])
    print(name, meta[name])
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)
