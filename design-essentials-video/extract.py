#!/usr/bin/env python3
"""Cut every scene image into animatable layers + a clean background plate.

Same method as design-poster-video/extract.py: layers keep the original pixels, alpha comes
from the difference to the plate (or a colour mask where elements overlap), and colours are
un-premultiplied so the layers rebuild the image exactly once they settle.
Output: layers/<scene>/{plate.jpg, final.jpg, <layer>.png} and layers.json
"""
import cv2, json, os, numpy as np

D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, 'layers'); os.makedirs(OUT, exist_ok=True)

# box = (x0, y0, x1, y1) in source px (768 x 1376)
# mode: diff | dark | red | yellow | ring ; src: '' | 'nodark' (dark letters filled in) | 'nostylus'
SCENES = {
 'intro': dict(img='00', layers=[
    dict(n='brush', box=(45, 160, 724, 466), src='nodark'),
    dict(n='title', box=(45, 160, 724, 466), mode='dark', ref='nodark'),
    dict(n='sub',   box=(76, 522, 694, 576)),
    dict(n='disc',  box=(214, 662, 588, 1016), mode='red', src='nostylus'),
    dict(n='ring',  box=(214, 662, 588, 1016), mode='ring', src='nostylus'),
    dict(n='stylus', box=(356, 660, 592, 948), mode='stylus'),
    dict(n='tablet', box=(436, 850, 768, 1376), pad=21, fullbox=True),
 ]),
 'form': dict(img='01', layers=[
    dict(n='brush', box=(128, 72, 652, 356), src='nodark'),
    dict(n='word',  box=(128, 72, 652, 356), mode='dark', ref='nodark'),
    dict(n='disc',  box=(150, 450, 620, 920), mode='red'),
    dict(n='ring',  box=(120, 420, 648, 950), mode='ring'),
    dict(n='pencil', box=(14, 898, 400, 1376), pad=25, fullbox=True, minus=['disc', 'ring']),
 ]),
 'grid': dict(img='02', layers=[
    dict(n='word',  box=(270, 198, 500, 300)),
    dict(n='lines', box=(56, 360, 712, 1016), mode='ring', minusbox=(380, 522, 550, 694)),
    dict(n='square', box=(380, 522, 550, 694)),
    dict(n='pen',   box=(36, 1046, 768, 1196), pad=25, fullbox=True),
 ]),
 'contrast': dict(img='03', plate='colmedian', layers=[
    dict(n='A',      box=(168, 398, 602, 852)),
    dict(n='word',   box=(98, 1022, 672, 1138)),
    dict(n='stylus', box=(552, 476, 680, 810), pad=21),
 ]),
 'colour': dict(img='04', layers=[
    dict(n='word',   box=(244, 182, 526, 242)),
    dict(n='shapes', box=(168, 452, 636, 922)),
    dict(n='tablet', box=(640, 408, 768, 966), pad=15, fullbox=True),
 ]),
 'type': dict(img='05', plate='grid', layers=[
    dict(n='T', box=(0, 0, 0, 0), mode='dark'),           # letter boxes filled in below
    dict(n='Y', box=(0, 0, 0, 0), mode='dark'),
    dict(n='P', box=(0, 0, 0, 0), mode='dark'),
    dict(n='E', box=(0, 0, 0, 0), mode='dark'),
    dict(n='hl',    box=(414, 536, 458, 1008), mode='yellow'),
    dict(n='para',  box=(408, 176, 552, 1226), mode='dark', minus='hl'),
    dict(n='pen',   box=(440, 530, 768, 940), pad=21),
 ]),
 'balance': dict(img='06', layers=[
    dict(n='word',  box=(224, 428, 545, 524)),
    dict(n='big',   box=(92, 582, 234, 722)),
    dict(n='small', box=(598, 652, 667, 722)),
    dict(n='beam',  box=(88, 704, 680, 736)),
    dict(n='pivot', box=(345, 727, 423, 792)),
    dict(n='shadow', box=(70, 830, 710, 950), lo=1, hi=12, fullbox=True),
 ]),
 'white': dict(img='07', plate='inpaint', layers=[
    dict(n='word', box=(133, 334, 224, 392)),
    dict(n='hex',  box=(530, 1006, 595, 1037)),
    dict(n='dot',  box=(594, 1000, 634, 1042)),
    dict(n='hand', box=(588, 1030, 768, 1376), pad=21),
 ]),
 'function': dict(img='08', layers=[
    dict(n='rays',  box=(208, 80, 562, 352), minusbox=(284, 150, 488, 460)),
    dict(n='bulb',  box=(284, 150, 488, 460), fullbox=True, lo=1, hi=14),
    dict(n='arrow', box=(350, 486, 420, 634)),
    dict(n='check', box=(336, 634, 458, 748)),
    dict(n='tablet', box=(118, 714, 652, 1062), pad=15),
    dict(n='word',  box=(112, 1122, 658, 1248)),
 ]),
 'closing': dict(img='09', remove=[(10, 1284, 758, 1358)], layers=[
    *[dict(n=f'w{i}', box=(146, y0, 630, y1)) for i, (y0, y1) in enumerate(
        [(82, 167), (172, 258), (262, 352), (354, 442), (446, 532), (536, 624), (626, 714), (716, 802)])],
    dict(n='brush', box=(0, 786, 768, 1080), src='nodark', fullbox=True),
    dict(n='title', box=(30, 810, 760, 1066), mode='dark', ref='nodark'),
    dict(n='tablet', box=(0, 1062, 512, 1310), pad=15, fullbox=True),
    dict(n='pencil', box=(450, 1092, 760, 1284), pad=15, fullbox=True),
 ]),
}

