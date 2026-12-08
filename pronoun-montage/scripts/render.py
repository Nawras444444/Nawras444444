"""Beat-synced pronoun montage: one grid panel per sung word, music only from the source video.

usage: python3 render.py [--still T ...]   (no args = full render to out/pronoun_montage.mp4)
"""
import json, math, os, subprocess, sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from crop_panels import BOXES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1080, 1920, 60
MUSIC_END = 45.25          # TikTok outro starts right after
END = 46.15                # short silent outro: zoom out to the 6 sheets
BOX_W, BOX_H, CARD_CY = 900, 1380, 840
CAP_Y = 1738
CREAM, INK = (246, 232, 205), (28, 24, 21)
FONT = '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'
SHUTTER = 0.75             # 270 degree motion blur
BLUR_SAMPLES = 5

KANA = {
    'watashi': 'わたし', 'atashi': 'あたし', 'atai': 'あたい', 'asshi': 'あっし', 'watakushi': 'わたくし',
    'atakushi': 'あたくし', 'ore': 'おれ', 'ora': 'おら', 'oresama': 'おれさま', 'boku': 'ぼく',
    'bokuchan': 'ぼくちゃん', 'jibun': 'じぶん', 'uchi': 'うち', 'oira': 'おいら', 'washi': 'わし',
    'ware': 'われ', 'wagahai': 'わがはい', 'sessha': 'せっしゃ', 'sesshou': 'せっしょう',
    'soregashi': 'それがし', 'wate': 'わて', 'ate': 'あて', 'wai': 'わい', 'achiki': 'あちき',
    'warawa': 'わらわ', 'maro': 'まろ', 'oidon': 'おいどん', 'kochira': 'こちら', 'touhou': 'とうほう',
    'shousei': 'しょうせい', 'temae': 'てまえ',
}
SHEET = {f'{g}_{n}': g for g, b in BOXES.items() for n in b}
CENTER = {f'{g}_{n}': ((b[0] + b[2]) / 2 / 768, (b[1] + b[3]) / 2 / 1376)
          for g, bx in BOXES.items() for n, b in bx.items()}


def panel_for(word):
    if word == 'temae':
        return 'g6_temae'
    return next(k for k in SHEET if k.split('_', 1)[1] == word and SHEET[k] != 'g6')


# ---------------------------------------------------------------- easing
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease_out_cubic(p):
    return 1 - (1 - p) ** 3


def ease_in_cubic(p):
    return p ** 3


def ease_out_back(p, c=1.9):
    return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2


def ease_in_out_cubic(p):
    return 4 * p ** 3 if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


# ---------------------------------------------------------------- timeline
class Shot:
    def __init__(self, t0, panel, word, kind, dur=0.0, D=1150, d=(1, 0), amp=0.0, shake=0.0, rot=0.0,
                 flash=False, phase=0.0):
        self.t0, self.panel, self.word, self.kind, self.dur = t0, panel, word, kind, dur
        self.D, self.dir, self.amp, self.shake, self.rot, self.flash, self.phase = D, d, amp, shake, rot, flash, phase
        self.start = t0 - (1 / FPS if kind == 'punch' else 0.6 * dur)


