# Score + sound design for "Diamond vs. Graphite", mixed under the Arabic voiceover.
# Output: mix.wav (48 kHz stereo). Timeline matches scene.html (B = scene boundaries).
import numpy as np, wave

SR = 48000; D = 69.6; N = int(SR * D)
rng = np.random.default_rng(7)
B = [0, 5.6, 11.2, 17.0, 23.2, 29.1, 33.9, 38.1, 44.2, 50.5, 55.6, 63.1, D]

def read_wav(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x

def fft_filter(x, lo=0, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

L = np.zeros(N); R = np.zeros(N)
def add(s, x, g=1.0, pan=0.0):
    i = int(s * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]; l = np.sqrt((1 - pan) / 2); r = np.sqrt((1 + pan) / 2)
    L[i:i + len(x)] += x * g * l * 1.414; R[i:i + len(x)] += x * g * r * 1.414

def tvec(d): return np.arange(int(d * SR)) / SR
def adsr(n, a, r):
    t = np.arange(n) / SR; e = np.minimum(t / a, 1)
    rel = int(r * SR); e[-rel:] *= np.linspace(1, 0, rel) ** 2
    return e

NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def pad(s, d, notes, g, bright=1600):
    t = tvec(d); x = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.0, 0.12):
            f = NOTE(m + det)
            for k in range(1, 9): x += np.sin(2 * np.pi * f * k * t + rng.random() * 6) / k
    x = fft_filter(x, 60, bright) * adsr(len(t), min(1.2, d / 3), min(1.6, d / 2))
    x /= np.max(np.abs(x)) + 1e-9
    add(s, x, g, -0.25); add(s + 0.013, x, g, 0.25)

def bell(s, m, g, d=2.2, pan=0.0):
    t = tvec(d); f = NOTE(m)
    x = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6))
    add(s, x * np.exp(-t * 2.2) * np.minimum(t / .004, 1), g, pan)

def sub(s, g, f0=55, d=1.2):
    t = tvec(d); f = f0 + 40 * np.exp(-t * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    add(s, np.sin(ph) * np.exp(-t * 3.5) * np.minimum(t / .003, 1), g)

def boom(s, g):
    sub(s, g, 42, 2.6)
    t = tvec(1.6); n = fft_filter(rng.standard_normal(len(t)), 30, 900) * np.exp(-t * 3)
    add(s, n / np.max(np.abs(n)), g * .5)

def whoosh(b, g=.45, d=.85, up=True):
    t = tvec(d); n = rng.standard_normal(len(t))
    lo = fft_filter(n, 150, 900); hi = fft_filter(n, 900, 6000)
    k = t / d; mix = k if up else 1 - k
    x = lo * (1 - mix) + hi * mix * .8
    env = np.where(k < .62, (k / .62) ** 2.2, np.exp(-(k - .62) * 14))
    x = x / np.max(np.abs(x)) * env
    i = int(b * SR) - int(.62 * d * SR)
    for sgn in (-1, 1):  # stereo sweep
        pan = np.clip(sgn * (k * 2 - 1) * .8, -1, 1)
        seg = x * (np.sqrt((1 + sgn * pan) / 2))
        j = max(i, 0); seg = seg[j - i:][:N - j]
        (L if sgn < 0 else R)[j:j + len(seg)] += seg * g

def shimmer(s, g, d=2.5, root=84):
    for k, m in enumerate([0, 7, 12, 16, 19, 24]):
        bell(s + k * .07, root + m, g * (1 - k * .1), d, pan=(k % 2 * 2 - 1) * .5)

def tick(s, g=.12):
    t = tvec(.025); add(s, np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300), g, .3)

def riser(s, d, g):
    t = tvec(d); n = rng.standard_normal(len(t)); k = t / d
    x = fft_filter(n, 200, 1200) * (1 - k) + fft_filter(n, 1200, 9000) * k
    x = x / np.max(np.abs(x)) * k ** 2.5
    f = 110 * 2 ** (k * 2); tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * k ** 2 * .4
    add(s, x + tone, g)

def rumble(s, d, g):
    t = tvec(d); x = fft_filter(rng.standard_normal(len(t)), 20, 140)
    x = x / np.max(np.abs(x)) * np.minimum(t / 1.0, 1) * np.minimum((d - t) / .4, 1)
    add(s, x, g)

def heart(s, e, bpm, g):
    t = s
    while t < e:
        sub(t, g, 48, .5); sub(t + .22, g * .6, 48, .5); t += 60 / bpm

