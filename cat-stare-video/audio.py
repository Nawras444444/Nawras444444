# Mix: voice-over (placed per timeline.json) + one soft SFX per entrance (schedule.json) + very low pad bed.
# SFX synthesis reused from the norostyle skill; ducked under the voice.
import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, resample_poly

SR = 48000
TL = json.load(open('timeline.json')); S = json.load(open('schedule.json'))
D = TL['dur']; N = int(SR * D)
rng = np.random.RandomState(11)

def place(buf, t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N: buf[i:j] += np.asarray(x[:j - i], dtype=np.float64) * g
def bp(x, lo, hi, o=2):
    b, a = butter(o, [max(20, lo) / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band'); return lfilter(b, a, x)
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / r)
def tone(f0, f1, d, decay, a=.004):
    n = int(SR * d); t = np.arange(n) / SR; f = f0 + (f1 - f0) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, a, decay)
def noise_sweep(d, lo, hi, shape=.5):
    n = int(SR * d); x = rng.randn(n); out = np.zeros(n); seg = n // 8
    for k in range(8):
        f = lo + (hi - lo) * np.sin(np.pi * (k + .5) / 8); out[k * seg:(k + 1) * seg] = bp(x[k * seg:(k + 1) * seg], f * .6, f * 1.6)
    t = np.linspace(0, 1, n); return out * np.sin(np.pi * t ** shape) ** 2
def S_whoosh(d, size): lo = 250 + 30000 / max(size, 60); return noise_sweep(min(1.2, d * .9), lo, lo * 6) * .45
def S_slam(d, size):
    w = S_whoosh(d, size) * .8; th = np.pad(tone(90, 45, .35, .09), (int(SR * d * .5), 0)) * .9
    out = np.zeros(max(len(w), len(th))); out[:len(w)] += w; out[:len(th)] += th; return out
def S_stop(d, size):
    x = np.zeros(int(SR * d))
    for k in range(9):
        i = int(k / 9 * d * SR * .9); c = bp(rng.randn(500), 800, 4000) * env(500, .001, .006); x[i:i + 500] += c[:len(x[i:i + 500])] * .6
    return x
def S_flap(d, size): n = int(SR * .35); return bp(rng.randn(n), 400, 2500) * env(n, .01, .07) * .7
def S_swish(d, size): return noise_sweep(min(.7, d), 1500, 6000, .6) * .35
def S_marker(d, size):
    n = int(SR * d * .9); x = bp(rng.randn(n), 2500, 7000); m = 1 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 14); t = np.linspace(0, 1, n); return x * m * np.sin(np.pi * t) * .22
def S_rip(d, size):
    n = int(SR * d * .8); x = np.zeros(n)
    for _ in range(int(d * 120)):
        i = rng.randint(0, n - 300); x[i:i + 300] += bp(rng.randn(300), 1200, 6000) * env(300, .0005, .004) * rng.uniform(.3, 1)
    return x * np.linspace(.6, 1, n) * .5
def S_pop(d, size): return tone(620, 300, .16, .04) * .6
def S_shimmer(d, size):
    n = int(SR * 1.2); t = np.arange(n) / SR; x = np.zeros(n)
    for k, f in enumerate([1568, 2093, 2637, 3136]): x += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(t - k * .07, 0) / .35) * (t > k * .07)
    return x * .07
def S_buzz(d, size):
    x = np.zeros(int(SR * d) + SR)
    for p in [.0, .08, .16, .22, .34, .4, .55]:
        i = int(p * d * SR); n = int(.05 * SR); t = np.arange(n) / SR
        x[i:i + n] += (np.sign(np.sin(2 * np.pi * 120 * t)) * .3 + bp(rng.randn(n), 2000, 6000)) * env(n, .001, .02) * .35
    return x * .6
def S_thud(d, size): return tone(70, 40, .6, .15)
def S_sparkle(d, size):
    n = int(SR * d) + 2000; x = np.zeros(n)
    for _ in range(int(d * 30)):
        i = rng.randint(0, n - 2000); f = rng.uniform(2500, 5000); x[i:i + 2000] += tone(f, f, 2000 / SR, .012, .001) * rng.uniform(.2, .6)
    return x * .35
def S_clicks(d, size):
    x = np.zeros(int(SR * d) + 300)
    for k in range(5):
        i = int(k / 5 * d * SR); x[i:i + 300] += bp(rng.randn(300), 3000, 8000) * env(300, .0005, .003)
    return x * .4
