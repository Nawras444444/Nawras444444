"""Mix voice-over + ducked music bed + synthesized SFX (times from build/sfx.json, logged by the page).
usage: python3 audio.py VO.wav MUSIC.mp3 build/sfx.json build/mix   ->  build/mix.wav, build/mix.mp3"""
import json, re, subprocess, sys
import numpy as np

VO, MUSIC, EVENTS, OUT = sys.argv[1:5]
SR = 48000
rnd = np.random.default_rng(60)

def decode(path, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)

def lufs(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])

def onepole(x, cutoff):  # lowpass with per-sample cutoff (Hz)
    a = 1 - np.exp(-2 * np.pi * np.broadcast_to(cutoff, x.shape) / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y

def env(n, peak=.6):
    t = np.linspace(0, 1, n)
    return np.where(t < peak, np.sin(t / peak * np.pi / 2) ** 2, np.cos((t - peak) / (1 - peak) * np.pi / 2) ** 2)

def whoosh(dur=.45, rev=False):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    cut = 250 + 4200 * np.sin(np.pi * t) ** 1.5
    y = onepole(rnd.standard_normal(n), cut) * env(n, .62 if not rev else .9)
    return y / (np.abs(y).max() + 1e-9)

def tear(dur=.38):
    n = int(dur * SR); y = np.zeros(n)
    for _ in range(70):  # paper fibres: dense short bursts thinning out
        s = int(n * rnd.random() ** 1.6); L = int(SR * (.002 + .006 * rnd.random()))
        y[s:s + L] += rnd.standard_normal(min(L, n - s)) * (1 - s / n)
    y = np.diff(y, prepend=0)  # tilt toward the crisp highs
    y = onepole(y, 6000) * env(n, .15)
    return y / (np.abs(y).max() + 1e-9)

def impact(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 38 + 30 * np.exp(-t * 9)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.2)
    thump = onepole(rnd.standard_normal(n), 900) * np.exp(-t * 38) * 3
    y = body + thump
    return y / (np.abs(y).max() + 1e-9)

def tick(hi=True):
    n = int(.03 * SR); t = np.arange(n) / SR; f = 2600 if hi else 1900
    y = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 260)
    return y / np.abs(y).max()

def blip():
    n = int(.09 * SR); t = np.arange(n) / SR
    f = np.where(t < .04, 950, 1420)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .004) * np.exp(-t * 32)
    return y / np.abs(y).max()

def scan(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 420 + 1600 * t / dur
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.6 + .4 * np.sin(2 * np.pi * 18 * t)) * env(n, .5)
    return y

vo = decode(VO, 1)[:, 0]
music = decode(MUSIC, 2)
ev = json.load(open(EVENTS))
N = int(ev['dur'] * SR)
mix = np.zeros((N, 2))
mix[:len(vo)] += (vo * 10 ** (5 / 20))[:N, None]

# music bed: -11 dB, a further -7 dB while the voice speaks (10 ms RMS follower, fast attack, slow release)
m = music[:N] * 10 ** (-11 / 20)
m = np.pad(m, ((0, N - len(m)), (0, 0)))
hop = SR // 100
rms = np.sqrt(np.convolve(np.pad(vo, (0, max(0, N - len(vo))))[:N] ** 2, np.ones(hop) / hop, 'same'))
speak = (rms > .02).astype(float)
g = np.empty(N); acc = 0.0
att, rel = 1 - np.exp(-1 / (.04 * SR)), 1 - np.exp(-1 / (.45 * SR))
for i in range(0, N, hop):  # per-hop smoothing is enough for a gain curve
    tgt = speak[i]; k = att if tgt > acc else rel
    acc += (1 - (1 - k) ** hop) * (tgt - acc); g[i:i + hop] = acc
m *= 10 ** (-7 * g / 20)[:, None]
fade = np.ones(N); fi = int(.6 * SR); fo = int(2.2 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo) ** 2
mix += m * fade[:, None]

SYN = {'whoosh': (lambda: whoosh(.4), .10), 'whooshBig': (lambda: whoosh(.6), .15), 'tear': (tear, .16),
       'impact': (impact, .42), 'tick': (None, .09), 'blip': (blip, .055), 'scan': (lambda: scan(1.6), .035)}
ticks = 0
for e in ev['sfx']:
    t0, k, a = e['t'], e['k'], e.get('a', 1)
    parts = []
    if k == 'flare':  # rising air into a soft hit
        parts = [(whoosh(.7, rev=True), .16, -.62), (impact(), .3, 0)]
    elif k == 'tick':
        parts = [(tick(ticks % 2 == 0), .09, 0)]; ticks += 1
    else:
        fn, lvl = SYN[k]; parts = [(fn(), lvl, 0)]
    for y, lvl, off in parts:
        s = int((t0 + off) * SR)
        if s < 0: y, s = y[-s:], 0
        y = y[:max(0, N - s)] * lvl * a
        pan = .5 + .25 * np.sin(t0 * 3.1)  # gentle stereo spread
        mix[s:s + len(y), 0] += y * (1 - pan) * 2 ** .5
        mix[s:s + len(y), 1] += y * pan * 2 ** .5

tmp = OUT + '_raw.wav'
(np.clip(mix, -4, 4).astype(np.float32)).tofile(OUT + '_raw.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', OUT + '_raw.f32', tmp], check=True)
gain = -14 - lufs(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.79:level=false:attack=1:release=60:asc=1',
                '-c:a', 'pcm_s16le', OUT + '.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '.wav', '-c:a', 'libmp3lame', '-b:a', '160k', OUT + '.mp3'], check=True)
print('mix', OUT + '.wav', f'gain {gain:+.1f} dB ->', lufs(OUT + '.wav'), 'LUFS')
