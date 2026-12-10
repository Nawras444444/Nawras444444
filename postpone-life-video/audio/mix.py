"""Sound for the film: voice-over + licensed music bed + licensed and designed effects, on the film's own timeline.

    python audio/mix.py            -> out/mix.wav (48 kHz stereo, loudness-normalised later by ffmpeg)

Needs numpy + scipy and ffmpeg. Reads audio/timeline.json (node --experimental-strip-types audio/timeline.mjs),
public/audio/vo.flac, public/music/bed.mp3 and public/sfx/*.
"""
import json
import subprocess
import wave

import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 48000
rng = np.random.default_rng(7)
TL = json.load(open('audio/timeline.json'))
END = TL['end']
N = int(END * SR)


def load(path, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def place(buf, t, x, g=1.0, pan=0.0):
    """Add mono/stereo x into buf at time t (seconds)."""
    i = int(round(t * SR))
    if x.ndim == 1:
        x = np.stack([x * np.sqrt(0.5 * (1 - pan)), x * np.sqrt(0.5 * (1 + pan))], 1) * np.sqrt(2)
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += x[:n] * g


def env_curve(points, n=N):
    """Piecewise-linear gain curve in dB from [(t, dB), ...]."""
    t = np.arange(n) / SR
    ts, vs = zip(*points)
    return db(np.interp(t, ts, vs))


def bandnoise(d, lo, hi, order=2):
    n = int(d * SR)
    x = rng.standard_normal(n)
    sos = butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


# ── designed sounds (soft, short, low) ──
def whoosh(d=0.6, lo=250, hi=2600):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    # a sweep: three bands that rise and fall together
    for a, b, g in [(lo, lo * 3, 0.6), (lo * 2, hi, 1.0), (hi * 0.6, hi * 1.6, 0.35)]:
        x += bandnoise(d, a, min(b, SR / 2 - 100)) * g
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2.2
    e *= np.exp(-((t / d - 0.55) ** 2) / 0.08)
    x = norm(x * e)
    L = x * np.linspace(1.1, 0.7, n)
    R = x * np.linspace(0.7, 1.1, n)
    return np.stack([L, R], 1)


def swell(d=1.2):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = bandnoise(d, 900, 5200) * 0.6 + bandnoise(d, 300, 900) * 0.4
    e = (t / d) ** 2 * np.exp(-((t / d - 0.7) ** 2) / 0.05)
    return norm(x * e)


def riser(d=2.0):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n)
    k = 2048
    for s in range(0, n, k):  # a low-pass that opens over the rise
        fc = 200 + 3800 * (s / n) ** 2
        sos = butter(2, fc, btype='low', fs=SR, output='sos')
        out[s:s + k] = sosfilt(sos, x[s:s + k])
    e = (t / d) ** 2.4 * np.clip((d - t) / 0.06, 0, 1)
    return norm(out * e)


def bass(d=1.3, f0=58, f1=38):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 3.2) * np.clip(t / 0.008, 0, 1)


def wind(d):
    n = int(d * SR)
    t = np.arange(n) / SR
    out = []
    for seed in (1, 2):
        x = np.cumsum(rng.standard_normal(n))
        x -= np.convolve(x, np.ones(4801) / 4801, mode='same')
        sos = butter(2, [120, 700], btype='band', fs=SR, output='sos')
        x = sosfilt(sos, x)
        am = 0.6 + 0.4 * np.sin(2 * np.pi * t * (0.13 + 0.05 * seed) + seed)
        out.append(norm(x) * am)
    e = np.clip(t / 0.8, 0, 1) * np.clip((d - t) / 0.8, 0, 1)
    return np.stack(out, 1) * e[:, None]


def rain(d):
    n = int(d * SR)
    t = np.arange(n) / SR
    sos = butter(2, [1800, 9000], btype='band', fs=SR, output='sos')
    out = []
    for _ in (0, 1):
        x = sosfilt(sos, rng.standard_normal(n)) * 0.5
        drops = (rng.random(n) < 0.0009) * rng.standard_normal(n) * 6
        x += sosfilt(butter(2, [2500, 8000], btype='band', fs=SR, output='sos'), drops)
        out.append(norm(x))
    e = np.clip(t / 0.6, 0, 1) * np.clip((d - t) / 0.6, 0, 1)
    return np.stack(out, 1) * e[:, None]


SFX = json.load(open('public/sfx/sfx.json'))


def sfx(key):
    x = load('public/' + SFX[key]['src'], 2)
    return x / (np.abs(x).max() + 1e-9), SFX[key]['leadMs'] / 1000


# ── voice-over ──
vo = load('public/audio/vo.flac', 1)[:, 0]
vo = vo[:N] if len(vo) >= N else np.pad(vo, (0, N - len(vo)))
voiced = np.abs(vo) > 0.02
vo_rms = np.sqrt(np.mean(vo[voiced] ** 2))
vo *= db(-18) / vo_rms
VO = np.stack([vo, vo], 1)

# ducking key: the voice's envelope, fast attack, slow release
frame = 480
e = np.sqrt(np.convolve(vo ** 2, np.ones(frame) / frame, mode='same'))
active = (e > db(-40)).astype(float)
duck = np.zeros(N)
a_att, a_rel = 1 - np.exp(-1 / (0.04 * SR)), 1 - np.exp(-1 / (0.45 * SR))
# one-pole smoother, decimated for speed
dec = 48
act = active[::dec]
sm = np.zeros_like(act)
v = 0.0
aa, ar = 1 - np.exp(-dec / (0.04 * SR)), 1 - np.exp(-dec / (0.45 * SR))
for k, x in enumerate(act):
    v += (x - v) * (aa if x > v else ar)
    sm[k] = v
