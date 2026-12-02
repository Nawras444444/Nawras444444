"""Music bed + SFX for the Bystander Effect video, ducked under the voiceover -> build/bed.wav (48 kHz stereo)."""
import json, wave, os
import numpy as np

SR = 48000
T = json.loads(open('timing.js', encoding='utf-8').read().replace('window.TIMING=', '').rstrip().rstrip(';'))
DUR, SC = T['dur'], T['scenes']
N = int(DUR * SR)
rng = np.random.default_rng(7)
L = np.zeros(N); Rr = np.zeros(N)


def add(s, x, g=1.0, pan=0.0):
    i = int(s * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]
    L[i:i + len(x)] += x * g * (1 - max(0, pan)); Rr[i:i + len(x)] += x * g * (1 + min(0, pan))


def lp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), len(x))


def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 - 1 / (1 + (f / fc) ** 4)), len(x))


def env(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / r)


def saw(f, d, det=(0, 7, -7)):
    t = np.arange(int(d * SR)) / SR
    return sum(2 * ((t * f * 2 ** (c / 1200) + rng.random()) % 1) - 1 for c in det) / len(det)


def pad(freqs, s, d, g, fc):
    n = int(d * SR); a = min(1.2, d / 3)
    e = np.minimum(np.arange(n) / SR / a, 1) * np.minimum((d - np.arange(n) / SR) / a, 1)
    x = sum(saw(f, d) for f in freqs) / len(freqs)
    x = lp(x, fc) * e
    add(s, x, g, -.25); add(s + .013, x, g, .25)


def kick(g=1.0):
    n = int(.4 * SR); t = np.arange(n) / SR
    f = 42 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * g


def tick():
    n = int(.03 * SR); x = hp(rng.standard_normal(n), 4000)
    return x * np.exp(-np.arange(n) / SR * 160)


def pluck(f, d=.45):
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in (1, 2, 3, 4)) * np.exp(-t * 7)
    return x * np.minimum(t / .003, 1)


def whoosh(center, d=.75, g=.5, fc=1600):
    n = int(d * SR); t = np.arange(n) / SR
    x = lp(rng.standard_normal(n), fc) * np.sin(np.pi * t / d) ** 2.5
    s = center - d * .55
    add(s, x, g, -.5); add(s + .02, x, g, .5)


def boom(s, g=.9):
    n = int(2.2 * SR); t = np.arange(n) / SR
    f = 55 * np.exp(-t * 1.5) + 28
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4) + lp(rng.standard_normal(n), 300) * np.exp(-t * 7) * .7
    add(s, x, g)


def clank(s, g=.5):
    n = int(1.2 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) for f, dcy in ((187, 5), (431, 7), (977, 10), (1630, 14))) / 3
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 40) * .6
    add(s, x, g); boom(s, .45)


def riser(s, d, g=.25):
    n = int(d * SR); t = np.arange(n) / SR
    f = 180 + 1300 * (t / d) ** 2.2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * .5 + lp(rng.standard_normal(n), 3500) * (t / d) ** 3
    add(s, x, g)


TENSE_END = SC[9]  # golden-rule scene starts the uplifting section
# ---- tense section: A minor drones, 96 bpm pulse ----
A1, beat = 55.0, 60 / 96
prog_t = [(110, 130.8, 164.8), (87.3, 130.8, 174.6), (73.4, 110, 146.8), (82.4, 123.5, 164.8)]  # Am F Dm E
cd = beat * 8
k = 0; s = 0.0
while s < TENSE_END:
    d = min(cd + 1.0, TENSE_END - s + 1.2)
    pad(prog_t[k % 4], s, d, .16, 900)
    add(s, lp(saw(prog_t[k % 4][0] / 2, d, (0, 4)), 220) * np.minimum(np.arange(int(d * SR)) / SR / .8, 1) * np.minimum((d - np.arange(int(d * SR)) / SR) / .8, 1), .22)
    s += cd; k += 1
b = 0
while b * beat < TENSE_END - .2:
    t = b * beat
    if t > SC[1] and b % 2 == 0: add(t, kick(.5))
    if SC[3] <= t < SC[4]: add(t, tick(), .22); add(t + beat / 2, tick(), .12)  # stopwatch scene
    if SC[8] <= t < SC[9] and b % 2 == 0: add(t, kick(.7)); add(t + .18, kick(.45))  # heartbeat
    b += 1
# ---- uplifting section: C G Am F, plucks ----
up = [(130.8, 164.8, 196), (98, 123.5, 146.8), (110, 130.8, 164.8), (87.3, 110, 130.8)]
beat2 = 60 / 104; cd2 = beat2 * 4
s = TENSE_END; k = 0
while s < DUR:
    d = min(cd2 + .8, DUR - s)
    if d <= .1: break
    pad(up[k % 4], s, d, .15, 1500 if s < SC[11] else 2600)
    for j in range(8):
        tt = s + j * beat2 / 2
        if tt < DUR - .4:
            f = up[k % 4][j % 3] * (2 if j < 4 else 4)
            add(tt, pluck(f), .05 if s < SC[10] else .07, (-.3 if j % 2 else .3))
    s += cd2; k += 1
b = 0
while SC[10] + b * beat2 < DUR - 1.5:
    add(SC[10] + b * beat2, kick(.55)); b += 1
# ---- SFX ----
tf = next(k['t0'] for p in T['pages'] if p['scene'] == 0 for k in p['tokens'] if 'سقطت' in k['text'])
boom(tf, .7)
for i, bt in enumerate(SC[1:12]):
    if i == 2: clank(bt, .55); whoosh(bt - .2, .5, .35)
    elif i == 7: boom(bt, .9); whoosh(bt, .5, .3, 900)
    elif i == 1: whoosh(bt, 1.0, .35, 2500)
    elif i == 10: riser(bt - 1.6, 1.6, .22); boom(bt, .75)
    else: whoosh(bt, .7, .5, 1800 if i % 2 else 1200)

# ---- duck under voice ----
with wave.open('assets/voice.wav') as wf:
    vsr = wf.getframerate(); v = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(float) / 32768
hop = vsr // 100
rms = np.sqrt(np.convolve(v ** 2, np.ones(hop * 4) / (hop * 4), 'same'))[::hop]
act = (rms > 0.02).astype(float)
act = np.convolve(act, np.ones(25) / 25, 'same')  # ~250 ms smoothing
ten = np.interp(np.arange(N) / SR, np.arange(len(act)) / 100, act, right=0)
duck = 1 - .45 * np.clip(ten * 1.6, 0, 1)
music = np.stack([L, Rr]) * duck
music /= np.max(np.abs(music)) + 1e-9
music *= 0.42
fade = np.minimum(1, (N - np.arange(N)) / (SR * 1.2)); music *= fade
os.makedirs('build', exist_ok=True)
with wave.open('build/bed.wav', 'w') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((np.clip(music.T, -1, 1) * 32767).astype(np.int16).tobytes())
print('bed.wav', DUR, 's')
