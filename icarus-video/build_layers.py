"""Split each poster into a clean background plate + animatable RGBA layers.

Method: estimate the background behind removed regions with a push-pull fill,
then "unblend" each layer: alpha from the colour distance to that background,
colour = B + (I - B) / alpha. Composited back unmoved, the layers rebuild the
original poster; moved, they reveal the clean plate.
Outputs assets/sN_*.png at stage scale (1080 px wide) plus assets/manifest.json.
"""
import json, os
import numpy as np, cv2
from PIL import Image

SRC = 'src'
OUT = 'assets'
K = 1080 / 768          # source px -> stage px
P = 60                  # replicate padding (source px) for camera overscan
W0, H0 = 768, 1376
os.makedirs(OUT, exist_ok=True)


def load(i):
    return np.asarray(Image.open(f'{SRC}/s{i}.jpg').convert('RGB')).astype(np.float32)


def pad(a):
    return cv2.copyMakeBorder(a, P, P, P, P, cv2.BORDER_REPLICATE)


def ext(v, hi):
    """Coordinates on the image border extend into the padding."""
    if v <= 0:
        return -P
    if v >= hi:
        return hi + P
    return v


def region_mask(shape, reg):
    m = np.zeros(shape[:2], np.float32)
    kind = reg[0]
    if kind == 'rect':
        x0, y0, x1, y1 = reg[1]
        x0, x1 = ext(x0, W0), ext(x1, W0)
        y0, y1 = ext(y0, H0), ext(y1, H0)
        m[y0 + P:y1 + P, x0 + P:x1 + P] = 1
    elif kind == 'poly':
        pts = np.array([[ext(x, W0) + P, ext(y, H0) + P] for x, y in reg[1]], np.int32)
        cv2.fillPoly(m, [pts], 1)
    elif kind == 'ring':
        cx, cy, r0, r1 = reg[1]
        yy, xx = np.mgrid[:shape[0], :shape[1]]
        d = np.hypot(xx - cx - P, yy - cy - P)
        m[(d >= r0) & (d <= r1)] = 1
    return m


def build_mask(shape, spec):
    m = np.zeros(shape[:2], np.float32)
    for reg in spec.get('add', []):
        m = np.maximum(m, region_mask(shape, reg))
    for reg in spec.get('sub', []):
        m = m * (1 - region_mask(shape, reg))
    return m


