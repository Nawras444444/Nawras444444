# Synthesise the cartoon effects the licensed catalogue lacks (pop, whoosh, riser, boing, wheel roll, gears, buzz).
import numpy as np, wave
SR = 48000
rng = np.random.default_rng(7)
def save(name, y):
    y = y / (np.abs(y).max() + 1e-9) * 0.89
    w = wave.open(f'public/sfx/synth-{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
def t_(d): return np.arange(int(SR * d)) / SR
def bandnoise(d, centre, q=1.2):
    """noise whose band centre follows centre(t) (Hz), via STFT gains"""
    n = int(SR * d); x = rng.standard_normal(n + 2048); hop, win = 256, np.hanning(1024)
    out = np.zeros(n + 2048); freqs = np.fft.rfftfreq(1024, 1 / SR)
    for i in range(0, n, hop):
        c = centre(i / SR); g = np.exp(-0.5 * (np.log(freqs + 1) - np.log(c)) ** 2 / (0.35 / q) ** 2)
        out[i:i + 1024] += np.fft.irfft(np.fft.rfft(x[i:i + 1024] * win) * g) * win
    return out[:n]
# pop: a mouth pop, falling pitch, 90 ms
t = t_(0.09); f = 900 * np.exp(-t * 28) + 260
save('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * (1 - np.exp(-t * 2000)))
# whoosh: 0.55 s, airy, peak at 0.3 s
d = 0.55; t = t_(d)
save('whoosh', bandnoise(d, lambda s: 500 + 2200 * np.exp(-((s - 0.3) / 0.12) ** 2)) * np.exp(-((t - 0.3) / 0.13) ** 2))
# riser: 1.3 s, rising tone + noise, ends at its peak
d = 1.3; t = t_(d); f = 180 * (7 ** (t / d))
save('riser', (0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * bandnoise(d, lambda s: 300 * (10 ** (s / d)))) * (t / d) ** 2.2)
# boing: spring, 0.7 s
d = 0.7; t = t_(d); f = 210 * (1 + 0.45 * np.sin(2 * np.pi * 11 * t) * np.exp(-3.5 * t)) * (1 + 0.6 * np.exp(-12 * t))
save('boing', (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-4.2 * t) * (1 - np.exp(-t * 900)))
# wheel roll: rumble with joint clacks, 1.6 s
d = 1.6; t = t_(d); rum = np.convolve(rng.standard_normal(len(t)), np.ones(60) / 60, 'same')
clack = np.zeros(len(t))
for k in np.arange(0.05, d, 1 / 9): i = int(k * SR); clack[i:i + 400] += np.sin(2 * np.pi * 1400 * t_(400 / SR)) * np.exp(-t_(400 / SR) * 120)
env = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.4)
save('roll', (rum * 6 + clack * 0.35) * env)
# gears: ratchet ticks at 16 Hz over a motor hum, 1.6 s
d = 1.6; t = t_(d); hum = sum(np.sin(2 * np.pi * 95 * k * t) / k for k in range(1, 6)) * 0.25
tick = np.zeros(len(t))
for k in np.arange(0.02, d, 1 / 16): i = int(k * SR); m = min(600, len(t) - i); tick[i:i + m] += rng.standard_normal(m) * np.exp(-t_(m / SR) * 300) * np.sin(2 * np.pi * 3200 * t_(m / SR))
env = np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.3)
save('gears', (hum + tick * 0.9) * env)
# buzz: massage vibration, 1.2 s, 48 Hz with wobble
d = 1.2; t = t_(d); y = np.tanh(3 * np.sin(2 * np.pi * 48 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * t))
save('buzz', y * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.25))
print('ok')
