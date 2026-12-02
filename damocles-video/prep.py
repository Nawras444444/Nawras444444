"""Build clean background plates and animatable cutouts from the 9 scene images.

Text baked into the generated images is removed (it is rebuilt as live, animated type in
index.html). Objects that need to move independently are cut into transparent layers.
Writes assets/*.jpg|png and assets/layout.json (bboxes in source px).
"""
import json
import os

import cv2
import numpy as np

from prep_lib import (SRC_H, SRC_W, diff_mask, ell, fill, fill_holes, gold_mask, load, matte,
                      rect_mask, sat_lum, save_jpg, save_rgba)

OUT = 'assets'
os.makedirs(OUT, exist_ok=True)
L = {}
debug = []
yy, xx = np.mgrid[0:SRC_H, 0:SRC_W]


def text_mask(img, boxes, thr, dil):
    return diff_mask(img, rect_mask(boxes), thr, dil)


def spec_mask(img, hard, gamma=2.0):
    """White layer whose alpha follows the object's highlights (for light sweeps)."""
    _, _, V = sat_lum(img)
    a = (V ** gamma) * cv2.GaussianBlur(hard.astype(np.float32), (0, 0), 1.0)
    return np.ones_like(img), np.clip(a, 0, 1)


def biggest(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)


# ---------------- Scene 1: crown + ring ----------------
im = load('src/s1.jpg')
t = text_mask(im, [(70, 112, 712, 525)], 0.07, 6)
CX, CY, R = 383.7, 896.8, 296.0
dist = np.sqrt((xx - CX) ** 2 + (yy - CY) ** 2)
crown = gold_mask(im, 0.3, 0.2)
crown[:700] = 0; crown[1120:] = 0; crown[:, :160] = 0; crown[:, 610:] = 0
crown = cv2.morphologyEx(crown, cv2.MORPH_CLOSE, ell(3))
ann = ((np.abs(dist - R) < 30) & (yy < 1075)).astype(np.uint8)
ann[cv2.dilate(crown, ell(3)) > 0] = 0
base = fill(im, t | ann, seed=11, feather=3)
ring_a = matte(im, base, ((np.abs(dist - R) < 9) & (yy < 1075)).astype(np.uint8), 0.02, 0.25, 1) * ann
L['s1_ring'] = save_rgba(f'{OUT}/s1_ring.png', im, ring_a)
w, a = spec_mask(im, crown, 2.6)
L['s1_crownspec'] = save_rgba(f'{OUT}/s1_crownspec.png', w, a)
save_jpg(f'{OUT}/s1_base.jpg', base)
debug.append((im, base))

# ---------------- Scene 2: palace + bust ----------------
im = load('src/s2.jpg')
H, S, V = sat_lum(im)
pal = gold_mask(im, 0.35, 0.2)
pal[565:] = 0; pal[:, :320] = 0
pal = fill_holes(biggest(cv2.morphologyEx(pal, cv2.MORPH_CLOSE, ell(2))))
bust = ((V > 0.30) & (S < 0.30)).astype(np.uint8)
bust[:872] = 0; bust[:, 460:] = 0
bust = biggest(fill_holes(cv2.morphologyEx(bust, cv2.MORPH_CLOSE, ell(4))))
t = text_mask(im, [(36, 606, 742, 866)], 0.07, 6)
t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, ell(14))
t[cv2.dilate(bust, ell(4)) > 0] = 0
warm = im[..., 2] - im[..., 0]
rays = ((warm > 0.035) & (yy > 470) & (yy < 1000)).astype(np.uint8)
rays[cv2.dilate(pal | bust, ell(3)) > 0] = 0
rays = cv2.dilate(rays, ell(6))
hole = t | rays | cv2.dilate(pal | bust, ell(7))
clean = fill(im, hole, seed=21, feather=6, known_ok=((warm < 0.03) & (V < 0.3)))
pal_a = matte(im, clean, pal, 0.05, 0.2, 2) * cv2.dilate(pal, ell(8))
bust_a = matte(im, clean, bust, 0.04, 0.16, 3) * cv2.dilate(bust, ell(8))
L['s2_palace'] = save_rgba(f'{OUT}/s2_palace.png', im, pal_a)
L['s2_bust'] = save_rgba(f'{OUT}/s2_bust.png', im, bust_a, pad_bottom=40)
save_jpg(f'{OUT}/s2_base.jpg', clean)
debug.append((im, clean))

