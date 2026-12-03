"""Synthesize the player's subtle UI SFX offline at the timeline cue times and mix under the voiceover.

Usage: python3 tools/sfx_mix.py <cues.json> <voice.wav> <out.wav> [duration_s] [sfx_gain]
Mirrors the Web Audio recipes in index.html (whoosh, pop, tick, click, thump, glitch, shimmer, flat).
"""
import json
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def env(n, a, peak):
    """Exponential attack/decay envelope like the Web Audio version."""
    t = np.arange(n) / SR
    na = max(1, int(a * SR))
    e = np.empty(n)
    e[:na] = np.geomspace(1e-4, peak, na)
    e[na:] = np.geomspace(peak, 1e-4, n - na) if n > na else []
    return e


def sweep(f0, f1, d):
    n = int(d * SR)
    f = np.geomspace(f0, f1, n)
    return np.cumsum(2 * np.pi * f / SR), n


def osc(f0, f1, d, peak, wave_="sine"):
    ph, n = sweep(f0, f1, d)
    if wave_ == "square":
        s = np.sign(np.sin(ph))
    elif wave_ == "triangle":
        s = 2 / np.pi * np.arcsin(np.sin(ph))
    else:
        s = np.sin(ph)
    return s * env(n, 0.005, peak)


def noise(d, f0, f1, q, peak, a=0.08):
    """Band-passed noise with a swept centre (simple 2-pole resonator per sample block)."""
    n = int(d * SR)
    x = rng.uniform(-1, 1, n)
    y = np.zeros(n)
    fc = np.geomspace(f0, f1, n)
    y1 = y2 = 0.0
    for i in range(n):
        w = 2 * np.pi * fc[i] / SR
        r = np.exp(-w / (2 * q))
        b1, b2 = 2 * r * np.cos(w), -r * r
        v = (1 - r) * x[i] + b1 * y1 + b2 * y2
        y2, y1 = y1, v
        y[i] = v
    y /= max(1e-9, np.abs(y).max())
    return y * env(n, a, peak)


RECIPES = {
    "whoosh": lambda: noise(0.45, 300, 2600, 0.8, 0.16, 0.18),
    "pop": lambda: osc(520, 1040, 0.09, 0.07),
    "tick": lambda: osc(1900, 1200, 0.04, 0.05, "triangle"),
    "click": lambda: mix(osc(2400, 900, 0.03, 0.08, "square"), osc(180, 90, 0.06, 0.08)),
    "thump": lambda: mix(osc(140, 42, 0.38, 0.34), noise(0.12, 1800, 400, 0.7, 0.08, 0.004)),
    "glitch": lambda: mix(noise(0.14, 3000, 600, 3, 0.1, 0.004), osc(880, 220, 0.12, 0.03, "square")),
    "shimmer": lambda: mix(osc(880, 1320, 0.7, 0.035), osc(1320, 1760, 0.8, 0.025)),
    "flat": lambda: osc(1000, 1000, 0.6, 0.03),
}


def mix(*parts):
    n = max(len(p) for p in parts)
    out = np.zeros(n)
    for p in parts:
        out[: len(p)] += p
    return out


def read_wav(path):
    with wave.open(path) as w:
        sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        t_old = np.arange(len(a)) / sr
        t_new = np.arange(int(len(a) * SR / sr)) / SR
        a = np.interp(t_new, t_old, a)
    return a


def main():
    cues = json.load(open(sys.argv[1]))
    voice = read_wav(sys.argv[2])
    dur = float(sys.argv[4]) if len(sys.argv) > 4 else 72.0
    gain = float(sys.argv[5]) if len(sys.argv) > 5 else 0.55
    bank = {k: f() for k, f in RECIPES.items()}
    sfx = np.zeros(int(dur * SR) + SR)
    for c in cues:
        s = bank[c["type"]]
        i = int(c["t"] * SR)
        sfx[i : i + len(s)] += s[: len(sfx) - i]
    out = np.zeros(int(dur * SR))
    out[: min(len(voice), len(out))] += voice[: len(out)]
    out += sfx[: len(out)] * gain
    peak = np.abs(out).max()
    if peak > 0.98:
        out *= 0.98 / peak
    with wave.open(sys.argv[3], "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(f"mixed {len(cues)} cues -> {sys.argv[3]} (peak {peak:.2f})")


if __name__ == "__main__":
    main()
