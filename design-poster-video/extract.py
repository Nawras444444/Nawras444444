#!/usr/bin/env python3
"""Cut the poster into animatable layers plus a clean background plate.

Every layer keeps the original pixels; alpha comes from how far a pixel differs from the
plate (or from a colour mask where two elements overlap). Output: layers/*.png + layers.json
"""
import cv2, json, numpy as np, os, sys
D = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(D, 'poster.jpg')); H, W = im.shape[:2]
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
dark = (g < 110).astype(np.uint8)
yel = ((hsv[..., 0] > 8) & (hsv[..., 0] < 38) & (hsv[..., 1] > 90)).astype(np.uint8)

# element boxes (source px): x0, y0, x1, y1
B = {
  'icon':     (322, 162, 412, 262),
  'brush':    (122, 262, 596, 398),
  'design':   (170, 282, 592, 384),
  'stylus':   (28, 333, 150, 784),
  'line1':    (171, 394, 565, 437),
  'looks':    (171, 441, 543, 541),
  'like':     (171, 545, 396, 641),
  'dotY':     (396, 608, 426, 640),
  'divider':  (173, 652, 446, 674),
  'line2':    (178, 682, 487, 722),
  'works':    (176, 725, 515, 808),
  'dotK':     (515, 777, 541, 809),
  'vector':   (10, 836, 244, 963),
  'pen':      (322, 870, 408, 944),
  'tagline':  (277, 947, 459, 972),
}
# --- clean plate: remove everything except the tablet ---
M = np.zeros((H, W), np.uint8)
for k, (x0, y0, x1, y1) in B.items():
    sub = np.maximum((g < 205).astype(np.uint8), yel)[y0:y1, x0:x1]       # include anti-aliased edges
    M[y0:y1, x0:x1] |= cv2.dilate(sub, np.ones((15, 15) if k in ('vector', 'pen', 'icon') else (9, 9), np.uint8))
x0, y0, x1, y1 = B['stylus']                                            # stylus + its soft shadow, pen-shaped
STY = np.zeros((H, W), np.uint8); STY[y0:y1, x0:x1] = dark[y0:y1, x0:x1]
STY = cv2.dilate(STY, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (53, 53)))
STY[cv2.dilate(yel, np.ones((5, 5), np.uint8)) > 0] = 0
M |= STY
tri = np.array([[0, 690], [318, H], [0, H]], np.int32)                  # yellow triangle incl. its fade
cv2.fillPoly(M, [tri], 1)
M[886:1034, 168:264] = 1                                              # cursor drop shadow
# triangle area: fill each row with the cream sampled just right of the triangle, then inpaint the rest
tm0 = np.zeros((H, W), np.uint8); cv2.fillPoly(tm0, [tri], 1)
M2 = M.copy(); M2[tm0 > 0] = 0
clean = cv2.inpaint(im, M * 255, 9, cv2.INPAINT_TELEA)    # sample cream from an element-free copy
base = clean.copy()
for y in range(690, H):
    xs = np.where(tm0[y])[0]
    if len(xs):
        xr = min(W - 1, xs.max() + 24)
        base[y, :xs.max() + 1] = np.median(clean[y, xr:xr + 30].reshape(-1, 3), axis=0)
plate = base
mf = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 4)[..., None]          # feathered blend, no seams
plate = (mf * cv2.GaussianBlur(plate, (0, 0), 6) + (1 - mf) * plate).astype(np.uint8)
cv2.imwrite(os.path.join(D, 'layers', 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 95])

