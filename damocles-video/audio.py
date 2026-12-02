"""Score + sound design for the Damocles film, mixed under the supplied voiceover.

Writes mix.wav (48 kHz stereo, voice + music + SFX) and voice48.wav (voice only).
Cue times come from the voice transcription (word timings) so hits land on the words.
"""
import subprocess
import wave

import numpy as np

SR = 48000
D = 66.0
N = int(SR * D)
rng = np.random.default_rng(7)
import os
MUSIC = os.environ.get('NO_MUSIC') != '1'
OUT = os.environ.get('MIX_OUT', 'mix.wav')

# ---------- voice ----------
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'src/voice.wav', '-ar', str(SR), '-ac', '1',
                      '-af', 'aresample=resampler=soxr', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
voice *= 10 ** (-1.5 / 20) / (np.abs(voice).max() + 1e-9)

L = np.zeros(N)
R = np.zeros(N)
T = np.arange(N) / SR


def put(buf, t0, x, g=1.0):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    x = x[:N - i]
    buf[i:i + len(x)] += x * g


def st(t0, x, g=1.0, pan=0.0):
    put(L, t0, x, g * np.sqrt(0.5 * (1 - pan)) * 1.414)
    put(R, t0, x, g * np.sqrt(0.5 * (1 + pan)) * 1.414)


def fft_filter(x, lo=None, hi=None):
    n = 1 << int(np.ceil(np.log2(len(x) + 1)))
    X = np.fft.rfft(x, n)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X * g, n)[:len(x)]


def env(n, a, r, hold=0.0):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.0)
    rel = np.where(t > a + hold, np.exp(-(t - a - hold) / r), 1.0)
    return e * rel


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------- pad chords (detuned saws, low-passed, slow crossfades) ----------
def saw(f, n, det=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in (-det, 0, det):
        ph = (t * f * (1 + d)) % 1.0
        out += 2 * ph - 1
    return out / 3


def pad(t0, t1, notes, g=0.05, cut=900, att=1.6, rel=1.8):
    if not MUSIC:
        return
    n = int((t1 - t0 + rel) * SR)
    x = np.zeros(n)
    for m in notes:
        x += saw(midi(m), n, 0.004) + 0.5 * np.sin(2 * np.pi * midi(m) * np.arange(n) / SR)
    x = fft_filter(x, lo=40, hi=cut)
    tt = np.arange(n) / SR
    e = np.clip(tt / att, 0, 1) * np.clip((t1 - t0 + rel - tt) / rel, 0, 1)
    x *= e * (1 + 0.12 * np.sin(2 * np.pi * 0.18 * tt))
    st(t0, x, g, -0.25)
    st(t0 + 0.013, x, g, 0.25)


# D minor story arc
pad(0.0, 5.6, [38, 50, 53, 57], 0.045, 700, 2.2)            # Dm   — hook
pad(5.2, 13.2, [38, 50, 53, 57, 62], 0.05, 850)              # Dm   — Damocles
pad(12.8, 21.3, [34, 46, 50, 53, 58], 0.055, 1100)           # Bb   — the throne
pad(20.9, 26.55, [41, 53, 57, 60, 65], 0.05, 1500, 1.0, 0.25)  # F — luxury (cut short)
pad(31.6, 41.6, [38, 50, 51], 0.05, 600, 2.5)                # D + Eb rub — the sword
pad(41.3, 48.7, [43, 55, 58, 62], 0.045, 650)                # Gm   — gold fades
pad(48.4, 53.5, [38, 50, 53, 57], 0.045, 900, 0.8)           # Dm   — principle
pad(53.2, 58.6, [34, 46, 53, 58, 60], 0.045, 900)            # Bb(add9)
pad(58.3, 66.0, [38, 50, 54, 57, 62, 66], 0.06, 1300, 1.2, 2.5)  # D major — resolve

# sub drone under the tension
n = int(10.2 * SR)
dr = np.sin(2 * np.pi * midi(26) * np.arange(n) / SR) * env(n, 2.0, 1.5, 7.0)
if MUSIC: st(31.5, dr, 0.07)

# high string tremolo (sword) — A5/Bb5 rub
n = int(9.0 * SR)
tt = np.arange(n) / SR
trem = (np.sin(2 * np.pi * midi(81) * tt) + 0.7 * np.sin(2 * np.pi * midi(82) * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 7.5 * tt))
trem *= np.clip(tt / 4.0, 0, 1) * np.clip((9.0 - tt) / 1.0, 0, 1)
if MUSIC: st(32.3, fft_filter(trem, hi=5000), 0.012, 0.3)

# luxury bells (scene 4) and ring shimmer (scene 1)
def bell(f, g, t0, pan=0.0, dec=1.6):
    if not MUSIC:
        return
    n = int(dec * 3 * SR)
    tt = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt / (dec / k ** 0.6)) for k, a in ((1, 1), (2.76, .35), (5.4, .15), (8.9, .06)))
    st(t0, x * np.minimum(tt / 0.004, 1), g, pan)


for i, m in enumerate([74, 77, 81, 84, 81, 77, 86, 81]):
    bell(midi(m), 0.035, 21.45 + i * 0.6, (-0.5, 0.5)[i % 2])
for i in range(14):   # glittering ring trace
    bell(midi(86 + (i * 5) % 12), 0.012, 0.18 + i * 0.12, np.sin(i) * 0.7, 0.8)