# ---------------- Scene 3: throne ----------------
im = load('src/s3.jpg')
t = text_mask(im, [(52, 130, 712, 246), (158, 262, 614, 376)], 0.09, 5)
base = fill(im, t, seed=3)
save_jpg(f'{OUT}/s3_base.jpg', base)
debug.append((im, base))

# ---------------- Scene 4: floating treasure ----------------
im = load('src/s4.jpg')
t = text_mask(im, [(46, 890, 724, 1212)], 0.09, 5)
base = fill(im, t, seed=4)
bgc = np.median(base[1250:1350, 50:700].reshape(-1, 3), 0)
obj = (np.linalg.norm(base - bgc, axis=2) > 0.16).astype(np.uint8)
obj[860:] = 0
obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, ell(1))
n, lab, st, _ = cv2.connectedComponentsWithStats(obj)
obj = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 150]).astype(np.uint8)
clean = fill(base, cv2.dilate(obj, ell(10)), seed=41, feather=4)
obj_a = matte(base, clean, obj, 0.035, 0.14, 2) * cv2.dilate(obj, ell(12))
L['s4_treasure'] = save_rgba(f'{OUT}/s4_treasure.png', base, obj_a, pad=0)
save_jpg(f'{OUT}/s4_base.jpg', clean)
debug.append((im, clean))

# ---------------- Scene 5: the eye ----------------
im = load('src/s5.jpg')
H, S, V = sat_lum(im)
marble = ((V > 0.22) & (S < 0.2)).astype(np.uint8)
marble[:, 405:] = 0  # the face never reaches the text column
marble = cv2.dilate(biggest(marble), ell(3))
t = text_mask(im, [(400, 425, 740, 985)], 0.14, 5)
t[marble > 0] = 0
base = fill(im, t, seed=5, known_ok=(marble == 0))
blade = gold_mask(im, 0.35, 0.3)
blade[:470] = 0; blade[580:] = 0; blade[:, :190] = 0; blade[:, 290:] = 0
w, a = spec_mask(im, blade, 1.5)
L['s5_bladespec'] = save_rgba(f'{OUT}/s5_bladespec.png', w, a)
save_jpg(f'{OUT}/s5_base.jpg', base)
debug.append((im, base))

# ---------------- Scene 6: the hanging sword ----------------
im = load('src/s6.jpg')
H, S, V = sat_lum(im)
sword = gold_mask(im, 0.35, 0.25)
sword[:290] = 0; sword[1140:] = 0; sword[:, :280] = 0; sword[:, 490:] = 0
sword = biggest(fill_holes(cv2.morphologyEx(sword, cv2.MORPH_CLOSE, ell(3))))
thread = np.zeros_like(sword)
tx = []
for y in range(0, 318):
    seg = V[y, 380:445]
    x = 380 + int(np.argmax(seg))
    if seg.max() - np.median(seg) > 0.025:
        thread[y, x - 3:x + 4] = 1
        tx.append((x, y))
t = text_mask(im, [(30, 565, 346, 825), (424, 565, 726, 825)], 0.09, 5)
t[cv2.dilate(sword, ell(6)) > 0] = 0
hole = t | cv2.dilate(sword, ell(9)) | cv2.dilate(thread, ell(2))
hole[1060:1150, 360:420] = 1  # soft glow under the tip
clean = fill(im, hole, seed=61, feather=2.5)
sword_a = matte(im, clean, sword, 0.04, 0.16, 2) * cv2.dilate(sword, ell(9))
L['s6_sword'] = save_rgba(f'{OUT}/s6_sword.png', im, sword_a)
w, a = spec_mask(im, sword, 2.2)
L['s6_swordspec'] = save_rgba(f'{OUT}/s6_swordspec.png', w, a)
L['s6_thread'] = [list(tx[0]), list(tx[-1])]
save_jpg(f'{OUT}/s6_base.jpg', clean)
debug.append((im, clean))