meta = {}
def save(name, box, rgb, alpha, ref=None):
    """ref = what lies under this layer at rest. Colours are un-premultiplied against it,
    so plate*(1-a) + colour*a reproduces the original pixels exactly when the layer settles."""
    x0, y0, x1, y1 = box
    a = np.clip(alpha[y0:y1, x0:x1], 0, 1)
    a8 = np.round(a * 255) / 255
    src = rgb[y0:y1, x0:x1].astype(np.float32)
    if ref is not None:
        r = ref[y0:y1, x0:x1].astype(np.float32)
        src = np.where(a8[..., None] > 0.02, r + (src - r) / np.maximum(a8[..., None], 0.02), src)
    rgba = np.dstack([np.clip(np.round(src), 0, 255).astype(np.uint8), (a8 * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(D, 'layers', name + '.png'), rgba)
    meta[name] = dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0)

def diff_alpha(src, ref=plate, lo=2, hi=20):
    d = np.abs(src.astype(np.float32) - ref.astype(np.float32)).max(axis=2)
    return cv2.GaussianBlur(np.clip((d - lo) / (hi - lo), 0, 1), (0, 0), 0.6)

full = diff_alpha(im)
sty_a = full * cv2.GaussianBlur(STY.astype(np.float32), (0, 0), 3)
save('stylus', B['stylus'], im, sty_a, plate)
for k in ['line1', 'looks', 'like', 'dotY', 'divider', 'line2', 'works', 'dotK', 'pen', 'tagline']:
    save(k, B[k], im, full, plate)

# brush vs DESIGN letters (overlap): letters from darkness, brush with letters filled in yellow
x0, y0, x1, y1 = B['brush']
fill = cv2.inpaint(im, (cv2.dilate(dark, np.ones((5, 5), np.uint8)) * 255), 5, cv2.INPAINT_TELEA)
brush = im.copy(); brush[y0:y1, x0:x1] = fill[y0:y1, x0:x1]
save('brush', B['brush'], brush, diff_alpha(brush), plate)
soft_dark = np.clip((150 - g) / 80, 0, 1)
save('design', B['design'], im, soft_dark, brush)

# icon: bulb body + base vs rays
x0, y0, x1, y1 = B['icon']
n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(dark, np.ones((3, 3), np.uint8)))
bulb_m = np.zeros((H, W), np.float32); rays_m = np.zeros((H, W), np.float32)
for i in range(1, n):
    cx, cy, cw, ch, a = st[i]
    if cx >= x0 and cy >= y0 and cx + cw <= x1 and cy + ch <= y1:
        (bulb_m if ch > 30 else rays_m)[lab == i] = 1
bulb_m = np.maximum(bulb_m, cv2.dilate(yel, np.ones((3, 3), np.uint8)).astype(np.float32))
bulb_m[:y0], bulb_m[y1:] = 0, 0
bm = cv2.GaussianBlur(cv2.dilate(bulb_m, np.ones((3, 3), np.uint8)), (0, 0), 1) * full
rm = cv2.GaussianBlur(cv2.dilate(rays_m, np.ones((3, 3), np.uint8)), (0, 0), 1) * full
save('bulb', B['icon'], im, bm, plate); save('rays', B['icon'], im, rm, plate)

# triangle vs vector pen tool (line, anchors, cursor)
x0, y0, x1, y1 = B['vector']
vdark = np.zeros((H, W), np.uint8); vdark[y0:y1, x0:x1] = dark[y0:y1, x0:x1]
n, lab, st, _ = cv2.connectedComponentsWithStats(vdark)
comps = [tuple(st[i]) for i in range(1, n) if st[i][4] > 15]
print('vector comps', comps)
tri_src = cv2.inpaint(im, cv2.dilate(vdark, np.ones((5, 5), np.uint8)) * 255, 5, cv2.INPAINT_TELEA)
tm = np.zeros((H, W), np.uint8); cv2.fillPoly(tm, [tri], 1)
tm = cv2.dilate(tm, np.ones((9, 9), np.uint8))
save('triangle', (0, 680, 330, H), tri_src, diff_alpha(tri_src) * tm, plate)
vsoft = np.clip((150 - g) / 80, 0, 1) * cv2.dilate(vdark, np.ones((3, 3), np.uint8))
# anchors / end dot / cursor as their own pop-in layers
def boxes_near(cond):
    return [c for c in comps if cond(c)]
anchors = {'anchor1': (14, 840, 34, 862), 'anchor2': (138, 840, 158, 862), 'endDot': (222, 936, 242, 960), 'cursor': (174, 892, 222, 961)}
line_a = vsoft.copy()
for k, bx in anchors.items():
    save(k, bx, im, vsoft, tri_src)
    if k != 'cursor':
        x0_, y0_, x1_, y1_ = bx; line_a[y0_:y1_, x0_:x1_] = 0
cx0, cy0, cx1, cy1 = anchors['cursor']; line_a[cy0:cy1, cx0:cx1] = 0
save('vline', B['vector'], im, line_a, tri_src)

# tagline letter stops (column runs) for the letter-by-letter reveal
x0, y0, x1, y1 = B['tagline']
cols = (full[y0:y1, x0:x1] > .3).any(axis=0)
stops, inrun = [], False
for i, v in enumerate(cols):
    if v and not inrun: inrun = True
    if not v and inrun: stops.append(i); inrun = False
if inrun: stops.append(len(cols))
meta['tagline']['stops'] = stops
json.dump(meta, open(os.path.join(D, 'layers.json'), 'w'), indent=1)
print('layers', list(meta), 'tagline stops', len(stops))
