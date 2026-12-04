"""Synthesize the same SFX the page plays live (Web Audio) from events.json, mix under the voiceover.
usage: python3 sfx.py voiceover.wav events.json out.wav"""
import sys, json, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def tone(f0, f1, dur, vol, kind='sine', delay=0.0):
    n = int(SR * (dur + delay)); t = np.arange(int(SR * dur)) / SR
    f = f0 * (f1 / f0) ** (t / dur)                       # exponential sweep, like exponentialRampToValueAtTime
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) if kind == 'sine' else 2 / np.pi * np.arcsin(np.sin(ph))
    env = np.minimum(t / .005, 1) * np.exp(np.log(1e-4) * t / dur)
    out = np.zeros(n); out[int(SR * delay):] = w * env * vol
    return out

def whoosh(dur, vol):
    n = int(SR * dur); t = np.arange(n) / SR
    x = rng.uniform(-1, 1, n); spec = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    out = np.zeros(n); hop = 1024                          # crude moving band-pass: filter windows around a swept centre
    for s in range(0, n, hop):
        p = s / n; fc = 300 * (2800 / 300) ** (p / .55) if p < .55 else 2800 * (500 / 2800) ** ((p - .55) / .45)
        band = np.exp(-((np.log(fr + 1) - np.log(fc)) ** 2) / .5)
        seg = np.fft.irfft(spec * band, n)[s:s + hop]; out[s:s + len(seg)] = seg
    out /= np.abs(out).max() + 1e-9
    env = np.where(t < dur / 2, t / (dur / 2), (dur - t) / (dur / 2))
    return out * env * vol

def mixin(dst, src, at):
    i = int(at * SR); src = src[:max(0, len(dst) - i)]; dst[i:i + len(src)] += src

SFX = {
    'pop': lambda: tone(900, 260, .09, .18),
    'pop2': lambda: tone(1300, 420, .11, .16, 'tri'),
    'whoosh': lambda: whoosh(.35, .22),
    'whooshBig': lambda: whoosh(.55, .32),
    'ding': lambda: _sum(tone(1318, 1310, 1.0, .14), tone(1976, 1970, .8, .08)),
    'beat': lambda: _sum(tone(70, 40, .16, .5), tone(62, 38, .14, .38, delay=.17)),
    'chime': lambda: _sum(*[tone(f, f * .99, .7, .1, delay=d) for f, d in zip([784, 988, 1175, 1568], [0, .12, .24, .36])]),
}
def _sum(*xs):
    out = np.zeros(max(map(len, xs)))
    for x in xs: out[:len(x)] += x
    return out

vo_path, ev_path, out_path = sys.argv[1:4]
with wave.open(vo_path) as w:
    vr, vo = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
vo = np.interp(np.arange(int(len(vo) * SR / vr)) / SR, np.arange(len(vo)) / vr, vo)   # resample to 48k
total = np.zeros(int(117.5 * SR)); total[:len(vo)] += vo[:len(total)]
fx = np.zeros_like(total)
for e in json.load(open(ev_path)): mixin(fx, SFX[e['k']](), e['t'])
mix = total + fx * .55
mix *= .95 / max(np.abs(mix).max(), 1e-9)
assert np.isfinite(mix).all() and np.abs(mix).max() <= 1
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out_path, len(mix) / SR, 's')