def S_stretch(d, size): return tone(300, 700, min(.5, d), .25) * .25
def S_boing(d, size):
    n = int(SR * .6); t = np.arange(n) / SR; f = 220 * (1 + .25 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .18) * .4
def S_type(d, size):
    x = np.zeros(int(SR * (d + .1)))
    for k in range(6):
        i = int(k / 6 * d * SR); x[i:i + 700] += bp(rng.randn(700), 1500, 6000) * env(700, .0005, .006) * rng.uniform(.6, 1)
    return x * .35
def S_drop(d, size): return np.pad(tone(160, 60, .3, .06), (int(SR * d * .35), 0)) * .7
def S_glitch(d, size):
    n = int(SR * d * .8); x = np.zeros(n); seg = int(.04 * SR)
    for k in range(0, n - seg, seg):
        if rng.rand() < .6:
            f = rng.choice([300, 600, 1200, 2400]); x[k:k + seg] = np.sign(np.sin(2 * np.pi * f * np.arange(seg) / SR)) * .12 + bp(rng.randn(seg), 3000, 8000) * .15
    return x * .7
F = {k[2:]: v for k, v in dict(globals()).items() if k.startswith('S_')}

# ---- voice
vo = np.zeros(N)
for s in TL['scenes']:
    a, sr = sf.read(f"vo/{s['id']}.wav"); place(vo, s['A'], resample_poly(a, SR // 1000, sr // 1000))
vo *= .89 / np.abs(vo).max()
# smooth speech envelope (fast attack, slow release) for ducking
lvl = np.abs(vo); k = int(.02 * SR); lvl = np.convolve(lvl, np.ones(k) / k, 'same')
duck = np.zeros(N); a_, r_ = np.exp(-1 / (.03 * SR)), np.exp(-1 / (.35 * SR)); g = 0.0
on = np.clip(lvl / .04, 0, 1)
for i in range(0, N, 64):  # block-rate envelope follower
    x = on[i]; g = x + (g - x) * (a_ ** 64 if x > g else r_ ** 64); duck[i:i + 64] = g

# ---- SFX: one per element entrance (silent ones are not in the schedule)
sfx = np.zeros(N)
for e in S['schedule']:
    f = F.get(e['sound'])
    if f is not None: place(sfx, e['t'], f(e['dur'], e['size']), .8 * e['gain'])
sfx *= .32 / max(1e-9, np.percentile(np.abs(sfx), 99.9))
sfx *= 1 - .45 * duck

# ---- very low pad bed: Fmaj7 - Dm9 - Bbmaj7 - C6, 6 s per chord, slow swells
t = np.arange(N) / SR
chords = [[174.61, 220.0, 261.63, 329.63], [146.83, 220.0, 261.63, 329.63], [116.54, 233.08, 293.66, 349.23], [130.81, 196.0, 261.63, 329.63]]
padL = np.zeros(N); padR = np.zeros(N); L = 6.0
for c in range(int(D / L) + 1):
    t0 = c * L; i0 = int(max(0, t0 - 1.5) * SR); i1 = min(N, int((t0 + L + 1.5) * SR))
    if i0 >= N: break
    tt = t[i0:i1] - (t0 - 1.5); n = len(tt); w = np.sin(np.pi * np.clip(tt / (L + 3), 0, 1)) ** 2
    for j, f in enumerate(chords[c % 4]):
        ph = j * 1.3
        padL[i0:i1] += w * (np.sin(2 * np.pi * f * .998 * tt + ph) + .18 * np.sin(2 * np.pi * 2 * f * tt)) / 4
        padR[i0:i1] += w * (np.sin(2 * np.pi * f * 1.002 * tt + ph + .5) + .18 * np.sin(2 * np.pi * 2 * f * tt + 1)) / 4
fade = np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2.0, 0, 1)
padg = .055 * fade * (1 - .35 * duck)
mixL = vo + sfx + padL * padg; mixR = vo + sfx + padR * padg
mix = np.stack([mixL, mixR], 1); mix = np.tanh(mix * 1.05) / np.tanh(1.05)
sf.write('mix.wav', mix.astype(np.float32), SR, subtype='FLOAT')
print('mix.wav', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), 'sfx events', len(S['schedule']))
