# mix.wav = voice (peak -3 dBFS) + synthesized noir music bed (-26 dB, ducked 4 dB under speech)
#           + synthesized SFX (<= -18 dB) placed from timeline.json
import json, subprocess, wave
import numpy as np

SR = 48000
tl = json.load(open('timeline.json'))
D = tl['dur']; N = int(D * SR)
rng = np.random.default_rng(4)
t_ = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)

def band(x, lo, hi):  # FFT band-pass with soft edges
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))
def noise(d, lo=20, hi=20000): return band(rng.standard_normal(int(d * SR)), lo, hi)
def env(d, a, r): t = t_(d); return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / r)
def sweep(f0, f1, d, k=4):
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def tone(f, d, a=.005, r=.5, harm=(1,)):
    t = t_(d); return sum(np.sin(2 * np.pi * f * h * t) / h ** 1.3 for h in harm) * env(d, a, r)
def at(buf, s, x, g=1.0):
    i = int(s * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * g
def peak(x, p): return x / (np.abs(x).max() + 1e-9) * p
def fades(x, fi=.05, fo=.3):
    n1, n2 = int(fi * SR), int(fo * SR); x = x.copy()
    x[:n1] *= np.linspace(0, 1, n1); x[-n2:] *= np.linspace(1, 0, n2); return x
def seq(parts, d):  # place (offset, signal) parts into one clip of length d
    y = np.zeros(int(d * SR))
    for o, x in parts: at(y, o, x)
    return y
def A(*xs):  # sum clips of different lengths
    y = np.zeros(max(map(len, xs)))
    for x in xs: y[:len(x)] += x
    return y
click = lambda: noise(.012, 2500, 12000) * env(.012, .0005, .003)

# --- SFX library (mono). dur = scene remaining length for ambiences ---
def sfx(name, dur):
    if name == 'ping':    return A(tone(1760, .6, .002, .18, (1, 1.5)), .5 * tone(60, .3, .005, .1))
    if name == 'tension': return A(sweep(95, 38, 1.6, 2.5) * env(1.6, .005, .55), .4 * noise(1.0, 40, 900) * env(1.0, .002, .15))
    if name == 'thud':    return A(sweep(80, 45, .35, 9) * env(.35, .002, .08), .3 * click())
    if name == 'tick':    return seq([(k * .5, A(click(), .3 * tone(3200, .02, .0005, .004))) for k in range(5)], 2.6)
    if name == 'whoosh':  n = noise(.5, 120, 1400); t = t_(.5); return n * np.sin(np.pi * t / .5) ** 3
    if name == 'sub':     return sweep(52, 30, 1.8, 1.8) * env(1.8, .006, .5)
    if name == 'busy':    return seq([(k * .5, tone(480, .25, .004, 9) + tone(620, .25, .004, 9)) for k in range(3)], 1.6)
    if name == 'rain':    return fades(noise(dur, 1500, 9000) + .5 * noise(dur, 200, 1200), .3, .4)
    if name == 'tap':     return A(click() * 1.5, .4 * tone(2600, .03, .0005, .006))
    if name == 'heart':   return seq([(o, sweep(70, 42, .2, 14) * env(.2, .003, .05)) for o in (0, .24, .9, 1.14)], 1.5)
    if name == 'drawer':  t = t_(.6); return A(noise(.6, 250, 1600) * np.sin(np.pi * t / .6) * (1 + .5 * np.sin(2 * np.pi * 23 * t)), seq([(.65, noise(.25, 3000, 9000) * env(.25, .01, .06))], 1.0))
    if name == 'lock':    return seq([(0, A(click(), .5 * tone(2500, .04, .0005, .01))), (.07, A(click() * 1.4, .6 * tone(1900, .06, .0005, .015)))], .2)
    if name == 'riser':   t = t_(2.2); return (np.sin(2 * np.pi * np.cumsum(220 + 1000 * (t / 2.2) ** 2) / SR) * .6 + noise(2.2, 2000, 8000) * .4) * (t / 2.2) ** 2
    if name == 'keys':    return seq([(o, click() * (1 + .3 * (k % 2))) for k, o in enumerate([0, .14, .31, .42, .6, .73, .95, 1.1])], 1.3)
    if name == 'beep':    return tone(1250, .14, .002, .05)
    if name == 'reveal':  return A(sweep(110, 35, 2.2, 2) * env(2.2, .004, .7), .35 * tone(220, 2.0, .002, .5, (1, 2.76, 5.4)))
    if name == 'wind':    t = t_(dur); return fades(noise(dur, 40, 420) * (1 + .4 * np.sin(2 * np.pi * .4 * t)), .4, .5)
    if name == 'latch':   return seq([(0, click() * 1.3), (.04, sweep(90, 50, .2, 10) * env(.2, .002, .05))], .3)
    if name == 'idle':    t = t_(dur); return fades((np.sin(2 * np.pi * 33 * t) + .5 * np.sin(2 * np.pi * 66 * t)) * (1 + .3 * np.sin(2 * np.pi * 11 * t)) + noise(dur, 30, 160), .4, .4)
    if name == 'screech': t = t_(.7); return np.sin(2 * np.pi * np.cumsum(2900 - 500 * t / .7) / SR) * noise(.7, 5, 60) * np.sin(np.pi * t / .7)
    if name == 'stab':    return sum(tone(f, .6, .002, .14, (1, 2, 3)) for f in (220, 233.1, 329.6))
    if name == 'siren':   t = t_(5.5); return fades(band(np.sin(2 * np.pi * np.cumsum(720 + 260 * np.sin(2 * np.pi * .45 * t)) / SR), 200, 1400), 1.2, 1.5)
    if name == 'radio':
        t = t_(3.2); gate = (np.sin(2 * np.pi * 2.3 * t) + np.sin(2 * np.pi * 3.7 * t + 1) > .2).astype(float)
        return noise(3.2, 400, 2800) * band(gate, 1, 40) * (1 + .6 * np.sin(2 * np.pi * 7 * t)) + seq([(0, click()), (3.1, click())], 3.2)
    if name == 'cuffs':   return seq([(k * .045, A(click(), .4 * tone(3100, .03, .0005, .008))) for k in range(6)], .4)
    if name == 'breath':  t = t_(1.4); return noise(1.4, 350, 1600) * np.sin(np.pi * t / 1.4) ** 2
    if name == 'chime':   return tone(1046.5, 1.6, .003, .5, (1, 2.4, 3.9)) + .6 * seq([(.14, tone(1568, 1.4, .003, .45, (1, 2.4)))], 1.6)
    if name == 'buzz':    t = t_(1.0); return np.sign(np.sin(2 * np.pi * 165 * t)) * ((t < .4) | ((t > .55) & (t < .95))) * .6
    if name == 'piano':   return A(tone(110, 3.5, .004, 1.1, (1, 2, 3, 4, 5)), .5 * tone(220, 3.0, .004, .8, (1, 2, 3)))
    raise KeyError(name)

LEVEL = {'sub': -15, 'tension': -15, 'reveal': -15, 'stab': -17, 'rain': -24, 'wind': -22, 'idle': -24,
         'siren': -26, 'radio': -26, 'breath': -26, 'screech': -24, 'whoosh': -18}
fx = np.zeros(N)
for sc in tl['scenes']:
    for d in sc['sfx']:
        x = sfx(d['n'], max(.5, sc['e'] - d['t']))
        at(fx, d['t'], peak(x, db(LEVEL.get(d['n'], -18)) * d['g']))

# --- music bed: low noir pulse -> drop to piano/pad at scene 23 -> warm swell to the end ---
S = {sc['i']: sc['s'] for sc in tl['scenes']}
drop, warm, swell = S[23], S[24], S[28]
mus = np.zeros(N); T = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * T) + .5 * np.sin(2 * np.pi * 82.4 * T) + .25 * np.sin(2 * np.pi * 110 * T)) * (.75 + .25 * np.sin(2 * np.pi * .07 * T))
mus += drone * np.clip((drop + 1 - T), 0, 1) * np.clip(T / 2, 0, 1)
for b in np.arange(.4, drop, .8):                         # 75 bpm low pulse
    at(mus, b, sweep(62, 40, .5, 9) * env(.5, .004, .14), .9)
