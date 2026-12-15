#!/usr/bin/env python3
"""Sound for the visual-style video. No music (#89): soft UI / ASMR effects synthesized from
edl.js (#90-95), mixed under the voiceover at -14 LUFS with effects 18-24 dB behind it (#96).

python3 audio.py VO.wav [OUTDIR=build]  ->  OUTDIR/sfx.wav (effects only), OUTDIR/mix.wav (final, 48 kHz stereo)
"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
HERE = Path(__file__).resolve().parent
EDL = json.loads(re.sub(r';\s*$', '', (HERE / 'edl.js').read_text().replace('EDL = ', '', 1)))
TD = dict(push=(.2, .2), circle=(.2, .2), tear=(.2, .2), split=(.2, .2), match=(.55, .25), wipe=(.25, .25),
          shutter=(.22, .23), tape=(.25, .25), flip=(.25, .25), iris=(.25, .25), collapse=(.35, .45))  # = scene.html TD
R = np.random.default_rng(74)


# ---------- building blocks ----------
def T(d): return np.arange(int(round(d * SR))) / SR
def norm(x): return x / (np.abs(x).max() + 1e-12)
def dec(t, tau): return np.exp(-t / tau)
def att(t, a): return np.clip(t / a, 0, 1)
def noise(n): return R.standard_normal(n)


def band(x, lo=None, hi=None, tilt=0):
    """Zero-phase band-pass in the frequency domain; tilt in dB per octave (-3 = pink)."""
    n = len(x); N = 1 << (n + 8192 - 1).bit_length()
    fs = np.maximum(np.fft.rfftfreq(N, 1 / SR), 1.0); g = np.ones_like(fs)
    if lo: g /= 1 + (lo / fs) ** 4
    if hi: g /= 1 + (fs / hi) ** 4
    if tilt: g *= (fs / 1000) ** (tilt / 6.02)
    return np.fft.irfft(np.fft.rfft(x, N) * g, N)[:n]


def sweep(x, fc, oct_bw=1.2, N=1024, H=256):
    """Band-pass whose centre follows fc (Hz, one value per sample): windowed FFT overlap-add."""
    w = np.hanning(N); fs = np.log2(np.maximum(np.fft.rfftfreq(N, 1 / SR), 20))
    p = np.concatenate([np.zeros(N), x, np.zeros(N)]); fc = np.concatenate([np.full(N, fc[0]), fc, np.full(N, fc[-1])])
    out = np.zeros(len(p)); ws = np.zeros(len(p))
    for i in range(0, len(p) - N + 1, H):
        g = np.exp(-0.5 * ((fs - np.log2(fc[i + N // 2])) / (oct_bw / 2.355)) ** 2)  # oct_bw = FWHM in octaves
        out[i:i + N] += np.fft.irfft(np.fft.rfft(p[i:i + N] * w) * g, N) * w
        ws[i:i + N] += w * w
    return (out / np.maximum(ws, 1e-9))[N:N + len(x)]


def put(dst, src, at, g=1.0):
    i = int(round(at * SR))
    if i < 0: src, i = src[-i:], 0
    n = min(len(src), len(dst) - i)
    if n > 0: dst[i:i + n] += g * src[:n]


def fade(n, a, r):
    e = np.ones(n); i, j = int(a * SR), int(r * SR)
    e[:i] = np.sin(np.linspace(0, np.pi / 2, i)) ** 2; e[n - j:] = np.cos(np.linspace(0, np.pi / 2, j)) ** 2
    return e


def pan(x, p):
    """Equal-power pan, unity in the centre; p in -1..1, scalar or per sample."""
    th = (np.asarray(p) + 1) * np.pi / 4
    return np.sqrt(2) * np.stack([x * np.cos(th), x * np.sin(th)], 1)


def gliss(t, f0, f1, k):
    """Sine gliding exponentially from f0 to f1 with time constant k."""
    return np.sin(2 * np.pi * (f1 * t + (f0 - f1) * k * (1 - np.exp(-t / k))))


def crackle(d, rate, lo, hi, tau=.0007):
    """Random tiny impulses: the fibre noise of paper and tape."""
    n = int(d * SR); x = np.zeros(n); k = R.poisson(rate * d)
    x[R.integers(0, n, k)] = R.uniform(.3, 1, k) * R.choice((-1, 1), k)
    return band(np.convolve(x, np.exp(-np.arange(int(.005 * SR)) / (tau * SR)))[:n], lo, hi)


# ---------- sounds (#90-95) ----------
def click(f=2400, tau=.005, grit=.5, d=.05):
    f *= 1 + R.uniform(-.03, .03); t = T(d)
    return norm(np.sin(2 * np.pi * f * t) * dec(t, tau) * att(t, .0004)
                + grit * norm(band(noise(len(t)), 1500, 9000)) * dec(t, .0008))

def tick(): return click(4300, .0025, .35, .03)
def tagclick(): return click(1650, .009, .6, .08)

def pen():
    o = np.zeros(int(.14 * SR)); put(o, click(3100, .004, .8), 0); put(o, click(2300, .006, .7), .065, .85)
    return norm(o)

def pop(f0=820, f1=210, k=.011, tau=.03, d=.16):
    t = T(d)
    return norm(gliss(t, f0, f1, k) * dec(t, tau) * att(t, .001) + .2 * norm(band(noise(len(t)), 1500, 7000)) * dec(t, .0015))

def pop3d():
    o = np.zeros(int(.34 * SR)); put(o, pop(470, 118, .022, .055, .34), 0); put(o, pop(1150, 400, .008, .016, .1), 0, .4)
    return norm(o)

def rubber():
    t = T(.38)
    f = (205 + 190 * np.exp(-t / .028)) * (1 + .07 * np.sin(2 * np.pi * 19 * t) * np.exp(-t / .09))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + .25 * np.sin(2 * ph) * dec(t, .03)) * dec(t, .075) * att(t, .002))

def glass():
    t = T(1.9)
    s = sum(a * np.sin(2 * np.pi * 1568 * r * t + R.uniform(0, 6.3)) * dec(t, tau)
            for r, a, tau in ((1, 1, 1.2), (2.42, .4, .6), (4.53, .18, .3), (7.11, .08, .15)))
    return norm(s * att(t, .0015) + .12 * norm(band(noise(len(t)), 3000, 12000)) * dec(t, .002))

def chime():
    o = np.zeros(int(1.7 * SR)); t = T(1.6)
    for at, f, g in ((0, 1318.5, 1), (.085, 1975.5, .8)):  # E6 then B6
        put(o, sum(a * np.sin(2 * np.pi * f * r * t) * dec(t, tau) for r, a, tau in ((1, 1, .9), (2, .16, .4), (3.01, .05, .2))) * att(t, .003), at, g)
    return norm(o)

def thud():
    t = T(.6)
    return norm(gliss(t, 96, 47, .05) * dec(t, .16) * att(t, .003) + .5 * gliss(t, 270, 150, .02) * dec(t, .035)
                + .3 * norm(band(noise(len(t)), 60, 900)) * dec(t, .025))

def lock():
    o = np.zeros(int(.3 * SR)); t = T(.25)
    put(o, click(3400, .003, 1.0), 0); put(o, click(1900, .006, .9), .045, .9)
    put(o, .3 * np.sin(2 * np.pi * 2650 * t) * dec(t, .05) + .5 * gliss(t, 420, 240, .01) * dec(t, .03), .045)
    return norm(o)

def tape(d=.42):
    t = T(d); u = t / d
    s = .6 * norm(sweep(noise(len(t)), 4200 * (1800 / 4200) ** u, 1.4)) + norm(crackle(d, 900, 1200, 7000))
    return norm(s * np.sin(np.pi * u) ** .7)

def paper(d=.42):
    t = T(d); u = t / d
    rough = .5 + .5 * np.abs(norm(band(noise(len(t)), None, 40)))
    s = norm(crackle(d, 1700, 900, 6500, .0006)) + .5 * norm(band(noise(len(t)), 1200, 5000)) * rough
    return norm(s * np.sin(np.pi * u) ** 1.2)

def stamp():
    t = T(.35)
    return norm(gliss(t, 185, 85, .02) * dec(t, .06) * att(t, .002) + .45 * norm(band(noise(len(t)), 150, 1400)) * dec(t, .02)
                + .25 * norm(band(noise(len(t)), 350, 1000)) * np.exp(-((t - .03) / .02) ** 2))

def lightclick():
    o = np.zeros(int(.12 * SR)); put(o, click(1150, .010, .9), 0); put(o, click(2100, .004, .6), .022, .45)
    return norm(o)

def echo():
    t = T(.5); o = np.zeros(int(1.7 * SR))
    x = norm((np.sin(2 * np.pi * 104 * t) + .35 * np.sin(2 * np.pi * 208 * t + 1) + .12 * np.sin(2 * np.pi * 415 * t)) * dec(t, .12) * att(t, .008)
             + .25 * norm(band(noise(len(t)), 120, 900)) * dec(t, .03))
    for k in range(5):  # repeats, each one duller
        put(o, x, k * .19, .42 ** k); x = band(x, None, 1400 / (k + 1))
    return norm(o)

def whoosh(d=.45, f0=450, f1=1700, peak=.35, bw=1.3, shape='pass'):
    """Filtered-noise air: 'pass' rises in pitch with loudness, 'rise' glides f0 to f1, 'fall' f1 to f0."""
    t = T(d); u = t / d
    e = np.where(u < peak, np.sin(np.pi / 2 * u / peak) ** 2, np.cos(np.pi / 2 * np.clip((u - peak) / (1 - peak), 0, 1)) ** 2)
    k = {'pass': e, 'rise': u, 'fall': 1 - u}[shape]
    return norm(sweep(noise(len(t)), f0 * (f1 / f0) ** k, bw) * e)

def swish(): return whoosh(.26, 900, 4200, .35, 1.0)

def ruler():
    o = np.zeros(int(.6 * SR))
    for k in range(9): put(o, click(2500 if k % 4 == 0 else 3300, .003, .4, .03), k * .055, 1 if k % 4 == 0 else .55)
    return norm(o)

def murmur(d=2.4):  # crowd babble: band-limited noise voices with syllable-rate gating, spread in stereo
    n = int(d * SR); o = np.zeros((n, 2))
    for _ in range(14):
        f = R.uniform(260, 900); gate = np.clip(norm(band(noise(n), None, R.uniform(3, 7))), 0, 1) ** 1.5
        o += pan(norm(band(noise(n), .7 * f, 1.6 * f)) * gate, R.uniform(-.8, .8))
    return np.stack([band(o[:, 0], None, 2500), band(o[:, 1], None, 2500)], 1) * fade(n, .25, .7)[:, None]

def hush(d=3.0):  # quiet studio air
    n = int(d * SR)
    return np.stack([band(noise(n), 250, 5000, -3), band(noise(n), 250, 5000, -3)], 1) * fade(n, .8, 1.4)[:, None]

def breath(d=1.1):
    t = T(d); u = t / d
    x = band(noise(len(t)), 300, 3000) + .8 * sweep(noise(len(t)), 900 * (700 / 900) ** u, 1.6)
    e = np.where(u < .32, np.sin(np.pi / 2 * u / .32) ** 2, np.clip(np.cos(np.pi / 2 * (u - .32) / .68), 0, 1) ** 2.5)
    return norm(x * e)

GEN = dict(click=click, tick=tick, swish=swish, pop=pop, glass=glass, pen=pen, thud=thud, lock=lock, pop3d=pop3d,
           rubber=rubber, tape=tape, stamp=stamp, lightclick=lightclick, echo=echo, chime=chime, murmur=murmur,
           hush=hush, ruler=ruler, breath=breath)
HIT = dict(click=-23, tick=-24, swish=-23, pop=-22, glass=-23, pen=-24, thud=-20, lock=-22, pop3d=-21, rubber=-21,
           tape=-22, stamp=-21, lightclick=-23, echo=-22, chime=-20)  # peak dBFS


def eo_inv(y):
    """Fraction of the time at which cubic-bezier(.22,1,.36,1) (EO in scene.html) reaches y."""
    lo, hi = 0.0, 1.0
    for _ in range(50):
        u = (lo + hi) / 2
        lo, hi = (u, hi) if 3 * (1 - u) ** 2 * u + 3 * (1 - u) * u * u + u ** 3 < y else (lo, u)
    return 3 * (1 - u) ** 2 * u * .22 + 3 * (1 - u) * u * u * .36 + u ** 3


# ---------- timeline ----------
def events():
    E = []  # (time s, sound, peak dBFS, pan or (pan_from, pan_to))
    for s in EDL['shots']:
        t, kind = s['t'], s.get('in')
        a, b = TD.get(kind, (0, 0))
        if kind == 'push': E.append((t - a - .04, whoosh(.44, 450, 1700, .28), -25, (.35, -.35)))  # B enters from the right
        elif kind in ('circle', 'iris'): E.append((t - a - .03, whoosh(.42 + .08 * (kind == 'iris'), 380, 1500, .3, 1.6), -25, 0))
        elif kind == 'tear': E.append((t - .21, paper(.42), -24, 0))
        elif kind == 'split':
            E.append((t - a - .03, whoosh(.3, 800, 3200, .25, 1.1), -26, (-.3, .3) if s.get('dir') == 'h' else 0))
            E.append((t + b - .01, click(2600, .004, .4), -28, 0))
        elif kind == 'match':  # zoom through the pupil
            E.append((t - a, whoosh(.85, 260, 3000, .82, 1.4, 'rise'), -23, 0)); E.append((t + .2, pop(170, 60, .02, .09, .3), -24, 0))
        elif kind == 'wipe': E.append((t - a - .02, whoosh(.52, 550, 2400, .5, 1.3), -25, (-.35, .35)))
        elif kind == 'shutter':
            E.append((t - a - .02, whoosh(.45, 500, 1800, .3), -29, 0))
            for k, p in enumerate((-.3, .3, .3, -.3)): E.append((t - a + k * .12 * (a + b), click(2900 if k % 2 == 0 else 2500, .004, .7, .04), -27, p))
        elif kind == 'tape': E.append((t - .25, tape(.5), -24, (-.3, .3)))
        elif kind == 'flip':
            E.append((t - a, whoosh(.5, 700, 2200, .5, 1.4), -28, 0))
            for k in range(9): E.append((t - a + ((k / 8) * .45 + .275) * (a + b), click(3800 - 150 * k, .0025, .3, .03), -29, (k - 4) / 12))
        elif kind == 'collapse':  # fall into the centre, soft thup, slow open
            E.append((t - a, whoosh(.38, 450, 2600, .9, 1.3, 'fall'), -25, 0)); E.append((t - .01, pop(300, 95, .015, .05, .25), -27, 0))
            E.append((t, whoosh(.6, 400, 1800, .12, 1.4, 'rise'), -27, 0))
        c = s.get('core') or s.get('counter')
        if s.get('hit') and c: E.append((c['t'], GEN[s['hit']](), HIT[s['hit']], 0))
        if s.get('tag'): E.append((s['tag']['t'], tagclick(), -24, 0))
        if s.get('counter'):  # one tick per digit step of the 0.0 -> 0.5s counter
            n = s['counter']; E += [(n['t'] + .5 * eo_inv(k / 5), click(3000 + 300 * k, .003, .3, .03), -27, 0) for k in range(1, 6)]
        E += [(t0, GEN[name](), db, 0) for t0, name, db in s.get('sfx', [])]
    return E


def write(path, x):
    b = np.round(np.clip(x, -1, 1) * 8388607).astype('<i4').reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(3); w.setframerate(SR); w.writeframes(b)


def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *map(str, a)], check=True, capture_output=True, text=True).stderr

def loud(path):
    e = ff('-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])


if __name__ == '__main__':
    vo, out = Path(sys.argv[1]), Path(sys.argv[2] if len(sys.argv) > 2 else HERE / 'build')
    out.mkdir(parents=True, exist_ok=True)
    mix = np.zeros((int(round(EDL['dur'] * SR)), 2)); E = events()
    for t0, x, db, p in E:
        x = norm(x) * 10 ** (db / 20)
        put(mix, x if x.ndim == 2 else pan(x, np.linspace(*p, len(x)) if isinstance(p, tuple) else p), t0)
    pk = 20 * np.log10(np.abs(mix).max())
    assert np.isfinite(mix).all() and pk < -12, pk  # effects stay well under the voice
    write(out / 'sfx.wav', mix); print(f'sfx: {len(E)} events, peak {pk:.1f} dBFS')

    # voice: gentle compression to dual-mono stereo, gain to -14 LUFS (#96), effects summed under it, true-peak limit
    ff('-i', vo, '-af', 'aresample=48000,highpass=f=70,acompressor=threshold=-21dB:ratio=2.5:attack=5:release=120:knee=4,'
       'pan=stereo|c0=c0|c1=c0', '-c:a', 'pcm_s24le', out / 'vo_c.wav')
    I, tp = loud(out / 'vo_c.wav'); g = -14 - I
    for _ in range(2):  # second pass corrects for what the limiter took off
        ff('-i', out / 'vo_c.wav', '-i', out / 'sfx.wav', '-filter_complex',
           f'[0:a]volume={g:.2f}dB,apad[v];[v][1:a]amix=inputs=2:normalize=0:duration=shortest,'
           'aresample=192000,alimiter=limit=-2.5dB:level=0,aresample=48000', '-c:a', 'pcm_s24le', out / 'mix.wav')
        I2, tp2 = loud(out / 'mix.wav'); g += -14 - I2
    print(f'voice {I:.1f} LUFS, peak {tp:.1f} dBFS; mix {I2:.1f} LUFS, true peak {tp2:.1f} dBFS')
    assert abs(I2 + 14) <= .5 and tp2 <= -1, (I2, tp2)
