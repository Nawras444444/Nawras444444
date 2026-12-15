# Procedural SFX bed (no music) synced to timeline.py -> sfx.wav (48 kHz stereo).
# Soft UI/ASMR/material sounds only; levels sit ~-18..-26 dBFS under the voiceover.
import wave
import numpy as np
from timeline import S, TRD, DUR, END

SR = 48000
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(3)
db = lambda d: 10 ** (d / 20)


def add(t, x, g=-20, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    x = x[:N - i] / (np.max(np.abs(x)) + 1e-9) * db(g)
    L[i:i + len(x)] += x * (1 - max(0, pan))
    R[i:i + len(x)] += x * (1 + min(0, pan))


def T(d):
    return np.arange(int(d * SR)) / SR


def lp(x, a):  # one-pole low-pass, a may be an array (time-varying)
    y = np.zeros_like(x)
    a = np.broadcast_to(a, x.shape)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(d=.45, lo=.01, hi=.18, peak=.6):
    t = T(d)
    u = t / d
    env = np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.5)
    cut = lo + (hi - lo) * np.sin(np.pi * u) ** 2
    return lp(rng.standard_normal(len(t)), cut) * env


def click(f=2600, d=.018):
    t = T(d)
    return (np.sin(2 * np.pi * f * t) * .6 + rng.standard_normal(len(t)) * .4) * np.exp(-t * 320)


def pop(f0=620, f1=260, d=.09):
    t = T(d)
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 60)) / SR
    return np.sin(ph) * np.exp(-t * 45) * np.minimum(t / .002, 1)


def thud(f0=110, f1=42, d=.35):
    t = T(d)
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 25)) / SR
    return np.sin(ph) * np.exp(-t * 11) + lp(rng.standard_normal(len(t)), .05) * np.exp(-t * 40) * .5


def bell(f=1320, d=1.4, parts=(1, 2.76, 5.4), decay=4.0):
    t = T(d)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * decay * k ** .5) / k for k in parts) * np.minimum(t / .003, 1)


def chime(root=523.25, d=1.8):  # warm major triad, soft attack
    t = T(d)
    x = sum(np.sin(2 * np.pi * root * r * t) for r in (1, 1.26, 1.5, 2))
    return x * np.minimum(t / .02, 1) * np.exp(-t * 2.4)


def rustle(d=.5):
    t = T(d)
    n = rng.standard_normal(len(t)) - lp(rng.standard_normal(len(t)), .2)
    am = np.abs(lp(rng.standard_normal(len(t)), .002)) * 6
    return n * am * np.sin(np.pi * t / d)


def hum(d=1.8, f=110):
    t = T(d)
    x = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3))
    return x * (0.6 + .4 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * t / d) ** 2


def buzz(d=.5, f=180):
    t = T(d)
    saw = 2 * ((f * t) % 1) - 1
    return lp(saw, .08) * np.sin(np.pi * t / d) ** .5 * np.exp(-t * 3)


def heartbeat():
    x = np.zeros(int(.7 * SR))
    for o, g in ((0, 1), (.22, .7)):
        b = thud(70, 40, .3) * g
        x[int(o * SR):int(o * SR) + len(b)] += b
    return x


# --- transitions ---------------------------------------------------------
TRS = {
    'slide': lambda t: add(t, whoosh(.42, .01, .14), -24, .3),
    'dissolve': lambda t: add(t, whoosh(.4, .005, .05), -30),
    'pill': lambda t: (add(t, whoosh(.38, .01, .2), -25), add(t + .05, pop(500, 300), -26)),
    'split': lambda t: (add(t, whoosh(.3, .02, .25), -25, -.3), add(t + .26, click(1800), -27)),
    'match': lambda t: add(t, whoosh(.5, .005, .22, .5), -22),
    'diag': lambda t: add(t, whoosh(.45, .02, .3, .45), -23, .4),
    'shutter': lambda t: [add(t + i * .045, click(900 + 120 * i, .03), -26, (-1) ** i * .4) for i in range(6)],
    'invert': lambda t: add(t - .3, whoosh(.85, .004, .2, .85), -21),
    'capsule': lambda t: (add(t, pop(380, 180, .14), -24), add(t, whoosh(.4, .01, .12), -27)),
    'glass': lambda t: (add(t, whoosh(.4, .02, .2), -26), add(t + .05, bell(2400, .9), -30)),
    'tilt': lambda t: add(t, whoosh(.5, .008, .16, .5), -23),
    'mask18': lambda t: add(t, whoosh(.28, .03, .35, .4), -26, .3),
}
for s in S:
    if s['tr'] in TRS:
        TRS[s['tr']](s['t'])
    tx = (s.get('text') or {}).get('tx')
    if tx and (s['text'].get('h1')):
        add(tx, pop(300, 140, .12), -27)  # soft slam under each H1

# --- scene-specific (bible 89–95) ---------------------------------------
for i in range(4):
    add(.05 + i * .5, click(3200, .012), -27, .2)                  # clock tick
add(10.95, pop(700, 420), -23)                                      # capsule clicks
add(11.7, pop(820, 520), -23)
for k in range(14):
    add(13.0 + k * .085 + rng.uniform(0, .03), click(rng.uniform(1500, 2600), .02), -30, rng.uniform(-.5, .5))  # keys
for i in range(5):
    add(14.35 + i * .12, pop(560 + 60 * i, 300), -27, (i - 2) * .2)  # lineup pops
add(15.5, thud(), -19)                                              # coral stamp -90%
add(18.95, bell(1760, .7), -29)                                     # instant reply ding
add(20.8, rustle(.6), -26)                                          # paper
add(22.45, bell(1500, 1.4), -26)                                    # glass ring
for k in range(3):
    add(26.65 + k * .16, click(1900, .02), -25)                     # audit checks
add(29.35, bell(1980, 1.0), -26)                                    # zero errors
add(33.5, hum(1.8, 98), -31)                                        # scheduling hum
add(36.85, whoosh(1.2, .004, .03, .4), -27)                         # empty corridor air
add(37.7, whoosh(.5, .002, .02), -29)                               # sign whisper
add(38.9, chime(392), -24)                                          # turning-point chime
for i in range(5):
    add(40.75 + i * .12, pop(700 + 80 * i, 420), -25, (i - 2) * .2)  # 5 lime pops
add(42.65, bell(2600, .5), -29)
add(45.25, bell(2300, .5), -29)                                     # glass clicks
add(48.3, chime(440, 1.4), -28)
add(49.8, heartbeat(), -21)
add(50.55, heartbeat(), -24)                                        # digital pulse
add(52.45, buzz(.6), -27)                                           # shield
add(57.7, click(1200, .03), -27)                                    # tool touch
add(60.5, chime(587.33, 1.4), -29)
add(74.75, click(2200, .015), -24)
add(74.82, click(1700, .02), -24)                                   # save click
add(75.85, chime(523.25, 2.2), -25)
add(END + 1.0, bell(1046, 2.5, decay=1.6), -27)                     # end card, then silence

x = np.stack([L, R], 1)
x = np.clip(x, -1, 1)
with wave.open('sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes())
print('sfx.wav', DUR, 's, peak dBFS %.1f' % (20 * np.log10(np.abs(x).max())))