duck = np.repeat(sm, dec)[:N]

# ── music ──
mus = load('public/music/bed.mp3', 2)
OFFSET = 0.0  # the track's lift (58 s) lands as Scene 04 opens
mus = mus[int(OFFSET * SR):int(OFFSET * SR) + N]
mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
# Scene 05 goes darker: the bed through a low-pass, opening again into Scene 06
sos = butter(2, 650, btype='low', fs=SR, output='sos')
mus_lp = sosfiltfilt(sos, mus, axis=0) * 1.35
S = TL['scenes']
lpmix = np.interp(np.arange(N) / SR, [0, S[4] - 0.6, S[4] + 0.9, S[5] - 2.2, S[5] + 0.6, END], [0, 0, 1, 1, 0, 0])[:, None]
mus = mus * (1 - lpmix) + mus_lp * lpmix
# energy plan per scene (dB), then the crescendo and a gentle end
plan = env_curve([
    (0, -9), (1.2, -1.5), (S[1], -1), (S[2], 0), (S[3], -2.5), (S[4], -1.0), (S[4] + 1, -0.5),
    (S[5], 0.5), (S[6], 0.5), (S[7], 1.0), (150.0, 1.5), (156.3, 3.0), (158.6, 2.5), (END - 3.2, 1.5), (END - 0.05, -40), (END, -60),
])
MUS_BASE = -17.5  # bed level in the gaps (dB re full scale, before loudness normalisation)
gain = db(MUS_BASE) * plan * db(-10.5 * duck)
MUS = mus * gain[:, None]

# ── effects ──
FX = np.zeros((N, 2))
W_GAIN = {'push': -27, 'whip': -24, 'diag': -26, 'zoom': -27, 'split': -28, 'strips': -29, 'slit': -29, 'iris': -29, 'match': -28}
for j in TL['joins']:
    t, kind, ln = j['t'], j['kind'], j['len']
    if kind in W_GAIN:
        d = max(0.45, ln + 0.25)
        x = whoosh(d, lo=180 if kind in ('zoom', 'match') else 260, hi=2200 if kind != 'whip' else 3400)
        place(FX, t - d * 0.55, x, db(W_GAIN[kind]))
    elif kind in ('light', 'golden'):
        d = 1.4 if kind == 'golden' else 1.0
        place(FX, t - d * 0.7, swell(d), db(-29), 0.0)
    elif kind == 'dark':
        place(FX, t, bass(1.6, 52, 34), db(-20))

cue = lambda key, t, g, pan=0.0: (lambda x_lead: place(FX, t - x_lead[1], x_lead[0], db(g), pan))(sfx(key))
# Scene 02-04: clocks, paper, photographs
cue('mixkit-1063', 34.35, -33)  # ticking under the alarm clock
cue('mixkit-1063', 36.6, -35)
cue('mixkit-1530', 60.0, -30)  # photographs slide
cue('mixkit-1133', 60.35, -31)  # a camera shutter
cue('mixkit-1049', 64.15, -30)  # the broken clock's mechanism
cue('mixkit-1063', 65.2, -36)
# small impacts on the hard words
place(FX, 49.08, bass(1.4), db(-21))
cue('mixkit-2070', 49.08, -31)
cue('kenney-rpg-bookflip3', 81.0, -27, -0.2)  # paper torn
cue('mixkit-2384', 81.35, -28, 0.2)
place(FX, 82.18, bass(1.4, 55, 36), db(-20))
cue('mixkit-2070', 82.18, -32)
# Scene 05 under-pulse: a low heartbeat that holds the tension
for k in range(9):
    place(FX, S[4] + 0.4 + k * 1.95, bass(0.9, 48, 36), db(-27 - (2 if k % 2 else 0)))
# the turn into Scene 06 and the last line: soft risers that end on the word, nothing after
place(FX, S[5] - 2.0, np.stack([riser(2.0)] * 2, 1), db(-30))
place(FX, 99.86, bass(1.2, 60, 40), db(-24))
place(FX, 156.29 - 2.2, np.stack([riser(2.2)] * 2, 1), db(-31))
# pen ticks on the checklist, a node on each step
for t in (119.6, 120.3, 121.0, 121.7):
    cue('mixkit-2384', t, -34, -0.3)
for t in (108.5, 109.2, 109.9):
    cue('kenney-rpg-cloth1', t - 0.05, -32)
# beds: wind on the mountains, rain on the windows
for a, b in [(11.7, 17.9), (104.4, 108.5), (122.0, 131.1), (143.0, 146.3), (151.7, 158.0)]:
    place(FX, a, wind(b - a), db(-35))
for a, b in [(38.8, 44.4), (67.2, 71.8)]:
    place(FX, a, rain(b - a), db(-38))

mix = VO + MUS + FX
peak = np.abs(mix).max()
if peak > 0.98:
    mix *= 0.98 / peak
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
w = wave.open('out/mix.wav', 'wb')
w.setnchannels(2)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes(pcm.tobytes())
w.close()
print('out/mix.wav', round(N / SR, 2), 's, peak before limit', round(20 * np.log10(peak), 1), 'dBFS')
