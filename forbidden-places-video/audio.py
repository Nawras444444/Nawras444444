# Synthesizes every SFX named in cues.json (exported by render.js) and mixes them under the voiceover.
# Levels: voice peak -1 dBFS; UI sounds ~-18 dB, hits ~-13 dB, ambiences ~-26 dB under it; SFX ducked 4 dB while speech plays.
import json, wave, numpy as np
SR = 44100
DUR = 148.4
N = int(SR * DUR)
rng = np.random.default_rng(81)

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, k):  # moving average via cumsum (fast for long buffers)
    if k <= 1: return x
    c = np.cumsum(np.insert(x, 0, 0.0)); y = (c[k:] - c[:-k]) / k
    return np.pad(y, (k // 2, len(x) - len(y) - k // 2), mode='edge')
def hp(x, k): return x - lp(x, k)
def noise(d): return rng.standard_normal(int(d * SR))
def expd(d, r): return np.exp(-t_(d) / r)
def hump(d, p=.5):
    t = t_(d) / d; return np.where(t < p, (t / p) ** 2, ((1 - t) / (1 - p)) ** 1.5)
def chirp(f0, f1, d, curve=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def tone(f, d, r): return np.sin(2 * np.pi * f * t_(d)) * expd(d, r)
def place(buf, at, x):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x
def clicks(times, d, f=2500, r=.004):
    out = np.zeros(int(d * SR))
    for tt in times:
        c = tone(f * (0.9 + 0.2 * rng.random()), .02, r) + .5 * noise(.02) * expd(.02, r * .7)
        place(out, tt, c)
    return out

def POP(**k): return chirp(950, 380, .13, .5) * expd(.13, .035)
def POP_SOFT(**k): return chirp(650, 300, .11, .5) * expd(.11, .03)
def ARROW_ZIP(slow=0, **k):
    d = 1.6 if slow else .3
    return (hp(noise(d), 6) * .6 + .4 * chirp(500, 2600, d)) * hump(d, .7)
def LINE_DRAW(**k):
    d = .6; return lp(hp(noise(d), 4), 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t_(d))) * hump(d, .3)
def TICK_ROLL(dur=1.0, **k):
    ts, t, gap = [], 0, .09
    while t < dur: ts.append(t); t += gap; gap = max(.028, gap * .93)
    return clicks(ts, dur + .05)
def DING(**k): return tone(1760, .5, .14) + .45 * tone(4858, .5, .06) + .3 * tone(2640, .5, .1)
def TYPE_CLICK(**k): return clicks(np.cumsum(.05 + .06 * rng.random(6)) - .05, .65, 1800, .006) + .3 * clicks([0], .65, 120, .02)
def MAP_PING(pitch=1, **k): f = 1320 * pitch; return tone(f, .35, .08) + .3 * tone(2 * f, .35, .04)
def FLIP_WHOOSH(**k): d = .35; return lp(noise(d), 5) * hump(d, .6) + .5 * clicks([.32], d, 900, .005)
def FLIP_CLACK(**k): return clicks(np.linspace(0, .55, 9), .65, 1100, .007)
def CARD_SLIDE(**k): d = .3; return lp(noise(d), 9) * hump(d, .25)
def STAMP_THUD(**k):
    d = .45; x = chirp(110, 45, d, .4) * expd(d, .09) + .6 * lp(noise(d), 25) * expd(d, .03)
    out = x.copy(); place(out, .06, x * .25); return out
def CROSS_BUZZ(**k):
    d = .3; t = t_(d); return np.sign(np.sin(2 * np.pi * 110 * t)) * .5 * (np.sin(2 * np.pi * 116 * t) > 0) * hump(d, .1) + .3 * np.sin(2 * np.pi * 55 * t) * hump(d, .1)
def BASS_HIT(soft=0, **k): d = 1.2; return (chirp(70, 28, d, .5) * expd(d, .35) + .4 * lp(noise(d), 40) * expd(d, .08)) * (.6 if soft else 1)
def RISER(**k): d = 1.0; return (lp(noise(d), 3) * .5 + .5 * chirp(200, 1300, d, 2)) * (t_(d) / d) ** 2
def SHIMMER(**k):
    d = .7; out = np.zeros(int(d * SR))
    for i in range(12): place(out, rng.random() * .4, tone(2000 + rng.random() * 3500, .3, .07) * .5)
    return out
def GAUGE_FILL(**k): d = .8; return chirp(280, 900, d) * hump(d, .85) * (0.8 + 0.2 * np.sin(2 * np.pi * 30 * t_(d)))
BAR_GROW = GAUGE_FILL
def RADAR_PING(**k):
    out = tone(1050, .6, .1); x = out.copy(); place(out, .18, x * .35); place(out, .36, x * .12); return out
def RADAR_BEEP(**k): d = .14; return np.sign(np.sin(2 * np.pi * 1500 * t_(d))) * .5 * hump(d, .05)
def GLITCH_HIT(**k):
    d = .4; x = noise(d) * (np.floor(t_(d) * 40) % 2) + np.round(np.sin(2 * np.pi * 220 * t_(d)) * 3) / 3
    return x * expd(d, .15)
def STATIC_BURST(**k): d = .55; return noise(d) * hump(d, .1)
def ALARM_BEEP(**k):
    d = .16; b = np.sign(np.sin(2 * np.pi * 880 * t_(d))) * .5 * hump(d, .05)
    out = np.zeros(int(.5 * SR)); place(out, 0, b); place(out, .26, b); return out
def WHOOSH_DEEP(**k): d = .9; return lp(noise(d), 30) * hump(d, .7) + .5 * chirp(160, 40, d) * hump(d, .7)
def BREATH_WIND(**k): d = 1.1; return lp(noise(d), 14) * hump(d, .45)
def ICE_SHATTER(**k):
    d = .9; out = lp(hp(noise(d), 3), 2) * expd(d, .08) * .6
    for i in range(30): place(out, rng.random() * .6, tone(3000 + rng.random() * 5000, .12, .02) * .5)
    return out
def FIRE_WHOOSH(**k):
    d = .9; out = lp(noise(d), 12) * hump(d, .5)
    for i in range(25): place(out, rng.random() * .8, noise(.01) * .8)
    return out
def LIQUID_SWOOSH(**k): d = .9; return lp(noise(d), 20) * hump(d, .5) + .4 * np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 7 * t_(d))) * t_(d)) * hump(d, .5)
def WATER_WHOOSH(**k):
    d = .8; out = lp(noise(d), 10) * hump(d, .6)
    for i in range(14): place(out, rng.random() * .5, chirp(300 + rng.random() * 400, 900 + rng.random() * 600, .05) * expd(.05, .02) * .6)
    return out
