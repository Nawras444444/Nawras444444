#!/usr/bin/env python3
"""Mix the voiceover with light synthesized sound effects.

Usage: mix.py VOICE.wav sfx-events.json OUT.wav [duration]
  whoosh: soft filtered-noise sweep at every scene cut
  tick:   gentle click when a caption line appears
  pop:    small rising blip when the rank badge pops in
"""
import json, subprocess, sys
import numpy as np

SR = 48000
voice_path, ev_path, out_path = sys.argv[1:4]
dur = float(sys.argv[4]) if len(sys.argv) > 4 else None

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", voice_path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice = np.frombuffer(raw, np.float32).copy()
n = int((dur or len(voice) / SR + 1.0) * SR)
mix = np.zeros(n, np.float32)
mix[:min(n, len(voice))] += 0.89 * voice[:n]          # -1 dB headroom for the effects
rng = np.random.default_rng(7)


def whoosh(d=0.75, amp=0.16):
    t = np.arange(int(d * SR)) / SR
    noise = rng.standard_normal(len(t)).astype(np.float32)
    # one-pole low-pass whose cutoff sweeps up then down
    fc = 350 + 3200 * np.sin(np.pi * t / d) ** 2
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(noise); s = 0.0
    for i in range(len(noise)):
        s = a[i] * s + (1 - a[i]) * noise[i]; y[i] = s
    y -= np.convolve(y, np.ones(64) / 64, mode="same")          # trim rumble
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    y = y * env
    return amp * y / (np.abs(y).max() + 1e-9)


def tick(amp=0.13):
    t = np.arange(int(0.10 * SR)) / SR
    y = 0.7 * np.sin(2 * np.pi * 1650 * t) + 0.3 * np.sin(2 * np.pi * 3300 * t)
    y *= np.exp(-t / 0.016)
    y[:200] += 0.4 * rng.standard_normal(200) * np.exp(-np.arange(200) / 40)
    return amp * y / np.abs(y).max()


def pop(amp=0.16):
    d = 0.16; t = np.arange(int(d * SR)) / SR
    f = 520 + 520 * (t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) * np.minimum(1, t / 0.004)
    return amp * y / np.abs(y).max()


SFX = {"whoosh": whoosh, "tick": tick, "pop": pop}
cache = {}
for ev in json.load(open(ev_path)):
    k = ev["type"]
    s = cache.setdefault(k, SFX[k]())
    i = int(ev["t"] * SR)
    if i < 0: s, i = s[-i:], 0
    j = min(n, i + len(s)); mix[i:j] += s[: j - i]

peak = np.abs(mix).max()
# soft limiter above 0.9 so a sound effect over a loud syllable never clips
over = np.abs(mix) > 0.9
mix[over] = np.sign(mix[over]) * (0.9 + 0.09 * np.tanh((np.abs(mix[over]) - 0.9) / 0.09))
stereo = np.repeat(mix[:, None], 2, axis=1)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-c:a", "pcm_s16le", out_path], input=stereo.astype(np.float32).tobytes(), check=True)
print("wrote", out_path, f"{n / SR:.2f}s, peak {peak:.2f}")
