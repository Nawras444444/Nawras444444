# Cinematic ambient score + SFX, ducked under the voiceover. Reads cue times from timeline.js.
# usage: python3 audio.py vo44.wav mix.wav   (vo44.wav = vo.wav resampled to 44.1 kHz mono)
import numpy as np, wave, json, re, sys
sr = 44100
TL = json.loads(re.search(r'=\s*(\{.*\})\s*;', open('timeline.js').read(), re.S).group(1))
D = TL['dur']; N = int(D * sr); rng = np.random.default_rng(7)
MUS = np.zeros((N, 2)); SFX = np.zeros((N, 2))

def add(buf, t, x, g=1.0, pan=0.0):
    i = int(t * sr)
    if i >= N or i < -len(x): return
    if i < 0: x, i = x[-i:], 0
    x = x[:N - i]
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * np.sqrt(2)
    buf[i:i + len(x)] += x * g

def band(x, lo, hi):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / sr)
    h = 1 / (1 + (f / hi) ** 4) / (1 + (lo / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X * (h[:, None] if x.ndim == 2 else h), len(x), axis=0)

def env(n, a, r):  # attack a seconds, hold, release r seconds at the end
    t = np.arange(n) / sr; return np.minimum(1, t / a) * np.minimum(1, (n / sr - t) / r)

def note(f, dur, a=1.8, r=2.2):  # soft detuned string-pad voice, additive with rolled-off harmonics
    n = int(dur * sr); t = np.arange(n) / sr; x = np.zeros(n)
    for det in (-0.004, 0, 0.004):
        for k in range(1, 11):
            if f * k > 6000: break
            x += np.sin(2 * np.pi * f * (1 + det) * k * t + rng.uniform(0, 6.28)) * np.exp(-k / 3.2) / k
    return x * env(n, a, r) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t))

# --- score: D minor, i-VI-III-VII ... , no fast rhythm
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [(38, [50, 53, 57, 62]), (34, [50, 53, 58, 62]), (41, [48, 53, 57, 60]), (36, [48, 52, 55, 60]),
          (38, [50, 53, 57, 62]), (34, [50, 53, 58, 62]), (31, [50, 55, 58, 62]), (33, [49, 52, 57, 61]), (38, [50, 53, 57, 62, 69])]
step = 6.0
for i, (root, ch) in enumerate(chords):
    t0 = i * step - 0.8; dur = step + 2.4 if i < len(chords) - 1 else D - t0
    for m in ch: add(MUS, t0, note(hz(m), dur), 0.045, pan=((m % 5) - 2) * 0.25)
    n = int(dur * sr); tt = np.arange(n) / sr
    sub = (np.sin(2 * np.pi * hz(root) * tt) + 0.35 * np.sin(4 * np.pi * hz(root) * tt)) * env(n, 2.0, 2.0)
    add(MUS, t0, sub, 0.16 * (0.5 if i == 0 else 1))
    sh = np.sin(2 * np.pi * hz(ch[-1] + 12) * tt) * env(n, 2.5, 2.5) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * tt))
    add(MUS, t0, sh, 0.012, pan=0.4 if i % 2 else -0.4)

def boom(t, g=1.0):  # cinematic low hit
    n = int(2.6 * sr); tt = np.arange(n) / sr; f = 32 + 60 * np.exp(-tt * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 1.6) + band(rng.standard_normal(n), 30, 400) * np.exp(-tt * 7) * 0.5
    add(SFX, t, np.tanh(x * 1.6), 0.55 * g)

def drop(t):  # deep bass drop on key words
    n = int(1.8 * sr); tt = np.arange(n) / sr; f = 34 + 110 * np.exp(-tt * 3.5)
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.minimum(1, tt / 0.01) * np.exp(-tt * 1.4)
    add(SFX, t, np.tanh(x * 2.2), 0.5)

def whoosh(t, d=0.7, g=0.32, pan0=-0.6, pan1=0.6):
    n = int(d * sr); tt = np.arange(n) / sr; e = np.sin(np.pi * tt / d) ** 2
    x = band(rng.standard_normal(n), 350, 3200) * e; p = np.linspace(pan0, pan1, n)
    add(SFX, t - d * 0.55, np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1) * np.sqrt(2), g)

def click(t, g=0.10):
    n = int(0.03 * sr); tt = np.arange(n) / sr
    x = band(rng.standard_normal(n), 1500, 9000) * np.exp(-tt * 300) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 400) * 0.3
    add(SFX, t, x, g, pan=rng.uniform(-0.2, 0.2))