for t0 in (24.95, 25.5, 25.9):
    bell(midi(93), 0.018, t0, 0.4, 0.9)


# ---------- SFX ----------
def whoosh(t_peak, dur=0.6, g=0.08, up=True):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    x = fft_filter(x, lo=300, hi=3500)
    tt = np.arange(n) / SR
    e = (tt / dur) ** 2.2 if up else np.exp(-tt / (dur / 4))
    e *= np.clip((dur - tt) / 0.06, 0, 1) if up else 1
    st(t_peak - (dur if up else 0), x * e, g, 0.0)


def impact(t0, g=0.5, f0=95, f1=34, dec=1.6):
    n = int(dec * 2.5 * SR)
    tt = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-tt * 7)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (dec / 2.5))
    nz = fft_filter(rng.standard_normal(n), hi=1800) * np.exp(-tt * 9) * 0.5
    st(t0, np.tanh(1.6 * (x + nz)), g)


def shing(t0, g=0.06, f=1650, dec=1.4, pan=0.0):
    n = int(dec * 3 * SR)
    tt = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * tt + k) * np.exp(-tt / (dec / k ** 0.5))
            for k, a in ((1, 1), (1.503, .7), (2.41, .45), (3.92, .3), (5.17, .2)))
    sc = fft_filter(rng.standard_normal(int(0.25 * SR)), lo=2500) * np.exp(-np.arange(int(0.25 * SR)) / SR * 18)
    x[:len(sc)] += sc * 0.6
    st(t0, x * np.minimum(tt / 0.002, 1), g, pan)


def thump(t0, g=0.22):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * (48 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
    st(t0, x, g)


for b in (5.25, 12.90, 21.07, 31.78, 41.43):
    whoosh(b, 0.55, 0.07)
whoosh(48.45, 0.8, 0.09)
whoosh(58.39, 0.9, 0.1)
# scene 5: everything drops, then the hits
impact(27.2, 0.34)
impact(29.52, 0.36, 110, 30, 2.2)
impact(30.36, 0.22, 140, 50, 0.8)
impact(30.95, 0.22, 140, 50, 0.8)
whoosh(27.2, 0.35, 0.09)
# scene 6: steel
shing(32.82, 0.07, 1650, 1.6, 0.2)
shing(33.9, 0.04, 2200, 1.0, -0.2)
shing(38.95, 0.035, 1900, 1.2, 0.1)
for k in range(8):   # heartbeat while the sword hangs
    t0 = 34.2 + k * 0.92
    thump(t0, 0.2); thump(t0 + 0.24, 0.13)
# scene 7: the shine drains away (falling filtered tone)
n = int(2.6 * SR)
tt = np.arange(n) / SR
fall = np.sin(2 * np.pi * np.cumsum(880 * np.exp(-tt * 1.2) + 110) / SR) * np.exp(-tt * 1.4) * np.minimum(tt / 0.05, 1)
st(43.1, fft_filter(fall, hi=2500), 0.035)
impact(41.5, 0.14, 70, 30, 1.2)
# scene 8: balance clicks at the swing extremes
for k, t0 in enumerate([48.9, 49.6, 50.3, 51.0]):
    n = int(0.08 * SR); c = fft_filter(rng.standard_normal(n), lo=1500, hi=6000) * np.exp(-np.arange(n) / SR * 80)
    st(t0, c, 0.06 * (0.75 ** k), (-0.4, 0.4)[k % 2])
# finale riser + boom + chime
n = int(1.2 * SR)
tt = np.arange(n) / SR
rise = fft_filter(rng.standard_normal(n), lo=600, hi=6000) * (tt / 1.2) ** 3
st(57.2, rise, 0.06)
impact(58.39, 0.2, 80, 32, 2.6)
bell(midi(74), 0.05, 58.42, 0, 3.0)
bell(midi(81), 0.03, 60.3, -0.3, 2.5)
bell(midi(86), 0.03, 63.6, 0.3, 3.0)

# ---------- reverb on the music/SFX bus ----------
def reverb(x, sec=2.4, wet=0.22, seed=0):
    n = int(sec * SR)
    r = np.random.default_rng(seed)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / sec))
    ir = fft_filter(ir, hi=6000)
    ir /= np.sqrt((ir ** 2).sum())
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
    return x + wet * y


L = reverb(L, seed=1)
R = reverb(R, seed=2)

BED_GAIN = 0.4
L *= BED_GAIN; R *= BED_GAIN

# duck the bed under the voice
ve = np.abs(voice)
k = int(0.12 * SR)
ve = np.convolve(ve, np.ones(k) / k, mode='same')
ve /= ve.max() + 1e-9
duck = 1 - 0.45 * np.clip(ve * 4, 0, 1)
L *= duck; R *= duck

# master
fade = np.clip((D - T) / 1.0, 0, 1)
mixL = (voice + L) * fade
mixR = (voice + R) * fade
peak = max(np.abs(mixL).max(), np.abs(mixR).max())
g = min(1.0, 0.94 / peak)
print('bed rms dB', 20 * np.log10(np.sqrt(np.mean(L ** 2)) + 1e-9), 'peak', peak)


def write(path, l, r):
    s = np.clip(np.stack([l, r], 1), -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((s * 32767).astype('<i2').tobytes())


write(OUT, mixL * g, mixR * g)
write('voice48.wav', voice * fade, voice * fade)
