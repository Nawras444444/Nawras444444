#!/usr/bin/env python3
"""Synthesize the UI sound-effect bed (same cues as the HTML's Web Audio SFX) and mix it under the voiceover."""
import re, wave, pathlib, numpy as np
R = pathlib.Path(__file__).parent
SR, DUR = 48000, 71.0
cues = [(float(t), k) for t, k in re.findall(r"\[(\d+(?:\.\d+)?), '(\w+)'\]", re.search(r"const SFX = \[(.*?)\];", (R/"src/index.html").read_text(), re.S).group(1))]
rng = np.random.default_rng(3)
out = np.zeros(int(SR * DUR))
def env(n, a, rel):
    t = np.arange(n) / SR
    return np.where(t < a, t / a, np.exp(-(t - a) / (rel / 5)))
def sweep(f0, f1, d):
    t = np.arange(int(SR * d)) / SR
    f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def bandnoise(d, f0, f1):
    n = int(SR * d); x = rng.standard_normal(n); y = np.zeros(n)
    # time-varying 2-pole resonator
    t = np.arange(n) / SR; fc = f0 * (f1 / f0) ** (t / d); r = .985
    y1 = y2 = 0.
    for i in range(n):
        c = 2 * r * np.cos(2 * np.pi * fc[i] / SR)
        v = x[i] + c * y1 - r * r * y2; y2, y1 = y1, v; y[i] = v
    return y / (np.abs(y).max() + 1e-9)
for t, k in cues:
    if k in ('whoosh', 'off'):
        d = .7; s = bandnoise(d, *( (3000, 120) if k == 'off' else (300, 3200))) * env(int(SR*d), .22, .45) * .55
    elif k in ('pop', 'tick', 'rise'):
        f0, f1, d = {'pop': (520, 240, .14), 'tick': (1400, 900, .14), 'rise': (220, 880, .7)}[k]
        s = sweep(f0, f1, d) * env(int(SR*d), .008, d) * (.25 if k == 'tick' else .5)
    elif k == 'click':
        d = .05; s = np.diff(rng.standard_normal(int(SR*d) + 1)) * env(int(SR*d), .002, .04) * .35
    elif k == 'shine':
        d = .8; s = np.zeros(int(SR*d))
        for j, fr in enumerate((1318.5, 1760, 2637)):
            o = int(SR*j*.06); n = int(SR*.62); tt = np.arange(n)/SR
            s[o:o+n] += (2/np.pi*np.arcsin(np.sin(2*np.pi*fr*tt))) * env(n, .01, .6) * .18
    i = int(SR * t); out[i:i+len(s)] += s[:len(out)-i]
out *= .5
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open(str(R / "assets/sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(len(cues), "cues ->", R / "assets/sfx.wav")
