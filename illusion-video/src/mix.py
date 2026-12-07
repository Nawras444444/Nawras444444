# Voice + the same subtle UI sounds the player synthesizes (no music) -> out/mix.wav (48 kHz mono)
import json, subprocess, wave
import numpy as np
from pathlib import Path

R = Path(__file__).resolve().parent.parent
SR, D = 48000, 67.0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(R / 'assets/voice.wav'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     check=True, capture_output=True).stdout
voice = np.frombuffer(raw, np.float32)
out = np.zeros(int(SR * D), np.float32)
out[:len(voice)] = voice[:len(out)]
rng = np.random.default_rng(7)

def env(n, g, dur):  # exponential decay from g to ~0 over dur
    t = np.arange(n) / SR
    return g * np.exp(-t / dur * 9.2)

def sweep(f0, f1, dur, n):  # exponential frequency sweep phase
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** np.minimum(t / dur, 1)
    return 2 * np.pi * np.cumsum(f) / SR

def bandpass(x, fc, q=0.8):  # biquad with per-sample centre frequency
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        w = 2 * np.pi * fc[i] / SR; a = np.sin(w) / (2 * q); c = np.cos(w); a0 = 1 + a
        o = (a * v - a * x2 + 2 * c * y1 - (1 - a) * y2) / a0
        x2, x1, y2, y1 = x1, v, y1, o; y[i] = o
    return y

def sfx(kind):
    if kind in ('pop', 'tick'):
        tk = kind == 'tick'; n = int(SR * 0.12); f = 2400 if tk else 900
        ph = sweep(f, f / 2, 0.06, n)
        w = np.sign(np.sin(ph)) if tk else np.sin(ph)
        return w * env(n, 0.02 if tk else 0.07, 0.025 if tk else 0.09)
    if kind == 'thud':
        n = int(SR * 0.25); return np.sin(sweep(140, 45, 0.18, n)) * env(n, 0.22, 0.22)
    if kind == 'snap':
        n = int(SR * 0.05); x = np.diff(rng.standard_normal(n + 1)) * 0.5  # crude high-pass
        return x * env(n, 0.12, 0.05)
    n = int(SR * 0.4); t = np.arange(n) / SR  # whoosh
    fc = 300 * (2600 / 300) ** np.minimum(t / 0.32, 1)
    e = np.where(t < 0.18, 0.06 * (t / 0.18) ** 2, 0.06 * np.maximum(0, 1 - (t - 0.18) / 0.22) ** 2)
    return bandpass(rng.standard_normal(n), fc) * e * 4

for t, kind in json.load(open(R / 'out/cues.json')):
    s = sfx(kind); i = int(t * SR); out[i:i + len(s)] += s[:len(out) - i]
peak = np.abs(out).max()
if peak > 0.98: out *= 0.98 / peak
with wave.open(str(R / 'out/mix.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('mix.wav', len(out) / SR, 's, voice peak', float(np.abs(voice).max()), 'mix peak', float(peak))
