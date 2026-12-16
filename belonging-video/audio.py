# Builds build/vo.wav (VO with the timeline's inserted pauses), build/music.wav (atmospheric piano +
# warm pad: mysterious D minor, opening to F major at the "chains break" cut) and build/sfx.wav
# (sub-bass pulses on loop cuts, neural blip). mux.sh mixes them.
import json, subprocess, wave, os
import numpy as np

SR = 48000
TL = json.load(open('timeline.json'))
END = TL['end']; N = int(END * SR)
rng = np.random.default_rng(7)
os.makedirs('build', exist_ok=True)

def wread(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16) / 32768.0

def wwrite(p, x):
    x = np.atleast_2d(x.T).T if x.ndim == 1 else x
    with wave.open(p, 'wb') as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

# --- VO with pauses (same mapping as timeline.py) ---
v = TL['vo']; vo = wread('src/vo.wav')
a, b = int(v['A'] * SR), int(v['B'] * SR)
out = np.concatenate([vo[:a], np.zeros(int(v['GA'] * SR)), vo[a:b], np.zeros(int(v['GB'] * SR)), vo[b:]])
wwrite('build/vo.wav', np.pad(out, (0, max(0, N - len(out))))[:N])

# --- music ---
def lowpass(x, fc):  # zero-phase FFT lowpass with soft knee
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))

def piano(f, d=3.5, vel=1.0):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 7):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        y += np.sin(2 * np.pi * fk * t) * np.exp(-t * (0.7 + 0.55 * k)) / k ** 1.6
    y *= np.minimum(t / 0.004, 1)
    y[:480] += rng.standard_normal(480) * np.exp(-np.arange(480) / 60) * 0.05
    return y * vel

def pad(fs, d, warm):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f in fs:
        for det in (-0.003, 0.0, 0.003):
            y += sum(np.sin(2 * np.pi * f * (1 + det) * h * t + rng.uniform(0, 6)) * g
                     for h, g in ((1, 1), (2, 0.35 + 0.25 * warm), (3, 0.12 + 0.12 * warm)))
    env = np.minimum(t / 1.6, 1) * np.minimum((d - t) / 1.6, 1)
    return y * env / (3 * len(fs))

def add(buf, t, x, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    x = x[:N - i]
    buf[i:i + len(x), 0] += x * g * (1 - pan); buf[i:i + len(x), 1] += x * g * (1 + pan)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
MINOR = [[50, 57, 62, 64, 65], [46, 53, 57, 62, 65], [43, 50, 53, 58, 62], [45, 52, 57, 59, 64]]   # Dm9 Bbmaj7 Gm7 Asus
MAJOR = [[46, 53, 58, 62, 65], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [50, 57, 62, 65, 69]]   # Bb F C Dm
WARM = next(s['start'] for i, s in enumerate(TL['shots']) if i == 23)       # shot 24: chains break
I0, I1 = TL['vo']['interlude']; OUT = TL['shots'][44]['start']

def level(t):  # section dynamics
    if t < 45: return 0.55
    if t < WARM: return 0.7
    if I0 <= t < I1: return 1.0
    return 0.85

mus = np.zeros((N, 2)); padbus = np.zeros((N, 2))
t, ci = 0.0, 0
while t < END - 1:
    warm = t >= WARM; ch = (MAJOR if warm else MINOR)[ci % 4]; d = 4.0
    if t + d > OUT and t < OUT: d = OUT - t        # land the final chord on the outro
    if t >= OUT: ch, d = MAJOR[1], END - t           # outro: long F chord
    lv = level(t)
    add(padbus, t, pad([hz(m) for m in ch[:3]] + [hz(ch[0] - 12)], d + 1.6, warm), 0.55 * lv)
    step = 0.5 if warm else 1.0
    for k in range(int(d / step)):
        if rng.random() < (0.85 if warm else 0.6):
            m = ch[rng.integers(1, 5)] + 12 * rng.integers(0, 2)
            add(mus, t + k * step + rng.uniform(0, 0.03), piano(hz(m), vel=rng.uniform(0.5, 0.9)), 0.16 * lv, rng.uniform(-0.5, 0.5))
    add(mus, t, piano(hz(ch[0]), 5, 0.9), 0.2 * lv)     # bass note on each chord
    t += d; ci += 1
mus += np.stack([lowpass(padbus[:, c], 1800) for c in (0, 1)], 1)

# reverb: decaying noise IR, FFT convolution
ir_n = int(2.8 * SR); tt = np.arange(ir_n) / SR
wet = np.zeros_like(mus); L = 1 << int(np.ceil(np.log2(N + ir_n)))
for c in (0, 1):
    ir = rng.standard_normal(ir_n) * np.exp(-tt / 0.9); ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    wet[:, c] = np.fft.irfft(np.fft.rfft(mus[:, c], L) * np.fft.rfft(ir, L), L)[:N]
mus = mus * 0.75 + wet * 0.5
fade = np.clip((END - np.arange(N) / SR) / 6.0, 0, 1) ** 1.5      # fade to silence at the end
mus *= np.minimum(np.arange(N) / SR / 1.5, 1)[:, None] * fade[:, None]
wwrite('build/music.wav', mus / np.abs(mus).max() * 0.5)

# --- sfx: sub-bass pulses (loop cuts) + neural blip ---
sfx = np.zeros((N, 2))
n = int(1.2 * SR); t = np.arange(n) / SR
sub = np.sin(2 * np.pi * np.cumsum(38 + 30 * np.exp(-t * 6)) / SR) * np.exp(-t * 3.2) * np.minimum(t / 0.01, 1)
for p in TL['pulses']:
    add(sfx, p, sub, 0.1)                                   # -20 dBFS
n = int(0.35 * SR); t = np.arange(n) / SR
blip = np.sin(2 * np.pi * np.cumsum(1400 * np.exp(-t * 4) + 300) / SR) * np.exp(-t * 12) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t))
add(sfx, TL['neural'], blip, 0.05)
wwrite('build/sfx.wav', sfx)
print('ok', round(END, 2), 's')
