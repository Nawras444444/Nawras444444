# Builds out/sfx.wav (48 kHz mono) from the cue list the page exports to out/sfx.json.
import json, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)
cfg = json.load(open('out/sfx.json'))
track = np.zeros(int((cfg['dur'] + 1) * SR))


def whoosh(d=0.75):
    n = int(d * SR); t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    alpha = 0.015 + 0.25 * np.sin(np.pi * t) ** 2  # sweeping one-pole lowpass = air rush
    out = np.empty(n); y = 0.0
    for i in range(n):
        y += alpha[i] * (noise[i] - y); out[i] = y
    out -= np.convolve(out, np.ones(64) / 64, 'same')  # drop rumble
    out *= np.sin(np.pi * t) ** 2
    return 0.22 * out / np.abs(out).max()


def click(d=0.05):
    t = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.006) + 0.3 * rng.standard_normal(t.size) * np.exp(-t / 0.002)
    return 0.16 * s / np.abs(s).max()


def tick(d=0.35):
    t = np.arange(int(d * SR)) / SR
    s = (np.sin(2 * np.pi * 1320 * t) + 0.4 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t / 0.09)
    return 0.07 * s / np.abs(s).max()


SOUNDS = {'whoosh': whoosh(), 'click': click(), 'tick': tick()}
for at, kind in cfg['sfx']:
    s = SOUNDS[kind]; i = max(0, int(at * SR))
    track[i:i + s.size] += s[:track.size - i]

with wave.open('out/sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(track, -1, 1) * 32767).astype('<i2').tobytes())
print('sfx cues:', len(cfg['sfx']))