def pad(s, d, freqs, g):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t + 1) for f in freqs)
    at(mus, s, x * np.sin(np.pi * t / d) ** 1.5, g)
for k, s in enumerate(np.arange(0, drop, 6)):              # A minor / F dark pads
    pad(s, 7, [(220, 261.6, 329.6), (174.6, 220, 261.6)][k % 2], .12)
for k, s in enumerate(np.arange(drop, warm, 1.4)):         # sparse piano after the drop
    at(mus, s, tone([440, 329.6, 392, 261.6, 329.6, 293.7][k % 6], 2.4, .004, .7, (1, 2, 3, 4)), .35)
chords = [(174.6, 220, 261.6), (261.6, 329.6, 392), (220, 261.6, 329.6), (196, 246.9, 293.7)]  # F C Am G
for k, s in enumerate(np.arange(warm - .5, D, 3.5)):
    g = .16 * (1 + .7 * np.clip((s - swell) / 6, 0, 1))
    pad(s, 4.6, chords[k % 4], g)
    for j, f in enumerate(chords[k % 4]):
        at(mus, s + j * .45, tone(f * 2, 2.0, .004, .6, (1, 2, 3)), .2 * g / .16)
mus = peak(mus, db(-26))

# --- voice + ducking ---
raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', 'voice.wav', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.int16).astype(float) / 32768
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
voice = peak(voice, db(-3))
w = int(.03 * SR); rms = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same'))
target = np.where(rms > db(-36), db(-4), 1.0)
duck = np.empty(N); g = 1.0; a, r = 1 - np.exp(-1 / (.06 * SR)), 1 - np.exp(-1 / (.4 * SR))
for i in range(0, N, 64):                                   # gain smoother at 64-sample steps
    tg = target[i]; g += (tg - g) * (1 - (1 - (a if tg < g else r)) ** 64); duck[i:i + 64] = g
music = mus * duck

end = int((D - 2.5) * SR); fo = np.ones(N); fo[end:] = np.linspace(1, 0, N - end) ** 2
L = voice + (music * .95 + fx) * fo
R = voice + (music * 1.05 + fx) * fo
y = np.stack([L, R], 1); y /= max(1, np.abs(y).max() / db(-1))
out = wave.open('mix.wav', 'wb'); out.setnchannels(2); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((y * 32767).astype('<i2').tobytes()); out.close()
print('mix.wav', D, 's, peak', round(20 * np.log10(np.abs(y).max()), 1), 'dBFS')
