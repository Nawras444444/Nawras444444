# 70s soundtrack: VO lines placed per 7s scene + documentary-tension bed -> warm piano (scene 8) + SFX.
# usage: python3 audio.py vo.wav   -> mix.wav (48k stereo)
import numpy as np, wave, subprocess, sys
sr = 48000; D = 70; N = sr * D
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def add(s, x, g=1.0, pan=0.0):
    i = int(s * sr)
    if i >= N or i < 0: return
    x = x[:N - i] * g
    L[i:i + len(x)] += x * (1 - pan) ** .5 if pan > 0 else x
    R[i:i + len(x)] += x * (1 + pan) ** .5 if pan < 0 else x
def tt(d): return np.arange(int(d * sr)) / sr
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def env(d, a, dec): t = tt(d); return np.minimum(t / a, 1) * np.exp(-t / dec)
def noise(d): return rng.standard_normal(int(d * sr))
nf = lambda f: 440 * 2 ** ((f - 69) / 12)  # midi -> Hz

# ---------- instruments ----------
def saw(f, d, a=.8, rel=2.0):
    t = tt(d); w = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    e = np.minimum(t / a, 1) * np.minimum((d - t) / rel, 1); return lp(w * e, 18)
def piano(f, d=3.0, g=1.0):
    t = tt(d); x = np.zeros_like(t)
    for k in range(1, 8):
        fk = f * k * (1 + .0004 * k * k)
        x += np.sin(2 * np.pi * fk * t) / k ** 1.4 * np.exp(-t * (1.1 + .9 * k))
    return x * np.minimum(t / .004, 1) * g
def pluck(f, d=.35): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 14)
def thump(f0=60, d=.5, dec=.12):
    t = tt(d); f = f0 + 60 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / dec)
def bell(f, d=3.0, ratios=(1, 2.76, 5.4, 8.93), dec=1.2):
    t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1 / dec) * (1 + i)) / (1 + i) for i, r in enumerate(ratios)) * np.minimum(t / .002, 1)
def whoosh(d=.5, k=30):
    t = tt(d); x = lp(noise(d), k); return x * np.sin(np.pi * t / d) ** 2 * 1.6
def click(): x = np.diff(noise(.012), prepend=0) * np.exp(-tt(.012) * 400); return x
def camera(): x = np.zeros(int(.09 * sr)); x[:len(click())] += click(); y = click(); x[int(.045 * sr):int(.045 * sr) + len(y)] += y * .8; return x
def ping(f=1318.5): return np.concatenate([np.sin(2 * np.pi * f * tt(.09)) * np.exp(-tt(.09) * 25), np.sin(2 * np.pi * f * 1.335 * tt(.25)) * np.exp(-tt(.25) * 14)])
def stamp(): x = thump(85, .4, .07) * 1.2; n = lp(noise(.12), 6) * np.exp(-tt(.12) * 40); x[:len(n)] += n * .7; return x
def paper(d=.3): n = np.diff(noise(d), prepend=0) * (1 + np.sin(2 * np.pi * 32 * tt(d))) * np.sin(np.pi * tt(d) / d); return lp(n, 3) * .6
def breath(d=1.3, inhale=True):
    t = tt(d); s = np.sin(np.pi * t / d) ** 1.5 * (t / d if inhale else 1 - t / d * .5); return lp(noise(d), 40) * s * 2

# ---------- music bed ----------
BAR = 3.5  # 2 bars per 7s scene
tension = [(50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52)]  # Dm Bb Gm A
warm = [(50, 54, 57), (47, 50, 54), (43, 47, 50), (45, 49, 52), (50, 54, 57), (50, 54, 57)]  # D Bm G A D D
# drone 0-49 (thins out in scene 7 for the "silence")
t = tt(49.5); dr = (np.sin(2 * np.pi * 36.71 * t) + .7 * np.sin(2 * np.pi * 55 * t) + .4 * np.sin(2 * np.pi * 73.42 * t)) * (.75 + .25 * np.sin(2 * np.pi * .11 * t))
dr *= np.minimum(t / 2, 1) * np.interp(t, [0, 42, 43.5, 46, 49.5], [1, 1, .35, .2, 0]); add(0, dr, .09)
# string pad 7-42.5, rising
for b in range(int(7 / BAR), int(42 / BAR)):
    s = b * BAR; g = .028 + .03 * (s - 7) / 35
    for j, m in enumerate(tension[b % 4]):
        x = saw(nf(m - 12), BAR + .6, .9, 1.2); add(s, x, g, pan=(j - 1) * .5)
