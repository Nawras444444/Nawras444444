"""Synthesize the 120 BPM synthwave bed (music.wav) and the cue-synced SFX track (sfx.wav).

All cue times come from PRODUCTION_BIBLE.md (VO-synced). Usage: python3 synth_audio.py <outDir>
"""
import sys, wave, pathlib
import numpy as np

SR, DUR, BPM = 48000, 35.0, 120
N = int(SR * DUR)
BEAT = 60 / BPM
rng = np.random.default_rng(1)
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")


def write(path, x):
    x = np.clip(x, -1, 1)
    st = (np.stack([x, x], 1) if x.ndim == 1 else x)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())


def filt(x, lo=None, hi=None, order=2):
    """Zero-phase FFT band filter (smooth Butterworth-shaped magnitude)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    H = np.ones_like(f)
    if hi: H /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: H /= np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X * H, len(x))


def add(buf, t0, sig, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[max(i, 0):j] += g * sig[max(0, -i):j - i]


def tt(d): return np.arange(int(d * SR)) / SR
def saw(ph): return 2 * (ph % 1) - 1
def env(d, a, r):
    t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def note(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- music
kick_s = (lambda t: np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t / .03)) / SR) * np.exp(-t / .28))(tt(.5))
clap_s = filt(rng.standard_normal(int(.25 * SR)), 900, 3500) * env(.25, .001, .06)
hat_s = filt(rng.standard_normal(int(.06 * SR)), 7000) * env(.06, .0005, .015)

kick, clap, hat, bass, pad, arp = (np.zeros(N) for _ in range(6))
# Am - F - C - G, one chord per bar (2 s)
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
roots = [33, 29, 36, 31]
SLEEP = (25.5, 29.25)                       # scene 7: half-time, no hats/claps
nb = int(DUR / BEAT)
for b in range(nb):
    t0 = b * BEAT
    sleep = SLEEP[0] <= t0 < SLEEP[1]
    if not sleep or b % 4 == 0: add(kick, t0, kick_s)
    if not sleep:
        if b % 2 == 1: add(clap, t0, clap_s, .8)
        add(hat, t0 + BEAT / 2, hat_s, .9); add(hat, t0 + BEAT / 4, hat_s, .35); add(hat, t0 + 3 * BEAT / 4, hat_s, .35)
for s16 in range(int(DUR / (BEAT / 4))):
    t0 = s16 * BEAT / 4; bar = int(t0 // (4 * BEAT)) % 4
    d = BEAT / 4; t = tt(d)
    f = note(roots[bar] + (12 if s16 % 4 == 2 else 0))
    sig = (saw(f * t) + .5 * saw(f * 1.005 * t)) * env(d, .003, .07)
    add(bass, t0, sig)
    c = chords[bar]; m = c[s16 % 3] + 12 + (12 if (s16 // 3) % 2 else 0)
    add(arp, t0, np.sign(np.sin(2 * np.pi * note(m) * t)) * env(d, .002, .05))
for bar in range(int(np.ceil(DUR / (4 * BEAT)))):
    d = 4 * BEAT; t = tt(d); sig = np.zeros(len(t))
    for m in chords[bar % 4]:
        for det in (-.07, 0, .07):
            sig += saw(note(m + det) * t + rng.random())
    add(pad, bar * d, sig * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .2))
bass, arp, pad = filt(bass, hi=420, order=3), filt(arp, hi=2600), filt(pad, 180, 1600)
clap = filt(clap, 300)
tN = np.arange(N) / SR
pump = 1 - .65 * np.exp(-((tN % BEAT) / .12))      # kick sidechain pump
music = 1.0 * kick + .45 * clap + .22 * hat + .5 * bass * pump + .16 * pad * pump + .09 * arp * pump
# scene-7 dip (-6 dB) with short ramps, final fade 34.4 -> 35
g = np.ones(N)
dip = np.clip(np.minimum((tN - 25.25) / .25, (29.5 - tN) / .25), 0, 1)
g *= 1 - .5 * dip
g *= np.clip((35 - tN) / .6, 0, 1)
music *= g
music /= np.abs(music).max() / .9
write(out / "music.wav", music)

# ---------------------------------------------------------------- sfx
sfx = np.zeros(N)

def bass_drop(d=.9, f0=130, f1=32):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t / .18)
    s = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / .38)
    s[:int(.02 * SR)] += filt(rng.standard_normal(int(.02 * SR)), 2000) * .6
    return s

def whoosh(d=.45, peak=.7):
    t = tt(d); n = rng.standard_normal(len(t))
    e = np.where(t < peak * d, (t / (peak * d)) ** 2, np.exp(-(t - peak * d) / .06))
    lo, hi = filt(n, 300, 1500), filt(n, 1500, 7000)   # crossfade low->high band
    mix = t / d
    return ((1 - mix) * lo + mix * hi) * e

def click(f=2600):
    t = tt(.03); return np.sin(2 * np.pi * f * t) * np.exp(-t / .006) + filt(rng.standard_normal(len(t)), 3000) * np.exp(-t / .002) * .5

def key():
    t = tt(.04)
    return filt(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t / .006) + .4 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / .01)

def typing(t0, chars, cps, g=.5):
    for i in range(chars): add(sfx, t0 + i / cps + rng.uniform(-.008, .008), key(), g * rng.uniform(.7, 1))

def beep(f=1250, d=.07):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, (d - t) / .01) * np.minimum(1, t / .003)

def water():
    t = tt(.25); f = 500 + 1600 * (1 - np.exp(-t / .03))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .05)

def glitch(d=.2):
    t = tt(d); s = np.zeros(len(t)); k = 0
    while k < len(t):
        L = int(rng.uniform(.008, .03) * SR); f = rng.uniform(150, 2400)
        s[k:k + L] = np.sign(np.sin(2 * np.pi * f * t[:len(s[k:k + L])])) * rng.uniform(.3, 1)
        k += L
    return filt(np.round(s * 4) / 4, hi=6000)

def riser(d=.9):
    t = tt(d); n = filt(rng.standard_normal(len(t)), 800)
    tone = saw(np.cumsum(200 + 1200 * (t / d) ** 2) / SR)
    return (n * .7 + tone * .3) * (t / d) ** 2.5

for t0 in (0.0, 4.26, 5.95, 17.26, 31.06): add(sfx, t0, bass_drop(), .95)
add(sfx, 19.64, bass_drop(1.0, 160, 30), 1.0); add(sfx, 19.64, filt(rng.standard_normal(int(.6 * SR)), 400) * env(.6, .001, .12), .5)
add(sfx, 21.24, bass_drop(.45, 140, 45), .7)
for t0 in (32.0, 33.0): add(sfx, t0, bass_drop(.4, 110, 40), .45)
for cut, d in ((5.25, .45), (10.25, .45), (14.25, .4), (25.5, .45)): add(sfx, cut - .7 * d, whoosh(d), .55)
add(sfx, 10.36 - .12, whoosh(.18), .25)                     # chip
add(sfx, 22.4 - .6 * .7, whoosh(.7, .6), .3)                 # soft whoosh on cross dissolve
add(sfx, 29.1 - .6 * .6, whoosh(.6, .6), .3)                 # into fade-to-black
for t0 in (5.35, 5.55, 5.75, 5.95, 15.83, 16.45, 17.63, 29.52, 30.5): add(sfx, t0, click(), .45)
typing(1.67, 16, 22); typing(6.47, 9, 24, .35); typing(8.35, 12, 28, .3); typing(11.27, 8, 11.8)
typing(12.63, 14, 30, .25); typing(14.53, 16, 25); typing(20.13, 12, 22); typing(23.64, 15, 30, .3); typing(27.11, 18, 30, .18)
# counter ticks follow the drum index crossings (same easing as index.html)
prev = 0
for f in range(1, 401):
    p = f / 400; idx = int(32 * (1 - (1 - p) ** 2.4))
    if idx != prev: add(sfx, 16.6 + p * .66, click(1800), .3); prev = idx
add(sfx, 18.3, glitch(), .45)
for t0 in (18.8, 19.05, 19.3): add(sfx, t0, beep(), .2)
add(sfx, 22.74, water(), .6); add(sfx, 22.93, water() * .5, .4)
add(sfx, 33.5, riser(), .4)
sfx *= np.clip((35 - tN) / .6, 0, 1)
sfx /= np.abs(sfx).max() / .9
write(out / "sfx.wav", sfx)
print("music + sfx written")