def build_shots():
    tm = json.load(open(os.path.join(ROOT, 'timing.json')))
    shots = []

    def prev():
        return shots[-1] if shots else None

    # pass 1: slow list, camera slides across each sheet, zooms through on sheet change
    for i, (t, w) in enumerate(tm['pass1_slow']):
        p = panel_for(w)
        pv = prev()
        if pv is None or SHEET[pv.panel] != SHEET[p]:
            shots.append(Shot(t, p, w, 'zoom', dur=0.15))
        else:
            dx = CENTER[p][0] - CENTER[pv.panel][0]
            dy = (CENTER[p][1] - CENTER[pv.panel][1]) * 1.79
            n = math.hypot(dx, dy) or 1
            shots.append(Shot(t, p, w, 'slide', dur=0.12, d=(dx / n, dy / n), phase=i))
    # pass 2: fast list, one word per beat
    p2 = tm['pass2_fast']
    whips = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    for k, w in enumerate(p2['words']):
        t = p2['start'] + k * p2['period']
        p = panel_for(w)
        if k == 0:
            shots.append(Shot(t, p, w, 'zoom', dur=0.12, flash=True, shake=26))
        elif SHEET[p] != SHEET[prev().panel]:
            shots.append(Shot(t, p, w, 'zoom', dur=0.11, shake=14))
        elif k % 4 == 0:
            shots.append(Shot(t, p, w, 'whip', dur=0.09, D=1350, d=whips[(k // 4) % 4], shake=10))
        else:
            shots.append(Shot(t, p, w, 'punch', amp=0.10, shake=14, rot=1.2 * (-1) ** k, phase=k))
    # pass 3: watashi/atashi/atai/asshi repeats, alternating the sheet-6 close-ups and sheet-1 characters
    A = {'watashi': 'g6_watashi_cu', 'atashi': 'g6_atashi_cu', 'atai': 'g6_atai_dyn', 'asshi': 'g6_asshi_sil'}
    B = {w: f'g1_{w}' for w in A}
    plan = [A] * 4 + [B] * 4 + [A] * 4 + [B, A, B, A, B, B] + [A] * 4 + [B] * 4
    for k, (t, w) in enumerate(tm['pass3_repeat']):
        if w == 'watashi_finale':
            shots.append(Shot(t, 'g6_watashi_fin', 'watashi', 'zoom', dur=0.2, flash=True, shake=30))
            continue
        p = plan[k][w]
        if k == 0:
            shots.append(Shot(t, p, w, 'zoom', dur=0.1, flash=True, shake=30, rot=2.5))
        elif w == 'watashi':
            shots.append(Shot(t, p, w, 'whip', dur=0.08, D=1400, d=whips[k // 4 % 4], shake=22, rot=-2))
        else:
            shots.append(Shot(t, p, w, 'punch', amp=0.14, shake=24, rot=2.2 * (-1) ** k, phase=k))
    shots.sort(key=lambda s: s.start)
    return shots


SHOTS = build_shots()
STARTS = np.array([s.start for s in SHOTS])
SHOT_T0 = np.array([s.t0 for s in SHOTS])
P2_START = json.load(open(os.path.join(ROOT, 'timing.json')))['pass2_fast']['start']
PERIOD = 0.4878
BEATS = np.arange(P2_START, 44.9, PERIOD)

# ---------------------------------------------------------------- assets (built lazily per process)
A = {}


def make_card(name):
    im = Image.open(os.path.join(ROOT, 'panels', f'{name}.png')).convert('RGB')
    r = min(BOX_W / im.width, BOX_H / im.height)
    w, h = round(im.width * r), round(im.height * r)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 70, 2))
    B, SH = 6, 48
    size = (w + 2 * B + 2 * SH, h + 2 * B + 2 * SH)
    sh = Image.new('L', size, 0)
    ImageDraw.Draw(sh).rectangle([SH + 4, SH + 24, SH + w + 2 * B + 4, SH + 24 + h + 2 * B], fill=140)
    layer = Image.new('RGBA', size, (40, 16, 4, 0))
    layer.putalpha(sh.filter(ImageFilter.GaussianBlur(20)))
    ImageDraw.Draw(layer).rectangle([SH, SH, SH + w + 2 * B - 1, SH + h + 2 * B - 1], fill=INK + (255,))
    layer.paste(im, (SH + B, SH + B))
    return layer, (w, h)


def make_caption(word):
    txt = KANA[word]
    f = ImageFont.truetype(FONT, 132)
    l, t, r, b = f.getbbox(txt, stroke_width=12)
    im = Image.new('RGBA', (r - l + 40, b - t + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    o = (20 - l, 20 - t)
    d.text((o[0] + 5, o[1] + 9), txt, font=f, fill=(60, 22, 4, 150), stroke_width=12, stroke_fill=(60, 22, 4, 150))
    d.text(o, txt, font=f, fill=INK, stroke_width=12, stroke_fill=INK)
    d.text(o, txt, font=f, fill=CREAM, stroke_width=2, stroke_fill=CREAM)
    return im


def make_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.44) / H) ** 2 * 0.7)
    t = np.clip(r / 0.72, 0, 1)[..., None] ** 1.7
    c0, c1 = np.array([227, 116, 43], np.float32), np.array([148, 60, 17], np.float32)
    bg = c0 * (1 - t) + c1 * t + np.random.default_rng(1).normal(0, 2.5, (H, W, 1))
    return np.clip(bg, 0, 255).astype(np.uint8)


def make_speedlines(seed):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy = W / 2, CARD_CY
    th = (np.arctan2(yy - cy, xx - cx) + math.pi) / (2 * math.pi)
    rr = np.hypot(xx - cx, yy - cy)
    rng = np.random.default_rng(seed)
    n = 84
    slot = np.minimum((th * n).astype(int), n - 1)
    frac = th * n - slot
    width = rng.uniform(0.06, 0.32, n)[slot]
    r0 = rng.uniform(420, 760, n)[slot]
    edge = np.clip((width - np.abs(frac - 0.5) * 2 * width * 1.6) / 0.05 + 0.5, 0, 1)
    edge *= (np.abs(frac - 0.5) < width / 2 + 0.03)
    return (edge * np.clip((rr - r0) / 380, 0, 1)).astype(np.float16)


def make_wall():
    gap, m = 40, 60
    wall = Image.new('RGB', (3 * 768 + 2 * gap + 2 * m, 2 * 1376 + gap + 2 * m), (182, 86, 28))
    origin = {}
    for i, g in enumerate(['g1', 'g2', 'g3', 'g4', 'g5', 'g6']):
        x, y = m + (i % 3) * (768 + gap), m + (i // 3) * (1376 + gap)
        wall.paste(Image.open(os.path.join(ROOT, 'src', f'{g}.jpg')).convert('RGB'), (x, y))
        origin[g] = (x, y)
    return wall, origin


def asset(key):
    if key not in A:
        kind, name = key.split(':', 1)
        A[key] = {'card': make_card, 'cap': make_caption, 'lines': lambda s: make_speedlines(int(s)),
                  'bg': lambda _: make_bg(), 'wall': lambda _: make_wall()}[kind](name)
    return A[key]


# ---------------------------------------------------------------- drawing
LUT = {}


def paste_xf(frame, img, cx, cy, s, rot, alpha):
    """Paste RGBA img centered at (cx,cy), scaled by s, rotated rot degrees, subpixel exact."""
    w, h = img.size
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    ex = abs(w * s / 2 * ca) + abs(h * s / 2 * sa)
    ey = abs(w * s / 2 * sa) + abs(h * s / 2 * ca)
    X0, Y0 = max(math.floor(cx - ex), 0), max(math.floor(cy - ey), 0)
    X1, Y1 = min(math.ceil(cx + ex) + 1, W), min(math.ceil(cy + ey) + 1, H)
    if X1 <= X0 or Y1 <= Y0 or alpha <= 0.003 or s <= 0.01:
        return
    i = 1 / s
    a11, a12, a21, a22 = ca * i, sa * i, -sa * i, ca * i
    dx, dy = X0 - cx, Y0 - cy
    out = img.transform((X1 - X0, Y1 - Y0), Image.AFFINE,
                        (a11, a12, w / 2 + a11 * dx + a12 * dy, a21, a22, h / 2 + a21 * dx + a22 * dy),
                        resample=Image.BICUBIC)
    if alpha < 0.997:
        q = round(alpha * 64)
        if q not in LUT:
            LUT[q] = [int(v * q / 64) for v in range(256)]
        out.putalpha(out.getchannel('A').point(LUT[q]))
    frame.paste(out, (X0, Y0), out)


def shot_index(t):
    return int(np.searchsorted(STARTS, t, side='right')) - 1


def beat_pulse(sh, t):
    """Extra pulse on beats that do not start a new shot (e.g. long holds)."""
    if t < P2_START or t > MUSIC_END:
        return 1.0, 0.0, 0.0
    b = BEATS[BEATS <= t]
    if not len(b):
        return 1.0, 0.0, 0.0
    b = b[-1]
    if np.min(np.abs(SHOT_T0 - b)) < 0.06:
        return 1.0, 0.0, 0.0
    u = t - b
    e = math.exp(-13 * u)
    return 1 + 0.035 * e, 10 * e * math.sin(2 * math.pi * 19 * u), 1.0 * e * math.cos(2 * math.pi * 8 * u)


def xform(sh, t):
    """(dx, dy, scale, rot, alpha) of a shot's card at time t, ignoring its exit."""
    u = t - sh.start
    tau = max(t - sh.t0, 0)
    s = 1 + 0.035 * ease_in_out_cubic(clamp(tau / 1.1))
    dx = dy = rot = 0.0
    al = 1.0
    if sh.kind in ('slide', 'whip'):
        e = ease_out_cubic(clamp(u / sh.dur))
        dx += (1 - e) * sh.D * sh.dir[0]
        dy += (1 - e) * sh.D * sh.dir[1]
        te = u - sh.dur
        if te > 0:
            s += 0.05 * math.exp(-7 * te) * math.sin(2 * math.pi * 3.2 * te)
    elif sh.kind == 'zoom':
        p = clamp(u / sh.dur)
        s *= 0.45 + 0.55 * ease_out_back(p)
        al = clamp(u / (sh.dur * 0.45))
    elif sh.kind == 'punch':
        s *= 1 + sh.amp * (1 - ease_out_cubic(clamp(u / 0.22)))
    if sh.shake and u > 0:
        d = math.exp(-11 * u)
        dx += sh.shake * d * math.sin(2 * math.pi * 21 * u + sh.phase)
        dy += sh.shake * d * math.cos(2 * math.pi * 17 * u + sh.phase * 1.3)
        rot += sh.rot * d * math.cos(2 * math.pi * 7 * u)
    ps, px, pr = beat_pulse(sh, t)
    return dx + px, dy, s * ps, rot + pr, al


def exit_xform(prev, nxt, t, base):
    dx, dy, s, rot, al = base
    p = clamp((t - nxt.start) / nxt.dur) if nxt.dur else 1
    if nxt.kind in ('slide', 'whip'):
        e = ease_out_cubic(p)
        dx -= e * nxt.D * nxt.dir[0]
        dy -= e * nxt.D * nxt.dir[1]
    elif nxt.kind == 'zoom':
        s *= 1 + 0.9 * ease_in_cubic(p)
        al *= 1 - p
    else:
        al = 0
    return dx, dy, s, rot, al


def lines_alpha(t):
    if t < P2_START or t >= MUSIC_END:
        return 0, 0
    b = BEATS[BEATS <= t]
    k = len(b) - 1
    u = t - b[-1] if len(b) else 0
    if t < 31.19:
        return 0.08 * (0.45 + 0.55 * math.exp(-6 * u)), k
    if t < 44.85:
        return 0.17 * (0.35 + 0.65 * math.exp(-7 * u)), k
    return 0.22 * math.exp(-3 * (t - 44.85)), k


def card_center(sh, x):
    return W / 2 + x[0], CARD_CY + x[1]


def render_main(t):
    arr = asset('bg:0')
    la, k = lines_alpha(t)
    if la > 0.004:
        m = asset(f'lines:{k % 4}').astype(np.float32)[..., None] * la
        arr = (arr * (1 - m) + np.array(CREAM, np.float32) * m).astype(np.uint8)
    frame = Image.fromarray(arr)
    i = shot_index(t)
    if i >= 0:
        sh = SHOTS[i]
        pv = SHOTS[i - 1] if i > 0 else None
        if pv is not None and sh.kind != 'punch' and t < sh.start + sh.dur:
            x = exit_xform(pv, sh, t, xform(pv, t))
            cx, cy = card_center(pv, x)
            paste_xf(frame, asset('card:' + pv.panel)[0], cx, cy, x[2], x[3], x[4])
        x = xform(sh, t)
        cx, cy = card_center(sh, x)
        paste_xf(frame, asset('card:' + sh.panel)[0], cx, cy, x[2], x[3], x[4])
        # caption pops a few frames after the card
        u = t - sh.t0 + 0.03
        if u > 0:
            cs = 0.55 + 0.45 * ease_out_back(clamp(u / 0.14), 2.4)
            paste_xf(frame, asset('cap:' + sh.word), W / 2, CAP_Y, cs, 0, clamp(u / 0.06))
        if sh.flash and t >= sh.t0:
            fa = 0.8 * math.exp(-(t - sh.t0) / 0.07)
            frame = Image.blend(frame, Image.new('RGB', (W, H), CREAM), fa)
    # progress bar
    d = ImageDraw.Draw(frame)
    d.rectangle([90, 1868, 990, 1873], fill=(160, 70, 24))
    d.rectangle([90, 1868, 90 + int(900 * clamp(t / MUSIC_END)), 1873], fill=CREAM)
    return np.asarray(frame)


def render_wall(t):
    wall, origin = asset('wall:0')
    sh = SHOTS[-1]
    x = xform(sh, MUSIC_END)
    _, (fw, fh) = asset('card:' + sh.panel)
    b = BOXES['g6']['watashi_fin']
    k0 = fw * x[2] / (b[2] - b[0])
    pc = (origin['g6'][0] + (b[0] + b[2]) / 2, origin['g6'][1] + (b[1] + b[3]) / 2)
    sc = card_center(sh, x)
    p0 = (pc[0] - (sc[0] - W / 2) / k0, pc[1] - (sc[1] - H / 2) / k0)
    k1 = min(1000 / wall.width, 1760 / wall.height)
    p1 = (wall.width / 2, wall.height / 2 + 30)
    e = ease_in_out_cubic(clamp((t - MUSIC_END) / 0.6))
    k = math.exp(math.log(k0) * (1 - e) + math.log(k1) * e)
    px, py = p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] - p0[1]) * e
    src, f = wall, 1.0
    if k < 0.5:
        if 'wall_half' not in A:
            A['wall_half'] = wall.resize((wall.width // 2, wall.height // 2), Image.LANCZOS)
        src, f = A['wall_half'], 0.5
    i = 1 / k * f
    frame = Image.fromarray(asset('bg:0')).copy()
    frame.paste(src.transform((W, H), Image.AFFINE, (i, 0, px * f - W / 2 * i, 0, i, py * f - H / 2 * i),
                              resample=Image.BICUBIC, fillcolor=(148, 60, 17)))
    fade = clamp((t - (END - 0.4)) / 0.4)
    if fade > 0:
        frame = Image.blend(frame, Image.new('RGB', (W, H), (12, 8, 6)), fade)
    return np.asarray(frame)


def render(t):
    return render_wall(t) if t >= MUSIC_END else render_main(t)


def moving(t):
    i = shot_index(t)
    if i < 0:
        return False
    sh = SHOTS[i]
    if MUSIC_END - 0.02 <= t <= MUSIC_END + 0.6:
        return True
    lim = sh.dur + 0.03 if sh.kind != 'punch' else 0.1
    return t - sh.start < lim or (i + 1 < len(SHOTS) and SHOTS[i + 1].start - t < 1.5 / FPS)


def motion_px(a, b):
    """Rough on-screen travel of the visible cards between times a and b."""
    if b >= MUSIC_END:
        return 400
    worst = 0
    for t0, t1 in ((a, b),):
        i = shot_index(t1)
        for j in (i - 1, i):
            if j < 0:
                continue
            x0, x1 = xform(SHOTS[j], t0), xform(SHOTS[j], t1)
            if j == i - 1 and i >= 0 and SHOTS[i].kind != 'punch':
                x0, x1 = exit_xform(SHOTS[j], SHOTS[i], t0, x0), exit_xform(SHOTS[j], SHOTS[i], t1, x1)
            d = abs(x1[0] - x0[0]) + abs(x1[1] - x0[1]) + abs(x1[2] - x0[2]) * 700 + abs(x1[3] - x0[3]) * 12
            worst = max(worst, d)
    return worst


def frame_at(f):
    t = f / FPS
    if not moving(t):
        return render(t)
    half = 0.5 * SHUTTER / FPS
    n = int(min(28, max(BLUR_SAMPLES, math.ceil(motion_px(t - half, t + half) / 9) + 1)))
    acc = np.zeros((H, W, 3), np.float32)
    for j in range(n):
        acc += render(t + (j / (n - 1) - 0.5) * 2 * half)
    return (acc / n + 0.5).astype(np.uint8)


def render_chunk(args):
    a, b, path = args
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
                          '-pix_fmt', 'yuv420p', '-tune', 'animation', path], stdin=subprocess.PIPE)
    for f in range(a, b):
        p.stdin.write(frame_at(f).tobytes())
    p.stdin.close()
    assert p.wait() == 0, path
    return path


def main():
    work, out = os.path.join(ROOT, 'work'), os.path.join(ROOT, 'out')
    os.makedirs(out, exist_ok=True)
    if len(sys.argv) > 2 and sys.argv[1] == '--still':
        for ts in sys.argv[2:]:
            Image.fromarray(frame_at(round(float(ts) * FPS))).save(os.path.join(work, f'still_{ts}.png'))
        return
    total = round(END * FPS)
    n = 8
    bounds = [round(total * i / n) for i in range(n + 1)]
    jobs = [(bounds[i], bounds[i + 1], os.path.join(work, f'chunk_{i}.mp4')) for i in range(n)]
    with Pool(4) as pool:
        parts = pool.map(render_chunk, jobs, chunksize=1)
    lst = os.path.join(work, 'chunks.txt')
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-i', os.path.join(ROOT, 'src', 'music.wav'),
                    '-filter_complex', f'[1:a]atrim=0:{MUSIC_END},afade=t=out:st={MUSIC_END - 0.15}:d=0.15,'
                    f'apad=whole_dur={END}[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                    '-movflags', '+faststart', '-t', str(END), os.path.join(out, 'pronoun_montage.mp4')], check=True)
    print('done', os.path.join(out, 'pronoun_montage.mp4'))


if __name__ == '__main__':
    main()