# heartbeat pulse 0-42 (half-time until scene 4)
beat = BAR / 4
for i in range(int(42 / beat)):
    s = i * beat
    if s < 21 and i % 2: continue
    add(s, thump(55, .5, .1), .22 if s < 21 else .28)
# clock ticks 14-42
for i in range(int(14 / (beat / 2)), int(42 / (beat / 2))):
    s = i * beat / 2; add(s, click() * 3, .05 + .04 * (s - 14) / 28, pan=.3 if i % 2 else -.3)
# pizzicato ostinato 21-42
arp = [0, 3, 7, 12, 7, 3, 0, 7]
for i in range(int(21 / (beat / 2)), int(42 / (beat / 2))):
    s = i * beat / 2; ch = tension[int(s // BAR) % 4]; add(s, pluck(nf(ch[0] + 12 + arp[i % 8] - (ch[0] - 50) * 0)), .05, pan=.4 * np.sin(i))
# warm piano 49-70
for b, ch in enumerate(warm):
    s = 49 + b * BAR
    add(s, piano(nf(ch[0] - 24), 4.5), .16)
    pad = sum(np.sin(2 * np.pi * nf(m) * tt(BAR + 1)) for m in ch) * np.minimum(tt(BAR + 1) / 1.2, 1) * np.minimum((BAR + 1 - tt(BAR + 1)) / 1, 1)
    add(s, pad, .012 + (.01 if b < 4 else 0))
    if b < 4:  # broken chords in 8ths
        seq = [ch[0], ch[1], ch[2], ch[0] + 12, ch[2] + 12, ch[0] + 12, ch[2], ch[1]]
        for j, m in enumerate(seq): add(s + j * beat / 2, piano(nf(m), 2.5), .085, pan=.25 * np.sin(j))
    elif b == 4:  # scene 10: slow, sparse
        for j, m in enumerate((ch[0], ch[1], ch[2], ch[0] + 12)): add(s + j * .8, piano(nf(m), 3.5), .08)
    else: add(s, sum(piano(nf(m), 4.5) for m in ch), .06)

# ---------- SFX (per production bible) ----------
SFX = []
def sfx(s, x, g, pan=0): SFX.append((s, x, g, pan))
# generic transition whooshes + soft panel swishes
for k in range(1, 10): sfx(7 * k - .35, whoosh(.6), .10)
for k in range(10):
    for r in (1.5, 3, 4.5): sfx(7 * k + r, whoosh(.25, 12), .045, pan=.3 if r == 3 else -.3)
# 1 hook: low tone + camera clicks
sfx(0.05, thump(45, 2.2, .8), .55); sfx(0.3, camera(), .5)
for r in (1.5, 3, 4.5): sfx(r, camera(), .28)
sfx(6.7, camera(), .5)
# 2 question: hum + notifications + stamp
h = tt(6.5); sfx(7, (np.sin(2 * np.pi * 100 * h) + .5 * np.sin(2 * np.pi * 200 * h) + .3 * np.sin(2 * np.pi * 300 * h)) * np.sin(np.pi * h / 6.5) ** 2, .025)
sfx(8.55, ping(), .12, .4); sfx(8.85, ping(1567.98), .09, .4); sfx(11.55, stamp(), .45)
# 3 history: classical pluck arpeggio -> cold tone, flash + page flip
for j, m in enumerate((62, 65, 69, 74, 77)): sfx(14.1 + j * .14, saw(nf(m), .7, .003, .65) * np.exp(-tt(.7) * 5), .06)
c = tt(2); sfx(17.0, np.sin(2 * np.pi * 1244 * c) * np.minimum(c / .4, 1) * np.exp(-c * 1.5) + .3 * np.sin(2 * np.pi * 1866 * c) * np.exp(-c * 3), .035)
sfx(20.8, whoosh(.25, 8), .25); sfx(20.85, paper(.35), .3)
# 4 ad machine: printing, stamps, red wipe
for i in range(17): sfx(21.0 + i * .08, click() * 2, .12, pan=(i % 2 - .5) * .4)
sfx(22.55, stamp(), .5); sfx(24.0, paper(.25), .25); sfx(27.05, stamp(), .6); sfx(27.7, whoosh(.4, 10), .3)
# 5 algorithms: accelerating notifications, digital pulses, glitch
s, gap = 28.3, .9
while s < 34.6: sfx(s, ping(1318.5 * 2 ** (rng.integers(0, 3) / 12)), .06 + .06 * (s - 28) / 6, pan=float(rng.uniform(-.6, .6))); s += gap; gap = max(.18, gap * .82)
for r in (0, 1.5, 3, 4.5):
    q = tt(.12); sfx(28 + r, np.sign(np.sin(2 * np.pi * 220 * q)) * np.exp(-q * 30), .08)
    sfx(28 + r + .02, np.round(noise(.15) * 2) / 2 * np.exp(-tt(.15) * 20), .06)
sfx(34.0, thump(70, .3, .05), .35); sfx(34.7, np.round(noise(.4) * 3) / 3 * np.sin(np.pi * tt(.4) / .4), .12)
# 6 hidden economy: paper slaps, cash register, zoom punch
sfx(35.0, paper(.2), .35); sfx(36.5, paper(.2), .2)
kc = bell(2093, 1.2, (1, 1.5, 2.0, 3.01), .35); kc[:2000] += np.diff(noise(2000 / sr), prepend=0) * .6; sfx(38.1, kc, .14)
sfx(41.05, paper(.15), .4); sfx(41.05, thump(60, .4, .08), .35); sfx(41.6, whoosh(.4, 6), .3)
# 7 lens: glass rings, silence, sound bridge
sfx(42.1, bell(1480, 4.0, (1, 2.76, 5.4, 8.93), 1.6), .11); sfx(45.1, bell(1975, 3.0, (1, 2.76, 5.4), 1.2), .05)
b = tt(2.2); sfx(47.2, np.sin(2 * np.pi * (1480 + 60 * b) * b) * (b / 2.2) ** 2 * np.sin(np.pi * b / 2.2) ** .3, .045)
# 8 awareness: glass wipe + deep breath, piano enters
w = tt(.5); sfx(49.0, (np.sin(2 * np.pi * np.cumsum(1800 + 1200 * w / .5) / sr) * .3 + lp(noise(.5), 3) * .4) * np.sin(np.pi * w / .5), .07)
sfx(49.6, breath(1.3, True), .07); sfx(51.0, breath(1.6, False), .06)
# 9 liberation: breeze
z = tt(7); bz = lp(noise(7), 60) * (.4 + .6 * np.sin(np.pi * z / 7) ** 2 * (.7 + .3 * np.sin(2 * np.pi * .3 * z))) * 3
sfx(56.0, bz, .05, -.3); sfx(56.4, lp(noise(6.4), 60) * np.sin(np.pi * tt(6.4) / 6.4) * 3, .04, .3)
sfx(62.75, paper(.3), .15)
# 10 close: golden note, then silence
sfx(68.6, bell(1174.66, 1.4 + 0, (1, 2, 3, 4.2), 1.4), .13); sfx(68.6, bell(587.33, 1.4, (1, 2), 1.4), .08)

mus_L, mus_R = L.copy(), R.copy(); L[:] = 0; R[:] = 0
for s, x, g, pan in SFX: add(s, x, g, pan)
sfx_L, sfx_R = L.copy(), R.copy()

# ---------- voiceover: 10 lines from the source, one per scene ----------
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout
src = np.frombuffer(raw, '<i2').astype(float) / 32768
SEG = [(0.00, 3.67), (4.32, 8.05), (8.55, 14.58), (14.76, 20.36), (20.53, 27.41), (28.33, 34.50), (34.96, 40.03), (40.35, 44.10), (44.62, 49.87), (50.26, 55.53)]
vo = np.zeros(N); f = int(.01 * sr)
for k, (a, b) in enumerate(SEG):
    x = src[int(a * sr):int(b * sr)].copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    off = max(.05, min(.4, 6.8 - (b - a))); i = int((7 * k + off) * sr); vo[i:i + len(x)] += x
    print(f'line {k + 1}: {7 * k + off:.2f}-{7 * k + off + b - a:.2f}s')

# duck music under VO
e = lp(np.abs(vo), int(.25 * sr)); duck = 1 - .55 * np.clip(e / .05, 0, 1)
out = np.stack([vo * .9 + mus_L * duck + sfx_L, vo * .9 + mus_R * duck + sfx_R], 1)
fade = np.ones(N); fade[-int(1.2 * sr):] = np.linspace(1, 0, int(1.2 * sr)) ** 2; out *= fade[:, None]
out = np.tanh(out * 1.05) / np.tanh(1.05); out *= .95 / np.abs(out).max()
w = wave.open('mix.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
print('peak ok, wrote mix.wav')
