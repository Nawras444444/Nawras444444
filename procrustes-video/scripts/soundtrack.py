"""Build the final soundtrack: voiceover + dark industrial drone + SFX synced to shots.

Usage: python3 scripts/soundtrack.py  ->  public/soundtrack.wav
Timings (seconds) mirror src/timeline.ts (frame / 30).
"""
import wave

import numpy as np

SR = 48000
FPS = 30
TOTAL = 1485 / FPS  # 49.5 s
N = int(TOTAL * SR)
rng = np.random.default_rng(3)
L = np.zeros(N)
R = np.zeros(N)

# shot starts in frames (keep in sync with src/timeline.ts)
SHOTS = [0, 95, 198, 310, 436, 561, 736, 875, 1024, 1126, 1225, 1336]
SCENE_STARTS = [0, 198, 436, 736, 1024, 1225]


def t(frame):
    return frame / FPS


def add(s, x, g=1.0, pan=0.0):
    i = int(s * SR)
    if i >= N:
        return
    x = x[: N - i]
    L[i : i + len(x)] += x * g * (1 - max(pan, 0))
    R[i : i + len(x)] += x * g * (1 + min(pan, 0))


def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def hp(x, k):
    return x - lp(x, k)


def envelope(n, a, d):
    tt = np.arange(n) / SR
    return np.minimum(tt / max(a, 1e-4), 1) * np.exp(-tt / d)


# ---------------------------------------------------------------- voice
w = wave.open("scripts/voice.wav")
vsr = w.getframerate()
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
if w.getnchannels() == 2:
    v = v.reshape(-1, 2).mean(1)
v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
v = v / (np.abs(v).max() + 1e-9) * 0.89
VOICE = np.zeros(N)
VOICE[: min(N, len(v))] = v[:N]

# ---------------------------------------------------------------- drone bed
tt = np.arange(N) / SR
lfo = 0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * tt)
drone = (
    np.sin(2 * np.pi * 55 * tt) * 0.55
    + np.sin(2 * np.pi * 82.41 * tt + 0.4) * 0.30 * lfo
    + np.sin(2 * np.pi * 110 * tt + 1.1) * 0.12
)
air = lp(rng.standard_normal(N), 60) * 0.35 * (0.6 + 0.4 * lfo)
bed = drone + air
# tension rises through scene 3, darkest in scene 4/5, opens to warm major in 6B
shape = np.interp(
    tt,
    [0, t(436), t(736), t(1024), t(1225), t(1336), TOTAL - 1.2, TOTAL],
    [0.55, 0.7, 1.0, 0.85, 0.9, 1.0, 1.0, 0.0],
)
bed *= shape
warm = (
    np.sin(2 * np.pi * 110 * tt) * 0.35
    + np.sin(2 * np.pi * 138.59 * tt) * 0.28
    + np.sin(2 * np.pi * 164.81 * tt) * 0.25
    + np.sin(2 * np.pi * 220 * tt) * 0.12
)
warm *= np.clip((tt - t(1336)) / 1.5, 0, 1) * np.clip((TOTAL - tt) / 1.2, 0, 1)
bed += warm
fade_in = np.clip(tt / 0.8, 0, 1)
bed *= fade_in * 0.10
add(0, bed, 1.0)


# ---------------------------------------------------------------- sfx
def whoosh(s, d=0.45, g=0.16):
    n = int(d * SR)
    x = rng.standard_normal(n)
    k = np.linspace(80, 6, n).astype(int)
    y = np.array([0.0] * n)
    c = np.cumsum(np.insert(x, 0, 0))
    idx = np.arange(n)
    lo = np.maximum(idx - k, 0)
    y = (c[idx + 1] - c[lo]) / (idx + 1 - lo)
    e = np.sin(np.pi * np.arange(n) / n) ** 2
    add(s - d * 0.6, y * e * 3, g, pan=-0.2)
    add(s - d * 0.6, y * e * 3, g * 0.8, pan=0.2)


def boom(s, g=0.5, f0=60):
    n = int(2.2 * SR)
    tt_ = np.arange(n) / SR
    f = f0 * np.exp(-tt_ * 1.4) + 28
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-tt_ * 2.0) + lp(rng.standard_normal(n), 25) * np.exp(-tt_ * 7) * 0.7
    add(s, x, g)


def metal(s, g=0.22, base=420, decay=0.9, pan=0.0):
    n = int(2.0 * SR)
    tt_ = np.arange(n) / SR
    x = sum(
        np.sin(2 * np.pi * base * r * tt_) * np.exp(-tt_ / (decay / r)) / r
        for r in (1, 2.76, 5.4, 8.93)
    )
    x += hp(rng.standard_normal(n), 4) * np.exp(-tt_ * 60) * 0.6
    add(s, x, g, pan)


