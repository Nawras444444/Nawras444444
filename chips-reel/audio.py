# يولّد موسيقى خلفية خفيفة + مؤثرات صوتية مضبوطة على out/hits.json (كلها مصنوعة بالكود، بلا حقوق نشر)
import json, wave, numpy as np, os
SR = 48000
here = os.path.dirname(os.path.abspath(__file__))
hits = json.load(open(os.path.join(here, 'out/hits.json')))
TOTAL = 68.5
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def save(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(here, 'out', name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def lp(x, k):  # مرشح تمرير منخفض بسيط
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y

def noise(n): return rng.uniform(-1, 1, n)

def sweep(f0, f1, dur, kind='sine'):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if kind == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == 'tri': return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return np.sin(ph)

def bandnoise(dur, lo, hi):
    n = int(dur * SR); X = np.fft.rfft(noise(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

# ---------- المؤثرات ----------
def fx(kind):
    if kind == 'pop':
        x = sweep(500, 1000, 0.11); return 0.35 * x * env(len(x), 0.001, 0.035)
    if kind == 'stamp':
        a = sweep(170, 55, 0.25); a *= env(len(a), 0.001, 0.08)
        b = bandnoise(0.25, 200, 3000) * env(int(0.25 * SR), 0.001, 0.02)
        return 0.55 * a + 0.25 * b
    if kind == 'ding':
        n = int(0.9 * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * 1318.5 * t) + 0.4 * np.sin(2 * np.pi * 2637 * t) + 0.2 * np.sin(2 * np.pi * 1975.5 * t)
        return 0.18 * x * env(n, 0.002, 0.25)
    if kind == 'buzz':
        x = sweep(140, 90, 0.3, 'saw'); return 0.12 * lp(x, 0.2) * env(len(x), 0.005, 0.12)
    if kind == 'whoosh':
        n = int(0.38 * SR); t = np.arange(n) / SR
        x = noise(n); y = np.empty(n); acc = 0
        k = 0.02 + 0.25 * np.sin(np.pi * t / t[-1]) ** 2
        for i in range(n): acc += k[i] * (x[i] - acc); y[i] = acc
        return 0.5 * y * np.abs(np.sin(np.pi * t / t[-1])) ** 1.5
    if kind == 'crunch':
        out = np.zeros(int(0.3 * SR))
        for o in (0, 0.055, 0.12, 0.17):
            seg = bandnoise(0.06, 1500, 9000) * env(int(0.06 * SR), 0.0005, 0.012)
            i = int(o * SR); out[i:i + len(seg)] += seg * rng.uniform(0.5, 1)
        return 0.4 * out
    if kind == 'sizzle':
        n = int(1.6 * SR); x = bandnoise(1.6, 3500, 12000)
        crack = (rng.random(n) > 0.9993) * rng.uniform(0.5, 1, n)
        t = np.arange(n) / SR; shape = np.minimum(t / 0.1, 1) * np.minimum((1.6 - t) / 0.4, 1)
        return (0.07 * x + 0.3 * crack) * shape
    raise ValueError(kind)

sfx = np.zeros(N + SR * 2)
for t, k in hits:
    x = fx(k); i = int(t * SR); sfx[i:i + len(x)] += x
save('sfx.wav', sfx[:N])

# ---------- موسيقى خلفية: 96 BPM، لا مينور (Am F C G) ----------
BPM = 96; beat = 60 / BPM; bar = 4 * beat
chords = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)
nbars = int(TOTAL / bar) + 1
for b in range(nbars):
    ch = chords[b % 4]; s = int(b * bar * SR); n = int(bar * SR); t = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * mtof(m) * t + np.sin(2 * np.pi * 0.3 * t)) + 0.3 * np.sin(2 * np.pi * mtof(m + 12) * t * 1.002) for m in ch)
    pad *= np.minimum(t / 0.4, 1) * np.minimum((bar - t) / 0.3, 1)
    bass = np.sin(2 * np.pi * mtof(ch[0] - 24) * t) * (0.6 + 0.4 * np.cos(2 * np.pi * t / beat))
    seg = 0.05 * pad + 0.10 * bass
    for k in range(4):  # كيك ناعمة + شيكر
        ks = int(k * beat * SR)
        kick = sweep(110, 45, 0.18) * env(int(0.18 * SR), 0.001, 0.07)
        seg[ks:ks + len(kick)] += 0.32 * kick[:max(0, n - ks)]
        hs = int((k + 0.5) * beat * SR); hat = bandnoise(0.05, 6000, 14000) * env(int(0.05 * SR), 0.001, 0.012)
        seg[hs:hs + len(hat)] += 0.05 * hat[:max(0, n - hs)]
    e = min(N, s + n); music[s:e] += seg[:e - s]
fade = np.minimum(t_all / 1.0, 1) * np.minimum((TOTAL - t_all) / 2.0, 1)
save('music.wav', music * fade)
print('ok', len(hits), 'hits')