def KEY_LOCK(**k):
    out = clicks([0, .12], .75, 1600, .008); place(out, .3, .9 * chirp(140, 60, .4) * expd(.4, .06)); return out
def METAL_DOOR(**k):
    d = 1.6; return chirp(60, 35, d) * expd(d, .5) + sum(.25 * tone(f, d, .5) for f in (183, 421, 689, 1013))
def LOW_DRONE(dur=5, **k):
    t = t_(dur); return (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 82.7 * t) + .5 * lp(noise(dur), 200) * 8) * (.7 + .3 * np.sin(2 * np.pi * .2 * t)) * np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.0)
def METAL_CREAK(**k):
    d = 1.5; f = 360 + 90 * np.sin(2 * np.pi * 1.3 * t_(d)) + 40 * lp(noise(d), 400) * 10
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(2 * np.pi * 31 * t_(d)) > -.2) * hump(d, .3)
def LAVA_RUMBLE(dur=3, **k):
    t = t_(dur); out = lp(noise(dur), 150) * 6 * np.minimum(1, t / .8) * np.minimum(1, (dur - t) / .8)
    for i in range(int(dur * 8)): place(out, rng.random() * dur, noise(.008) * .4)
    return out
def ICE_CRACKLE(**k): return clicks(np.sort(rng.random(16)) * .9, 1.0, 4000, .003)
def FROST_SHIMMER(**k): return SHIMMER() * .7
def BUBBLE_RISE(**k):
    out = np.zeros(int(1.0 * SR))
    for i in range(9): place(out, rng.random() * .85, chirp(400 + rng.random() * 300, 1200, .06) * expd(.06, .02))
    return out
