"""Ambient score + transition SFX under the voiceover -> music.wav (44.1 kHz stereo)."""
import numpy as np, wave

SR = 44100
SC = [0, 5.4, 12.8, 19.95, 28.7, 34.6, 42.2, 50.95, 59.6, 68.5]
D = SC[-1]
N = int(SR * D)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
t_all = np.arange(N) / SR


def add(s, x, g=1.0, pan=0.0):
    i = int(s * SR)
    if i >= N:
        return
    x = x[:N - i]
    L[i:i + len(x)] += x * g * (1 - pan) ** 0.5
    R[i:i + len(x)] += x * g * (1 + pan) ** 0.5


def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode='same')


# chord per scene (Hz): minor, tense, uplifting, falling, resolving
CH = [
    [73.42, 110.0, 146.8, 174.6],   # Dm  hook
    [73.42, 110.0, 146.8, 174.6],   # Dm  labyrinth
    [58.27, 116.5, 146.8, 174.6],   # Bb  wings
    [65.41, 98.0, 130.8, 164.8],    # C   balance
    [87.31, 130.8, 174.6, 220.0],   # F   flight
    [65.41, 98.0, 155.6, 196.0],    # Cm-ish tension
    [73.42, 110.0, 138.6, 174.6],   # dark fall
    [49.0, 98.0, 146.8, 233.1],     # Gm  syndrome
    [87.31, 130.8, 174.6, 220.0],   # F   finale
]
for k in range(9):
    s0, s1 = SC[k], SC[k + 1]
    a0 = max(0, s0 - 0.6); dur = s1 + 0.8 - a0
    n = int(dur * SR); t = np.arange(n) / SR
    env = np.minimum(t / 1.2, 1) * np.minimum((dur - t) / 1.0, 1)
    sig = np.zeros(n)
    for j, f in enumerate(CH[k]):
        det = 1 + 0.0025 * (j - 1.5)
        sig += (np.sin(2 * np.pi * f * det * t) + 0.25 * np.sin(4 * np.pi * f * t + 1) + 0.08 * np.sin(6 * np.pi * f * t)) / (1 + j * 0.4)
    sig *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t + k)
    sig = lp(sig, 6)
    add(a0, sig * env, 0.05, pan=-0.15)
    add(a0 + 0.013, sig * env, 0.05, pan=0.15)

# airy noise bed
air = lp(rng.standard_normal(N), 60)
air /= np.abs(air).max()
L += air * 0.012; R += lp(rng.standard_normal(N), 60) / np.abs(air).max() * 0.012


def whoosh(at, d=0.9, g=0.18):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    k = (8 + 50 * (t / d)).astype(int)
    y = np.array([0.0] * n)
    c = np.cumsum(x)
    for w in (10, 25, 50):
        y += (c - np.concatenate([np.zeros(w), c[:-w]])) / w
    y *= np.sin(np.pi * t / d) ** 2
    add(at - d * 0.6, y / np.abs(y).max(), g, pan=-0.3)
    add(at - d * 0.6 + 0.02, y / np.abs(y).max(), g, pan=0.3)


def boom(at, g=0.5):
    n = int(2.4 * SR); t = np.arange(n) / SR
    f = 32 + 60 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
    x += lp(rng.standard_normal(n), 20) * np.exp(-t * 7) * 0.5
    add(at, x, g)


def riser(at, d=2.0, g=0.12):
    n = int(d * SR); t = np.arange(n) / SR
    f = 200 + 900 * (t / d) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.4 + lp(rng.standard_normal(n), 8) * (t / d) ** 3
    add(at - d, x, g)


def chime(at, g=0.06):
    for j, f in enumerate([880, 1318.5, 1760]):
        n = int(3 * SR); t = np.arange(n) / SR
        add(at + j * 0.09, np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2), g, pan=(j - 1) * 0.4)


for s in SC[1:-1]:
    whoosh(s)
riser(34.6, 2.2, 0.10)          # into the rush toward the sun
boom(47.6, 0.55)                # "وَسَقَطَ!" impact
boom(0.05, 0.25)                # opening hit
chime(1.25)                     # title reveal
chime(59.9, 0.05)               # finale

out = np.stack([L, R], 1)
fade = np.minimum(1, (D - t_all) / 1.5)[:, None]
out *= fade
out /= np.abs(out).max() * 1.1
with wave.open('music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print('music.wav', D, 's')