# ---------------- Scene 7: rejecting the crown ----------------
im = load('src/s7.jpg')
t = text_mask(im, [(66, 262, 704, 510)], 0.07, 5)
base = fill(im, t, seed=7)
g = gold_mask(im, 0.28, 0.12)
g[:760] = 0; g[:, 520:] = 0
g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, ell(2))
ga = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.5)
L['s7_gold'] = save_rgba(f'{OUT}/s7_gold.png', im, np.clip(ga * 1.3, 0, 1))
save_jpg(f'{OUT}/s7_base.jpg', base)
debug.append((im, base))

# ---------------- Scene 8: the balance ----------------
im = load('src/s8.jpg')
H, S, V = sat_lum(im)
marble_ok = ((V > 0.78) & (S < 0.14)).astype(np.uint8)
t = text_mask(im, [(36, 66, 734, 312), (36, 1076, 734, 1332)], 0.06, 6)
B_, G_, R_ = im[..., 0], im[..., 1], im[..., 2]
ink = ((V < 0.55) | ((S > 0.3) & (H > 20) & (H < 70))).astype(np.uint8)
glow = ((R_ - B_) > 0.05).astype(np.uint8)
ink[:490] = 0; ink[880:] = 0; glow[:513] = 0; glow[880:] = 0
PX, PY = 384, 506  # beam pivot (centre knob)
beam = ink.copy(); beam[526:] = 0; beam[:, :150] = 0; beam[:, 618:] = 0
beam[:, 360:409] = 0
lpan = (ink | glow); lpan[:513] = 0; lpan[:, 330:] = 0
rpan = (ink | glow); rpan[:513] = 0; rpan[:, :440] = 0
knob_m = ((xx - PX) ** 2 + (yy - PY) ** 2 < 25 ** 2).astype(np.uint8) & ink
hole = cv2.dilate(beam, ell(9)) | cv2.dilate(lpan | rpan, ell(14))
protect = ((xx > 363) & (xx < 405)) | (((xx - PX) ** 2 + (yy - PY) ** 2) < 24 ** 2)
hole[protect] = 0
clean = fill(im, hole | t, seed=81, feather=2, known_ok=marble_ok)
for name, m in (('s8_beam', beam), ('s8_lpan', lpan), ('s8_rpan', rpan)):
    a = matte(im, clean, m & ink, 0.03, 0.15, 1) * cv2.dilate(m, ell(14))
    L[name] = save_rgba(f'{OUT}/{name}.png', im, a)
ka = cv2.GaussianBlur(cv2.dilate(knob_m, ell(1)).astype(np.float32), (0, 0), 0.8)
L['s8_knob'] = save_rgba(f'{OUT}/s8_knob.png', im, ka)
L['s8_pivot'] = [PX, PY]
save_jpg(f'{OUT}/s8_base.jpg', clean)
debug.append((im, clean))

# ---------------- Scene 9: finale ----------------
im = load('src/s9.jpg')
t = text_mask(im, [(28, 1102, 742, 1295)], 0.08, 6)
base = fill(im, t, seed=9)
ringg = gold_mask(im, 0.45, 0.45)
ringg[900:] = 0
ys, xs = np.where(ringg)
A = np.c_[2 * xs, 2 * ys, np.ones(len(xs))]
c = np.linalg.lstsq(A, xs ** 2 + ys ** 2, rcond=None)[0]
L['s9_ring'] = [float(c[0]), float(c[1]), float(np.sqrt(c[2] + c[0] ** 2 + c[1] ** 2))]
w, a = spec_mask(im, ringg, 1.2)
L['s9_ringspec'] = save_rgba(f'{OUT}/s9_ringspec.png', w, a)
save_jpg(f'{OUT}/s9_base.jpg', base)
debug.append((im, base))

json.dump(L, open(f'{OUT}/layout.json', 'w'), indent=1)
print(json.dumps(L))

rows = [np.vstack([cv2.resize(o, (256, 459)), cv2.resize(b, (256, 459))]) for o, b in debug]
cv2.imwrite('/tmp/claude-0/-home-user-Nawras444444/f8467902-ad34-54b5-ba1f-5bde6e5997d9/scratchpad/work/sheet.jpg',
            np.clip(np.hstack(rows) * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])
