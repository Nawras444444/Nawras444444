# Mix the voiceover with the same soft SFX the page plays (whoosh / pop / chime), no music.
# Usage: python3 mix.py events.json voiceover.wav out.wav   (events.json comes from window.EVENTS)
import json, sys, wave, numpy as np

SR, DUR = 48000, 99.0
ev, vo_path, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
mix = np.zeros(int(SR * DUR))
rng = np.random.default_rng(7)

def env(n, peak, a, r):  # exponential attack to peak at a, decay to silence at r (same as the page)
    t = np.arange(n) / SR
    up = 1e-4 * (peak / 1e-4) ** np.clip(t / a, 0, 1)
    down = peak * (1e-4 / peak) ** np.clip((t - a) / (r - a), 0, 1)
    return np.where(t < a, up, down)

def sweep(f0, f1, n):  # exponential frequency ramp
    return f0 * (f1 / f0) ** (np.arange(n) / max(n - 1, 1))

def whoosh():
    n = int(0.85 * SR); x = rng.uniform(-1, 1, n)
    f = np.concatenate([sweep(350, 2200, int(0.35 * SR)), sweep(2200, 500, n - int(0.35 * SR))])
    y = np.zeros(n); lo = bp = 0.0; q = 1 / 0.9  # Chamberlin state-variable band-pass, Q 0.9
    for i in range(n):
        k = 2 * np.sin(np.pi * f[i] / SR); lo += k * bp; hi = x[i] - lo - q * bp; bp += k * hi; y[i] = bp
    return y / (np.abs(y).max() + 1e-9) * env(n, 0.1, 0.32, 0.8)

def pop():
    n = int(0.2 * SR); f = np.concatenate([sweep(420, 900, int(0.08 * SR)), np.full(n - int(0.08 * SR), 900.0)])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.16, 0.012, 0.18)

def chime():
    n = int(1.9 * SR); y = np.zeros(n)
    for i, fq in enumerate((1046.5, 1318.5, 1568)):
        s = int(i * 0.09 * SR); m = int(1.7 * SR)
        y[s:s + m] += np.sin(2 * np.pi * fq * np.arange(m) / SR) * env(m, 0.08, 0.02, 1.6)
    return y

SFX = {'whoosh': whoosh, 'pop': pop, 'chime': chime}
for e in ev:
    x = SFX[e['k']](); i = int(e['t'] * SR); x = x[:len(mix) - i]; mix[i:i + len(x)] += x

w = wave.open(vo_path); assert w.getsampwidth() == 2
vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
vo = vo.reshape(-1, w.getnchannels()).mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / w.getframerate())) / SR, np.arange(len(vo)) / w.getframerate(), vo)
mix[:len(vo)] += vo[:len(mix)]
mix /= max(1.0, np.abs(mix).max() / 0.97)  # only scale down if it would clip
o = wave.open(out, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
o.writeframes((np.repeat(mix[:, None], 2, 1) * 32767).astype('<i2').tobytes()); o.close()
print('mixed', len(ev), 'events')