meta = {}
for sname, S in SCENES.items():
    im = cv2.imread(os.path.join(D, 'assets', S['img'] + '.jpg'))
    H, W = im.shape[:2]
    for (x0, y0, x1, y1) in S.get('remove', []):                 # stray generator text: paint it out
        # fill with the paper just below/around it, plus grain, feathered into the surroundings
        ring = np.concatenate([im[min(H - 1, y1 + 2):H, x0:x1].reshape(-1, 3), im[y0:y1, max(0, x0 - 8):x0].reshape(-1, 3)])
        paper = np.median(ring, axis=0).astype(np.float32)
        fill = np.empty((y1 - y0, x1 - x0, 3), np.float32); fill[:] = paper
        fill += cv2.GaussianBlur(np.random.default_rng(2).normal(0, 2.2, fill.shape[:2]).astype(np.float32), (0, 0), 0.7)[..., None]
        m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = 1
        m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
        big = im.astype(np.float32).copy(); big[y0:y1, x0:x1] = fill
        im = np.clip(m * big + (1 - m) * im, 0, 255).astype(np.uint8)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    hue, sat = hsv[..., 0].astype(int), hsv[..., 1].astype(int)
    val = hsv[..., 2].astype(int)                                 # near-black pixels have random hue: need brightness
    red = (((hue < 10) | (hue > 168)) & (sat > 90) & (val > 90)).astype(np.uint8)
    yel = ((hue >= 14) & (hue <= 40) & (sat > 70) & (val > 120)).astype(np.uint8)
    dark = (g < 110).astype(np.uint8)
    os.makedirs(os.path.join(OUT, sname), exist_ok=True)

    if sname == 'type':                                            # split the sideways TYPE into letters
        col = (g[:, :392] < 90).sum(axis=1) > 25
        runs, s0 = [], None
        for y, v in enumerate(col):
            if v and s0 is None: s0 = y
            if not v and s0 is not None:
                if y - s0 > 40: runs.append((s0, y))
                s0 = None
        if s0 is not None: runs.append((s0, H))
        print('TYPE letter rows', runs)
        names = ['E', 'P', 'Y', 'T']                               # top to bottom in the image
        for L in S['layers']:
            if L['n'] in names:
                y0, y1 = runs[names.index(L['n'])]
                L['box'] = (0, max(0, y0 - 6), 400, min(H, y1 + 6))

    # ---- sources with overlapping parts removed ----
    nodark = cv2.inpaint(im, cv2.dilate(dark, np.ones((5, 5), np.uint8)) * 255, 5, cv2.INPAINT_TELEA)
    sty = np.zeros((H, W), np.uint8)
    for L in S['layers']:
        if L.get('mode') == 'stylus':
            x0, y0, x1, y1 = L['box']; sty[y0:y1, x0:x1] = (g[y0:y1, x0:x1] < 80)
    sty = cv2.dilate(sty, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
    sty[red > 0] = 0
    nostylus = cv2.inpaint(im, sty * 255, 7, cv2.INPAINT_TELEA)

    # ---- plate ----
    if S.get('plate') == 'colmedian':
        plate = np.repeat(np.median(im, axis=0)[None].astype(np.uint8), H, axis=0)
    elif S.get('plate') == 'grid':
        clean = im[0:520, 572:768].astype(np.float32)               # empty grid paper, top right
        paper = np.percentile(clean.reshape(-1, 3), 80, axis=0)
        colp = clean.mean(axis=0).mean(axis=1); rowp = clean.mean(axis=1).mean(axis=1)
        def period(p):
            p = p - p.mean(); ac = np.correlate(p, p, 'full')[len(p) - 1:]
            return int(np.argmax(ac[12:80]) + 12)
        P = period(np.concatenate([colp, rowp]))
        def profile(p, start):                                      # darkness over one period
            prof = np.zeros(P); cnt = np.zeros(P)
            for i, v in enumerate(p): prof[(start + i) % P] += v; cnt[(start + i) % P] += 1
            return prof / np.maximum(cnt, 1)
        cp = profile(colp, 572); rp = profile(rowp, 0)
        cdark = np.clip(1 - cp / cp.max(), 0, 1); rdark = np.clip(1 - rp / rp.max(), 0, 1)
        xs, ys = np.arange(W) % P, np.arange(H) % P
        f = (1 - cdark[xs])[None, :, None] * (1 - rdark[ys])[:, None, None]
        plate = np.clip(paper[None, None, :] * f, 0, 255).astype(np.uint8)
        print('grid period', P)
    else:
        M = np.zeros((H, W), np.uint8)
        anyink = ((g < 215) | (sat > 60)).astype(np.uint8)
        for L in S['layers']:
            x0, y0, x1, y1 = L['box']; pad = L.get('pad', 9)
            sub = anyink[y0:y1, x0:x1]
            M[y0:y1, x0:x1] |= cv2.dilate(sub, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (pad, pad)))
            if L.get('fullbox'): M[y0:y1, x0:x1] = 1
        M |= sty
        if S.get('plate') == 'inpaint':
            plate = cv2.inpaint(im, M * 255, 9, cv2.INPAINT_TELEA)
        else:                                                      # smooth paper model + matching grain
            Md = cv2.dilate(M, np.ones((15, 15), np.uint8))
            ref_c = np.median(im[Md == 0].reshape(-1, 3), axis=0)
            ok = (Md == 0) & (np.abs(im.astype(np.float32) - ref_c).max(axis=2) < 22)
            yy, xx = np.nonzero(ok); sel = np.random.default_rng(0).choice(len(yy), min(60000, len(yy)), replace=False)
            yy, xx = yy[sel], xx[sel]
            def basis(x, y):
                x = x / W - .5; y = y / H - .5
                return np.stack([np.ones_like(x), x, y, x * x, y * y, x * y, x ** 3, y ** 3], 1)
            A = basis(xx.astype(np.float32), yy.astype(np.float32))
            gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
            Bf = basis(gx.ravel(), gy.ravel())
            fit = np.zeros((H, W, 3), np.float32)
            for c in range(3):
                coef, *_ = np.linalg.lstsq(A, im[yy, xx, c].astype(np.float32), rcond=None)
                fit[..., c] = (Bf @ coef).reshape(H, W)
            resid = (im.astype(np.float32) - fit)[ok]
            grain = np.random.default_rng(1).normal(0, 1, (H, W, 1)).astype(np.float32)
            grain = cv2.GaussianBlur(grain, (0, 0), 0.7)[..., None] * resid.std() * 1.6
            filled = np.clip(fit + grain, 0, 255)
            plate = np.where(M[..., None] > 0, filled, im).astype(np.uint8)
            mf = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 3)[..., None]
            plate = (mf * filled + (1 - mf) * im).astype(np.uint8)
            plate = np.where(M[..., None] > 0, filled, plate).astype(np.uint8)
        cv2.imwrite(os.path.join(OUT, sname, '_M.png'), M * 255)
    cv2.imwrite(os.path.join(OUT, sname, 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(os.path.join(OUT, sname, 'final.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 95])

    def diff_alpha(src, ref, lo=2, hi=20):
        d = np.abs(src.astype(np.float32) - ref.astype(np.float32)).max(axis=2)
        return cv2.GaussianBlur(np.clip((d - lo) / (hi - lo), 0, 1), (0, 0), 0.6)
    srcs = {'': im, 'nodark': nodark, 'nostylus': nostylus}
    masks = {}
    meta[sname] = {}
    for L in S['layers']:
        x0, y0, x1, y1 = L['box']; mode = L.get('mode', 'diff')
        src = srcs[L.get('src', '')]; ref = srcs[L['ref']] if 'ref' in L else plate
        full = diff_alpha(src, plate, L.get('lo', 2), L.get('hi', 20))
        if mode == 'diff':
            a = full
        elif mode == 'dark':
            gref = cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY).astype(np.float32)
            a = np.clip((gref - g) / np.maximum(gref - 25, 30), 0, 1) * (g < gref - 6)
        elif mode == 'red':
            a = full * cv2.GaussianBlur(cv2.dilate(red, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)
        elif mode == 'yellow':
            a = full * cv2.GaussianBlur(cv2.dilate(yel, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1)
        elif mode == 'ring':                                       # thin pencil lines, not the red fill
            nr = 1 - cv2.dilate(red, np.ones((7, 7), np.uint8)).astype(np.float32)
            a = np.clip((222 - g) / 70, 0, 1) * (nr if sname != 'grid' else 1) * ((sat < 90) | (g < 120))
            a = a.astype(np.float32); a = np.maximum(a, cv2.GaussianBlur(a, (0, 0), 0.5))
        elif mode == 'stylus':
            a = full * cv2.GaussianBlur(sty.astype(np.float32), (0, 0), 2)
        a = a.astype(np.float32).copy()
        for mk in ([L['minus']] if isinstance(L.get('minus'), str) else L.get('minus', [])):
            a *= 1 - np.clip(cv2.dilate(masks[mk], np.ones((3, 3), np.uint8)) * 1.5, 0, 1)
        if 'minusbox' in L:
            mx0, my0, mx1, my1 = L['minusbox']; a[my0:my1, mx0:mx1] = 0
        box_a = np.zeros_like(a); box_a[y0:y1, x0:x1] = a[y0:y1, x0:x1]
        masks[L['n']] = box_a
        aa = np.round(np.clip(box_a[y0:y1, x0:x1], 0, 1) * 255) / 255
        s = src[y0:y1, x0:x1].astype(np.float32); r = ref[y0:y1, x0:x1].astype(np.float32)
        s = np.where(aa[..., None] > 0.02, r + (s - r) / np.maximum(aa[..., None], 0.02), s)
        rgba = np.dstack([np.clip(np.round(s), 0, 255).astype(np.uint8), (aa * 255).astype(np.uint8)])
        cv2.imwrite(os.path.join(OUT, sname, L['n'] + '.png'), rgba)
        meta[sname][L['n']] = dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0)

    # rebuild check: plate + layers (in listed order) vs. the scene image
    c = plate.astype(np.float32)
    for L in S['layers']:
        m = meta[sname][L['n']]
        R = cv2.imread(os.path.join(OUT, sname, L['n'] + '.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
        a = R[..., 3:] / 255; sl = c[m['y']:m['y'] + m['h'], m['x']:m['x'] + m['w']]
        sl[:] = sl * (1 - a) + R[..., :3] * a
    err = np.abs(c - im.astype(np.float32)).max(axis=2)
    print(f'{sname:9s} rebuild mean err {err.mean():.2f}  p99 {np.percentile(err, 99):.0f}')
    cv2.imwrite(os.path.join(OUT, sname, '_err.jpg'), np.clip(err * 3, 0, 255).astype(np.uint8))

json.dump(meta, open(os.path.join(D, 'layers.json'), 'w'), indent=1)