# ---------- music ----------
Am, F, C, G, Dm, E = [57, 60, 64], [53, 57, 60], [48, 55, 60, 64], [55, 59, 62], [50, 57, 62, 65], [52, 56, 59]
prog1 = [Am, F, C, G, Am, F, C, G, Am, F]
step = 29.1 / len(prog1)
for i, ch in enumerate(prog1): pad(i * step, step + 1.4, ch, .10, 1300)
heart(0.0, 29.0, 64, .16)
# pluck motif during graphite section (soft, dark)
for i, t0 in enumerate(np.arange(17.2, 29.0, .9)): bell(t0, [57, 60, 64, 60][i % 4] + 12, .035, 1.2, pan=-.3 + .2 * (i % 4))
# descent + pressure: low drone, rumble, faster heart, riser into the crystal hit
pad(29.1, 9.3, [33, 40, 45], .14, 500)
rumble(29.1, 9.0, .32); heart(29.3, 37.9, 92, .2); riser(35.4, 2.7, .22)
# crystal / brilliance: bright, open voicings + glass arps
for i, ch in enumerate([C, G, Am, F, C, G]):
    pad(38.1 + i * 2.07, 3.4, [n + 12 for n in ch], .085, 2600)
for i, t0 in enumerate(np.arange(38.4, 50.4, .3)): bell(t0, [72, 76, 79, 84, 79, 76][i % 6] + (12 if t0 > 44.2 else 0), .03, 1.0, pan=np.sin(i) * .6)
# reflection: equal start + the choice
for i, ch in enumerate([F, G, Am, Am, F, G]):
    pad(50.5 + i * 2.1, 3.2, ch, .1, 1500)
heart(55.6, 62.9, 76, .17); riser(61.0, 2.1, .2)
# finale: major resolve F - G - C
pad(63.1, 2.4, [41] + [n + 12 for n in F], .14, 2400)
pad(65.1, 1.8, [43] + [n + 12 for n in G], .14, 2600)
pad(66.6, 3.0, [36] + [n + 12 for n in C] + [72], .16, 3000)
for i, t0 in enumerate(np.arange(63.3, 68.6, .25)): bell(t0, [72, 76, 79, 84][i % 4] + 12 * (i > 12), .028, 1.2, pan=np.cos(i) * .6)

# ---------- sound design ----------
for k in range(1, 12): whoosh(B[k], .32 if k not in (6, 7, 11) else .25, up=k % 2 == 1)
boom(33.9, .55); sub(36.1, .6, 38, 1.5); boom(36.1, .35)   # thermal flash, hydraulic slam
boom(38.1, .4); shimmer(38.1, .12, 3.0, 84)                 # crystal lattice
shimmer(44.2, .1, 2.5, 91); shimmer(46.7, .07, 2.0, 88)      # white burst, hardest
boom(63.1, .5); shimmer(65.1, .09, 3.0, 84); shimmer(67.8, .07, 2.5, 91)
for c in [3.75, 9.5, 12.4, 12.9, 14.6, 15.1, 21.4, 25.7, 31.3, 36.5, 42.4, 46.8, 53.6, 61.2, 61.65, 67.8]:
    for j in range(6): tick(c + .12 + j * .07, .06)
sub(0.6, .25, 70, .4); sub(2.65, .25, 70, .4)                  # hook card pops
for c in [25.7 + .5 + i * .09 for i in range(1)] + [46.8 + .4 + i * .09 for i in range(10)]: tick(c, .09)  # hardness meters

# ---------- mix ----------
voice = read_wav('voice.wav'); v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
v = v / (np.max(np.abs(v)) + 1e-9) * .89
# ducking envelope from voice
fr = int(.02 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(fr) / fr, 'same'))
env = np.zeros_like(e); a_at, a_rel = 1 - np.exp(-1 / (.03 * SR / 64)), 1 - np.exp(-1 / (.35 * SR / 64))
es = e[::64]; out = np.zeros_like(es); y = 0
for i, x in enumerate(es):
    y += (x - y) * (a_at if x > y else a_rel); out[i] = y
env = np.interp(np.arange(N), np.arange(len(out)) * 64, out); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .5 * env
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)) ** 1.5
ML = L * duck * fade * .63; MR = R * duck * fade * .63
outL = v + ML; outR = v + MR
pk = max(np.max(np.abs(outL)), np.max(np.abs(outR)))
if pk > .98: outL, outR = np.tanh(outL / pk * 1.2) * .97, np.tanh(outR / pk * 1.2) * .97
st = (np.stack([outL, outR], 1) * 32767).astype(np.int16)
w = wave.open('mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
st2=(np.stack([ML,MR],1)*32767).clip(-32767,32767).astype(np.int16);w=wave.open('/tmp/claude-0/-home-user-Nawras444444/19cb3942-775a-5ec3-bdb3-7d0d36a54b76/scratchpad/music_stem.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(st2.tobytes());w.close()
print('mix.wav', D, 's', 'music peak', np.max(np.abs(ML)))