def laser(s, g=0.22):
    n = int(0.9 * SR)
    tt_ = np.arange(n) / SR
    f = 3200 * np.exp(-tt_ * 3) + 300
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.3 * np.exp(-tt_ * 4) + np.sin(ph) * 0.5 * np.exp(-tt_ * 3)
    add(s, x, g)
    # spark crackle
    for _ in range(40):
        p = s + rng.uniform(0.0, 1.2)
        m = int(0.012 * SR)
        add(p, hp(rng.standard_normal(m), 3) * np.exp(-np.arange(m) / SR * 300), 0.18 * rng.uniform(0.3, 1), pan=rng.uniform(-0.6, 0.6))


def chain_rattle(s, d=1.2, g=0.12):
    for i in range(14):
        p = s + i * d / 14 + rng.uniform(-0.02, 0.02)
        metal(p, g * rng.uniform(0.5, 1), base=rng.uniform(900, 1500), decay=0.12, pan=rng.uniform(-0.7, 0.7))


def press_thud(s, g=0.35):
    boom(s, g, f0=90)
    metal(s, 0.08, base=180, decay=0.4)


def tick(s, g=0.06):
    m = int(0.02 * SR)
    add(s, hp(rng.standard_normal(m), 2) * np.exp(-np.arange(m) / SR * 250), g)


def shatter(s, g=0.35):
    boom(s, g * 0.8, f0=70)
    n = int(1.6 * SR)
    tt_ = np.arange(n) / SR
    add(s, hp(rng.standard_normal(n), 3) * np.exp(-tt_ * 3.5) * 0.6, g)
    for _ in range(30):
        metal(s + rng.uniform(0.05, 1.5), 0.05, base=rng.uniform(1200, 3000), decay=0.08, pan=rng.uniform(-0.8, 0.8))


def riser(s, d=1.2, g=0.08):
    n = int(d * SR)
    tt_ = np.arange(n) / SR
    x = lp(rng.standard_normal(n), 8) * (tt_ / d) ** 2
    add(s - d, x, g)


boom(0.0, 0.45)
for f in SHOTS[1:]:
    whoosh(t(f), g=0.10 if f not in SCENE_STARTS else 0.16)
for f in SCENE_STARTS[1:]:
    boom(t(f), 0.22, f0=55)

# 1A: spotlight hum hit at headline reveal
metal(t(20), 0.07, base=240, decay=1.5)
# 1B: height markers lock
tick(t(95 + 30), 0.08)
tick(t(95 + 38), 0.08)
# 2A: door glow swell
riser(t(198 + 60), 1.6, 0.06)
# 2B: ruler sweep ticks + badge pop
for i in range(12):
    tick(t(310 + 20) + i * 0.09, 0.05)
metal(t(310 + 80), 0.12, base=600, decay=0.5)
# 3A: laser cut on "قطع"
riser(t(436 + 79), 1.0, 0.08)
laser(t(436 + 79), 0.25)
boom(t(436 + 79), 0.2, f0=80)
# 3B: chains tension
chain_rattle(t(561 + 40), 1.3, 0.10)
metal(t(561 + 45), 0.12, base=320, decay=1.2)
chain_rattle(t(561 + 110), 0.8, 0.07)
# 4A: press thuds
for f in (736 + 18, 736 + 52, 736 + 86):
    press_thud(t(f), 0.22)
# 4B: conveyor clacks (monotonous)
for i in range(16):
    tick(t(875 + 6) + i * 0.3, 0.05)
# 5A: arrow draw + X stamp
riser(t(1024 + 60), 1.3, 0.06)
metal(t(1024 + 75), 0.10, base=500, decay=0.4)
# 5B: soft water shimmer
n = int(3.3 * SR)
shimmer = lp(rng.standard_normal(n), 3) * 0.15 * np.sin(np.pi * np.arange(n) / n)
add(t(1126), shimmer, 0.15)
# 6A: shatter
shatter(t(1225 + 3), 0.35)
# 6B: final boom on "لا العكس"
riser(t(1336 + 82), 1.4, 0.08)
boom(t(1336 + 82), 0.45, f0=50)
metal(t(1336 + 82), 0.10, base=220, decay=2.5)

# ---------------------------------------------------------------- mix
fx = np.stack([L, R], 1)
# duck fx/music under voice
venv = lp(np.abs(VOICE), int(0.08 * SR))
duck = 1 - 0.45 * np.clip(venv / 0.08, 0, 1)
fx *= duck[:, None]
mix = fx + VOICE[:, None] * 0.95
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * 0.93
out = (mix * 32767).astype(np.int16)
with wave.open("public/soundtrack.wav", "wb") as o:
    o.setnchannels(2)
    o.setsampwidth(2)
    o.setframerate(SR)
    o.writeframes(out.tobytes())
print("ok", out.shape[0] / SR)
