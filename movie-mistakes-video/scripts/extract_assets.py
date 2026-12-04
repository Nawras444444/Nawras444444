"""Crop the uploaded 2x3 / 2x2 grid sheets into individual assets.
Props/ronin: white background removed (flood fill from the crop border).
Scenes: drawn panel border trimmed, kept opaque (full-bleed).
Usage: python3 scripts/extract_assets.py <uploads_dir>
"""
import sys, os
import numpy as np
from PIL import Image

U = sys.argv[1].rstrip('/') + '/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')


def tight(a, box, pad=14, thr=225):
    x0, y0, x1, y1 = box
    sub = a[y0:y1, x0:x1]
    ys, xs = np.where(sub.min(axis=2) < thr)
    return (max(x0, x0 + xs.min() - pad), max(y0, y0 + ys.min() - pad),
            min(x1, x0 + xs.max() + pad), min(y1, y0 + ys.max() + pad))


def cutout(rgb):
    """Alpha = 0 for near-white pixels connected to the border (geodesic dilation)."""
    white = (rgb.min(axis=2) > 232) & (rgb.max(axis=2) - rgb.min(axis=2) < 18)
    seed = np.zeros_like(white)
    seed[0, :] = seed[-1, :] = seed[:, 0] = seed[:, -1] = True
    seed &= white
    while True:
        g = seed.copy()
        g[1:] |= seed[:-1]; g[:-1] |= seed[1:]; g[:, 1:] |= seed[:, :-1]; g[:, :-1] |= seed[:, 1:]
        g &= white
        if (g == seed).all():
            break
        seed = g
    alpha = np.where(seed, 0, 255).astype(np.uint8)
    # 1px soft edge to hide JPEG fringe
    soft = alpha.astype(float)
    soft[1:-1, 1:-1] = (soft[1:-1, 1:-1] * 4 + soft[:-2, 1:-1] + soft[2:, 1:-1] + soft[1:-1, :-2] + soft[1:-1, 2:]) / 8
    return np.dstack([rgb, soft.clip(0, 255).astype(np.uint8)])


def save_prop(a, box, folder, name, inset=0, label_cut=0):
    x0, y0, x1, y1 = box
    box = tight(a, (x0 + inset, y0 + inset, x1 - inset, y1 - inset - label_cut))
    x0, y0, x1, y1 = box
    img = cutout(a[y0:y1, x0:x1].astype(np.uint8))
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, folder, name + '.png'), optimize=True)


def load(f):
    return np.asarray(Image.open(U + f).convert('RGB')).astype(int)


def grid(f, rows, names, folder, splits=None, **kw):
    """rows: (y0, y1) per row; splits: x where the right cell starts, per row (default 384)."""
    a = load(f)
    i = 0
    for ri, r in enumerate(rows):
        sx = splits[ri] if splits else 384
        for c in ((0, sx), (sx, 768)):
            if names[i]:
                save_prop(a, (c[0], r[0], c[1], r[1]), folder, names[i], **kw)
            i += 1


def save_raw(a, box, name):
    x0, y0, x1, y1 = box
    Image.fromarray(cutout(a[y0:y1, x0:x1].astype(np.uint8)), 'RGBA').save(
        os.path.join(OUT, 'props', name + '.png'), optimize=True)


# --- Ronin (pose order matches the brief: 01 open hand, 03 squat, 05 thinking, 07 finger up, 10 both hands)
grid('36298bc6-image.jpg', [(15, 466), (466, 900), (900, 1370)],
     [f'ronin_{i:02d}' for i in range(1, 7)], 'ronin')
grid('c070104e-image.jpg', [(10, 694), (694, 1370)],
     [f'ronin_{i:02d}' for i in range(7, 11)], 'ronin')

# --- Prop grids
grid('8bcf7fe5-image.jpg', [(40, 470), (470, 895), (895, 1340)],
     ['prop_clapperboard', 'prop_movie_popcorn', 'prop_knife_plug',
      'prop_bleeding_danger', 'prop_bandage_stabilize', None], 'props', splits=[392, 384, 384])
a = load('8bcf7fe5-image.jpg')  # phone sits inside a drawn square: crop inside it (frameless rule)
save_raw(a, (428, 972, 725, 1277), 'prop_emergency_phone')

grid('8e9c228e-image.jpg', [(25, 496), (496, 890), (890, 1360)],
     ['prop_snake_fangs', 'prop_stopwatch', 'prop_bloodstream',
      None, 'prop_calm_heart', 'prop_low_arm'], 'props', splits=[384, 389, 410])
save_raw(load('8e9c228e-image.jpg'), (389, 517, 729, 862), 'prop_mouth_poison')  # inside its drawn box
grid('e6ada1aa-image.jpg', [(20, 490), (490, 915), (915, 1340)],
     ['prop_car_door_cutaway', 'prop_bullet_paper', 'prop_car_engine',
      'prop_bullet_deflect', 'prop_wheel_rim', 'prop_shield_check'], 'props', splits=[384, 410, 384])
# labeled sheet: black cell lines at x=384, y=458/917; filename labels in the bottom ~62px of each cell
grid('819db0db-image.jpg', [(0, 458), (458, 917), (917, 1376)],
     ['prop_running_man_smoke', 'prop_toxic_cloud', 'prop_lungs_smoke',
      'prop_fire_vs_smoke', 'prop_clean_air_layer', 'prop_exit_sign'], 'props',
     inset=5, label_cut=62)

# --- Scenes (opaque, panel border trimmed)
a = load('3b49b780-image.jpg')
names = ['scene_movie_hero_knife', 'scene_desert_snake', 'scene_car_shootout',
         'scene_burning_hallway', 'scene_hospital_er', 'scene_crawling_smoke']
os.makedirs(os.path.join(OUT, 'scenes'), exist_ok=True)
i = 0
for (y0, y1) in [(0, 450), (462, 913), (925, 1375)]:
    for (x0, x1) in [(0, 378), (389, 767)]:
        Image.fromarray(a[y0 + 8:y1 - 7, x0 + 8:x1 - 7].astype(np.uint8)).save(
            os.path.join(OUT, 'scenes', names[i] + '.png'), optimize=True)
        i += 1
print('done')