def LIQUID_FLOW(dur=2, **k):
    t = t_(dur); out = lp(noise(dur), 6) * (.5 + .5 * np.sin(2 * np.pi * 1.7 * t)) * np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .5)
    for i in range(int(dur * 6)): place(out, rng.random() * dur, chirp(500, 1100, .04) * expd(.04, .015) * .5)
    return out
def HISS_SOFT(dur=1, **k): t = t_(dur); return hp(noise(dur), 3) * (.5 + .5 * np.sin(2 * np.pi * .4 * t)) * np.minimum(1, t / .6) * np.minimum(1, (dur - t) / .4)
def HEARTBEAT(dur=4, **k):
    out = np.zeros(int(dur * SR)); beat = chirp(65, 40, .18) * expd(.18, .05)
    for s in np.arange(0, dur - .3, 1.05): place(out, s, beat); place(out, s + .28, beat * .7)
    return out
def COIN_POP(**k):
    out = np.zeros(int(.45 * SR))
    for i, s in enumerate((0, .07, .15)): place(out, s, tone(2800 + 600 * i, .25, .05) + .5 * tone(4100 + 500 * i, .25, .03))
    return out
def GROW_SPARKLE(**k):
    out = np.zeros(int(.9 * SR))
    for i, f in enumerate((660, 880, 1100, 1320, 1760)): place(out, i * .1, tone(f, .3, .08))
    s = SHIMMER(); n = min(len(out), len(s)); out[:n] += .5 * s[:n]
    return out
def SHRINK_WHOOSH(**k): d = .5; return (lp(noise(d), 10) * hump(d, .9))
def UI_CLICK(**k): return clicks([0], .1, 3000, .003)

UI = 0.13; HIT = 0.22; AMB = 0.05
LEVEL = {**{n: UI for n in 'POP POP_SOFT ARROW_ZIP LINE_DRAW TICK_ROLL DING TYPE_CLICK MAP_PING FLIP_WHOOSH FLIP_CLACK CARD_SLIDE CROSS_BUZZ SHIMMER GAUGE_FILL BAR_GROW RADAR_PING RADAR_BEEP ALARM_BEEP UI_CLICK COIN_POP GROW_SPARKLE SHRINK_WHOOSH FROST_SHIMMER ICE_CRACKLE BUBBLE_RISE'.split()},
         **{n: HIT for n in 'STAMP_THUD BASS_HIT RISER GLITCH_HIT STATIC_BURST WHOOSH_DEEP BREATH_WIND ICE_SHATTER FIRE_WHOOSH LIQUID_SWOOSH WATER_WHOOSH KEY_LOCK METAL_DOOR METAL_CREAK'.split()},
         **{n: AMB for n in 'LOW_DRONE LAVA_RUMBLE LIQUID_FLOW HISS_SOFT'.split()}, 'HEARTBEAT': .075}

def load_voice(path):
    with wave.open(path) as w:
        sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        x = np.frombuffer(w.readframes(n), np.int16).astype(float).reshape(-1, ch).mean(1) / 32768
    return np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)

cues = json.load(open('cues.json'))
L = np.zeros(N); R = np.zeros(N)
for c in cues:
    name = c['name']; f = globals()[name]
    x = f(**{k: v for k, v in c.items() if k not in ('t', 'name', 'until')})
    x = x / (np.abs(x).max() + 1e-9) * LEVEL[name]
    pan = 0.5 + (rng.random() - .5) * .5
    place(L, c['t'], x * np.sqrt(1 - pan)); place(R, c['t'], x * np.sqrt(pan))

v = load_voice('assets/voiceover.wav'); v = v / np.abs(v).max() * 0.89
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
env = lp(np.abs(voice), int(.05 * SR))
duck = lp(np.where(env > .02, 10 ** (-4 / 20), 1.0), int(.08 * SR))
t = np.arange(N) / SR
silence = lp(np.where((t > 129.94) & (t < 130.54), 0.0, 1.0), int(.03 * SR))  # 0.6 s of total SFX silence on "ولم يعد"
L = L * duck * silence + voice; R = R * duck * silence + voice
peak = max(np.abs(L).max(), np.abs(R).max())
if peak > .97: L, R = L / peak * .97, R / peak * .97
out = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('cues', len(cues), 'peak', round(peak, 3))