def pop(t):
    n = int(0.12 * sr); tt = np.arange(n) / sr; f = 90 + 200 * np.exp(-tt * 40)
    add(SFX, t, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 30), 0.28)

S = TL['scenes']; c = lambda k, n: S[k]['cue'][n]
boom(0.0, 0.9); boom(S[8]['t0'], 1.0)
for t in TL['drops']: drop(t)
for k in range(len(S) - 1):
    kind, d = S[k]['tr']; B = S[k]['t1']
    if kind == 'glitch':
        n = int(0.35 * sr); x = np.sign(np.sin(2 * np.pi * 95 * np.arange(n) / sr)) * band(rng.standard_normal(n), 800, 6000) * 0.6
        add(SFX, B - 0.17, x * env(n, 0.01, 0.1), 0.12)
    elif kind in ('black', 'dark', 'dissolve'): whoosh(B, 1.0, 0.18)
    else: whoosh(B, 0.7, 0.3, *((0.7, -0.7) if kind == 'pushL' else (-0.7, 0.7)))
for t in TL['pops']: pop(t)
def typing(t0, t1, s):
    for i in range(len(s)): click(t0 + (t1 - t0) * i / len(s))
typing(c(2, 'a'), c(2, 'a') + 0.8, 'العاصفة..')
typing(c(7, 'n0'), c(7, 'n1'), 'لا نسخة مقلدة'); typing(c(7, 'k0'), c(7, 'k1'), 'كن نسختك الأصلية..')
# storm: rain bed + thunder on the lightning cue
a, b = S[2]['t0'] - 0.4, S[2]['t1'] + 0.4; n = int((b - a) * sr)
add(SFX, a, band(rng.standard_normal((n, 2)), 900, 7000) * env(n, 0.5, 0.6)[:, None], 0.05)
n = int(3.0 * sr); tt = np.arange(n) / sr
add(SFX, c(2, 'bolt'), band(rng.standard_normal((n, 2)), 25, 260) * (np.minimum(1, tt / 0.03) * np.exp(-tt * 1.3))[:, None], 0.9)
# riser into the final scene, then a soft heartbeat on every gold pulse
a = S[8]['t0'] - 2.6; n = int(2.6 * sr); tt = np.arange(n) / sr
add(SFX, a, band(rng.standard_normal(n), 400, 5000) * (tt / 2.6) ** 3 * 0.6 + np.sin(2 * np.pi * np.cumsum(180 + 700 * (tt / 2.6) ** 2) / sr) * (tt / 2.6) ** 2 * 0.15, 0.35)
t = c(8, 'b') + 0.4
while t < c(8, 'logo') + 2:
    n = int(0.4 * sr); tt = np.arange(n) / sr
    add(SFX, t, np.sin(2 * np.pi * np.cumsum(45 + 40 * np.exp(-tt * 20)) / sr) * np.exp(-tt * 9), 0.35); t += 1.1

# reverb (stereo FFT convolution)
def reverb(x, sec=2.8, wet=0.3):
    n = int(sec * sr); tt = np.arange(n) / sr
    ir = rng.standard_normal((n, 2)) * np.exp(-tt * 6.9 / sec)[:, None]; ir = band(ir, 120, 6000); ir /= np.abs(ir).sum(0) ** 0.5 * 8
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(x)]
    return x + wet * y / (np.abs(y).max() + 1e-9) * np.abs(x).max()
MUS = reverb(MUS, 3.5, 0.45); SFX = reverb(SFX, 2.2, 0.25)

# voice + ducking
w = wave.open(sys.argv[1]); assert w.getframerate() == sr and w.getnchannels() == 1
vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
vo *= 0.89 / np.abs(vo).max()
k = int(0.12 * sr); e = np.convolve(np.abs(vo), np.ones(k) / k, 'same'); e = np.minimum(1, e / np.percentile(e[e > 1e-3], 90))
k = int(0.35 * sr); duck = 1 - 0.5 * np.convolve(e, np.ones(k) / k, 'same')
MUS *= 0.13 / (np.abs(MUS).max() + 1e-9); SFX *= 0.42 / (np.abs(SFX).max() + 1e-9)
fade = np.minimum(1, (D - np.arange(N) / sr) / 1.2)[:, None]
y = (MUS * duck[:, None] + SFX) * fade + vo[:, None]
y = np.tanh(y * 1.05) / np.tanh(1.05)
o = wave.open(sys.argv[2], 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr)
o.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes()); o.close()