def pushpull(img, w):
    """Fill pixels where w==0 from surrounding pixels (smooth, multi-scale)."""
    if min(img.shape[:2]) <= 4:
        s = w.sum()
        mean = (img * w[..., None]).sum((0, 1)) / max(s, 1e-6)
        return np.broadcast_to(mean, img.shape).copy()
    iw = cv2.GaussianBlur(img * w[..., None], (5, 5), 1.0)
    ww = cv2.GaussianBlur(w, (5, 5), 1.0)
    h, wd = img.shape[:2]
    dsz = ((wd + 1) // 2, (h + 1) // 2)
    di = cv2.resize(iw, dsz, interpolation=cv2.INTER_AREA)
    dw = cv2.resize(ww, dsz, interpolation=cv2.INTER_AREA)
    ok = dw > 1e-3
    norm = np.where(ok[..., None], di / np.maximum(dw, 1e-3)[..., None], 0)
    sub = pushpull(norm, np.clip(dw * 4, 0, 1) * ok)
    up = cv2.resize(sub, (wd, h), interpolation=cv2.INTER_LINEAR)
    up = cv2.GaussianBlur(up, (5, 5), 1.5)
    return img * w[..., None] + up * (1 - w[..., None])


def to_stage(a, interp=Image.LANCZOS):
    h, w = a.shape[:2]
    return np.asarray(Image.fromarray(a).resize((round(w * K), round(h * K)), interp))


def save_rgba(name, rgb, alpha, x0, y0):
    """rgb/alpha are padded-source crops; x0,y0 their source origin (unpadded)."""
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.png', optimize=True)
    return {'x': round(x0 * K, 1), 'y': round(y0 * K, 1), 'w': im.width, 'h': im.height}


SCENES = {
    1: dict(layers={
        't_top':  dict(add=[('rect', (92, 118, 668, 196))], T=190),
        't_mid':  dict(add=[('rect', (100, 196, 664, 350))], T=190),
        't_gold': dict(add=[('rect', (90, 350, 684, 565))], T=230),
        'feather': dict(add=[('poly', [(168, 583), (252, 588), (425, 758), (565, 925), (618, 1045),
                                       (618, 1168), (522, 1208), (418, 1192), (296, 1052), (182, 862), (162, 700)])],
                        T=120, kill_ring=True),
        'ring': dict(add=[('ring', (383, 880, 170, 274))], T=120, ring_part=True),
    }),
    2: dict(layers={
        't_title1': dict(add=[('rect', (36, 466, 344, 597))], T=200),
        't_title2': dict(add=[('rect', (12, 597, 348, 703))], T=200),
        't_sub':    dict(add=[('rect', (66, 704, 351, 798))], T=200),
        'maze': dict(add=[('poly', [(436, 396), (566, 396), (690, 560), (748, 800), (768, 880), (768, 1376),
                                    (276, 1376), (276, 876), (348, 796), (386, 640), (404, 470)])], T=110),
    }),
    3: dict(layers={
        't1': dict(add=[('rect', (56, 106, 710, 264))], T=200),
        't2': dict(add=[('rect', (56, 264, 710, 388)), ('rect', (40, 376, 136, 418))], T=200),
        'wings': dict(add=[('rect', (36, 450, 734, 1326))], T=110),
    }, erase=[('rect', (120, 384, 710, 414))]),
    4: dict(layers={
        'sun':   dict(add=[('rect', (0, 0, 768, 384))], T=150),
        't_top': dict(add=[('rect', (78, 478, 692, 590))], T=200),
        't_bot': dict(add=[('rect', (78, 776, 692, 902))], T=200),
        'wing':  dict(add=[('rect', (244, 596, 556, 774))], T=150, kill_line=(683, 694)),
        'waves': dict(add=[('rect', (0, 1002, 768, 1376))], T=150),
    }, erase=[('rect', (48, 683, 720, 694))]),
    5: dict(layers={
        't_title': dict(add=[('rect', (44, 538, 413, 799))], T=200),
        't_sub':   dict(add=[('rect', (46, 799, 413, 878))], T=220),
        'cloud':   dict(add=[('poly', [(452, 150), (520, 120), (600, 40), (700, 36), (768, 60), (768, 175),
                                       (650, 200), (640, 286), (452, 286)])], T=110, keep_plate=True),
    }),
    6: dict(layers={
        't1': dict(add=[('poly', [(32, 742), (732, 742), (732, 1022), (235, 1022), (235, 1058), (32, 1058)])], T=150, t0=34),
        't2': dict(add=[('rect', (46, 1022, 730, 1198))], sub=[('rect', (20, 1010, 235, 1058))], T=150, t0=34, tight=False),
        'figure': dict(add=[('poly', [(198, 236), (300, 296), (350, 326), (420, 326), (470, 296), (568, 236),
                                      (562, 362), (472, 472), (472, 560), (424, 612), (414, 668), (356, 668),
                                      (330, 562), (290, 470), (300, 560), (306, 610), (348, 626), (208, 372)])], T=150),
    }),
    7: dict(layers={
        't1': dict(add=[('rect', (76, 100, 704, 296))], T=200),
        't2': dict(add=[('rect', (190, 296, 586, 466))], T=230),
        'f1': dict(add=[('poly', [(532, 920), (560, 918), (676, 990), (676, 1018), (640, 1016), (540, 950)])], T=110),
        'f2': dict(add=[('poly', [(490, 1030), (512, 1030), (512, 1110), (470, 1190), (440, 1192), (430, 1160), (460, 1080)])], T=110),
        'f3': dict(add=[('poly', [(116, 1100), (140, 1100), (232, 1240), (226, 1280), (196, 1280), (120, 1160)])], T=110),
        'f4': dict(add=[('rect', (282, 1140, 356, 1210))], T=110),
        'f5': dict(add=[('rect', (550, 1196, 606, 1272))], T=110),
        'f6': dict(add=[('rect', (256, 1262, 336, 1376))], T=110),
        'wing': dict(add=[('rect', (0, 468, 768, 1376))], T=110,
                     sub_layers=['f1', 'f2', 'f3', 'f4', 'f5', 'f6']),
    }),
    8: dict(layers={
        't1': dict(add=[('rect', (96, 128, 672, 232))], T=200),
        'frame': dict(add=[('rect', (96, 290, 672, 1050))], sub=[('rect', (186, 430, 582, 908))], T=200),
        'flame': dict(add=[('rect', (408, 600, 548, 795))], T=200, key='orange'),
        't2a': dict(add=[('rect', (90, 1074, 664, 1166))], T=200),
        't2b': dict(add=[('rect', (190, 1166, 594, 1244))], T=200),
    }),
    9: dict(layers={
        't1': dict(add=[('rect', (66, 250, 704, 368))], T=200),
        't2': dict(add=[('rect', (60, 368, 704, 486))], T=230),
        'wing': dict(add=[('poly', [(36, 656), (150, 656), (420, 636), (600, 696), (740, 776), (768, 790),
                                    (768, 1152), (640, 1152), (478, 1064), (296, 966), (96, 884), (26, 762)])], T=110),
    }),
}


def main():
    manifest = {}
    for i, sc in SCENES.items():
        I = pad(load(i))
        shape = I.shape
        masks = {n: build_mask(shape, s) for n, s in sc['layers'].items()}
        for n, s in sc['layers'].items():
            for o in s.get('sub_layers', []):
                masks[n] = masks[n] * (1 - cv2.dilate(masks[o], np.ones((5, 5), np.uint8)))
        # grow text masks over stray glyph parts (descenders, diacritics) that touch them
        med = cv2.medianBlur(I.astype(np.uint8), 41).astype(np.float32)
        cand = (np.abs(I - med).max(2) > 45).astype(np.uint8)
        ncc, lab, stats, _ = cv2.connectedComponentsWithStats(cand, connectivity=8)
        base = {n: m.copy() for n, m in masks.items()}
        for n in masks:
            if not n.startswith('t'):
                continue
            ids = np.unique(lab[(masks[n] > 0) & (cand > 0)])
            grow = np.zeros(shape[:2], np.float32)
            for c in ids:
                if c == 0:
                    continue
                x, y, w, h, area = stats[c]
                if w < 260 and h < 200:
                    grow[lab == c] = 1
            grow = cv2.dilate(grow, np.ones((9, 9), np.uint8))
            for o in base:
                if o != n:
                    grow = grow * (1 - (base[o] > 0))
            masks[n] = np.maximum(masks[n], grow)
        hole = np.zeros(shape[:2], np.float32)
        for n, s in sc['layers'].items():
            if s.get('key') == 'orange':
                ko = ((I[..., 0] - I[..., 2]) > 50).astype(np.float32)
                ko = cv2.dilate(ko, np.ones((5, 5), np.uint8))
                hole = np.maximum(hole, masks[n] * ko)
            elif not s.get('keep_plate'):
                hole = np.maximum(hole, masks[n])
        for reg in sc.get('erase', []):
            hole = np.maximum(hole, region_mask(shape, reg))
        hole_d = cv2.dilate(hole, np.ones((13, 13), np.uint8))
        Ib = cv2.GaussianBlur(I, (3, 3), 0)
        B = pushpull(Ib, 1 - hole_d)
        B = cv2.GaussianBlur(B, (9, 9), 3) * hole_d[..., None] + Ib * (1 - hole_d[..., None])
        # pass 2: text only needs its own glyph pixels erased, so the poster texture,
        # rays and marble veins between letters survive in the plate
        dist1 = np.abs(I - cv2.GaussianBlur(B, (5, 5), 1.5)).max(2)
        hole2 = np.zeros(shape[:2], np.float32)
        for n, s in sc['layers'].items():
            if n.startswith('t') and s.get('tight', True):
                t0 = s.get('t0', 14)
                glyph = ((dist1 - t0) / (s['T'] - t0) > 0.01).astype(np.uint8)
                glyph = cv2.dilate(glyph, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))).astype(np.float32)
                hole2 = np.maximum(hole2, glyph * masks[n])
            elif s.get('key') == 'orange' or s.get('keep_plate'):
                pass
            else:
                hole2 = np.maximum(hole2, masks[n])
        if 'key' in str(sc['layers']):
            hole2 = np.maximum(hole2, hole * (1 - np.maximum.reduce([masks[n] for n in masks if n.startswith('t')] or [hole * 0])))
        for reg in sc.get('erase', []):
            hole2 = np.maximum(hole2, region_mask(shape, reg))
        hole_d = cv2.dilate(hole2, np.ones((5, 5), np.uint8))
        B = pushpull(Ib, 1 - hole_d)
        B = cv2.GaussianBlur(B, (9, 9), 3) * hole_d[..., None] + Ib * (1 - hole_d[..., None])
        # plate: original outside holes, fill inside (keep a little grain from the source)
        grain = np.random.default_rng(i).normal(0, 2.2, I.shape[:2]).astype(np.float32)[..., None]
        hs = cv2.GaussianBlur(hole_d, (7, 7), 2)[..., None]
        plate = I * (1 - hs) + (B + grain) * hs
        rgb = np.clip(plate, 0, 255).astype(np.uint8)
        Image.fromarray(rgb).resize((round(rgb.shape[1] * K), round(rgb.shape[0] * K)), Image.LANCZOS) \
            .save(f'{OUT}/s{i}_plate.jpg', quality=93)
        entry = {'plate': {'x': round(-P * K, 1), 'y': round(-P * K, 1)}, 'layers': {}}
        Bl = cv2.GaussianBlur(B, (5, 5), 1.5)
        diff = I - Bl
        dist = np.abs(diff).max(2)
        for n, s in sc['layers'].items():
            m = masks[n]
            t0 = s.get('t0', 14)
            a = np.clip((dist - t0) / (s['T'] - t0), 0, 1)
            if s.get('key') == 'orange':
                a = a * np.clip((I[..., 0] - I[..., 2] - 40) / 60, 0, 1)
            if s.get('kill_ring') or s.get('ring_part'):
                ring = cv2.GaussianBlur(region_mask(shape, ('ring', (383, 880, 186, 258))), (9, 9), 3)
                hsv = cv2.cvtColor(I.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
                whiteish = ((hsv[..., 1] < 70) & (hsv[..., 2] > 105)).astype(np.float32)
                whiteish = cv2.GaussianBlur(cv2.morphologyEx(whiteish, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), (5, 5), 1)
                share = ring * (1 - whiteish)          # ring-band pixels that are not feather
                ar = a * share                          # ring drawn first, feather over it:
                a = ar if s.get('ring_part') else (a - ar) / np.maximum(1 - ar, 1e-3)   # exact 'over' split
            if s.get('kill_line'):
                y0, y1 = s['kill_line']
                band = np.zeros(shape[:2], np.float32); band[y0 + P:y1 + P] = 1
                lum = I.mean(2)
                a = a * (1 - band * (lum < 150))
            mm = cv2.GaussianBlur(m, (5, 5), 1.2)
            alpha = a * mm
            col = Bl + diff / np.maximum(a, 0.02)[..., None]
            col = np.where(a[..., None] > 0.02, col, I)
            ys, xs = np.where(alpha > 0.004)
            if len(ys) == 0:
                print('empty', i, n); continue
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            info = save_rgba(f's{i}_{n}', col[y0:y1, x0:x1], alpha[y0:y1, x0:x1], x0 - P, y0 - P)
            entry['layers'][n] = info
            if n == 't2b' and i == 8:   # gold-tinted copy of the word "يحرق"
                gcol = col.copy()
                word = region_mask(shape, ('rect', (446, 1166, 594, 1244)))[..., None]
                gold = np.array([255, 158, 0], np.float32)
                gcol = gcol * (1 - word) + gold * word
                entry['layers']['t2b_gold'] = save_rgba('s8_t2b_gold', gcol[y0:y1, x0:x1], alpha[y0:y1, x0:x1], x0 - P, y0 - P)
        manifest[f's{i}'] = entry
        print('scene', i, list(entry['layers']))
    json.dump(manifest, open(f'{OUT}/manifest.json', 'w'), indent=1)


if __name__ == '__main__':
    main()
