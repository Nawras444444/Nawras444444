"""No-music mix: processed VO + synthesized SFX (sfx.json) + per-shot ambience, loudnorm to -14 LUFS / -1 dBTP.
Run after `node render.js sfx`. Output: 06_exports/mix.wav"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR, F = 48000, 1 / 30
rng = np.random.default_rng(15)
TL = json.load(open('timeline.json'))
N = int(round(TL['end'] * 30)) * SR // 30
ST = [s['s'] for s in TL['shots']]

def bp(x, lo=None, hi=None, o=2):
    if lo and hi: sos = butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: sos = butter(o, lo, 'high', fs=SR, output='sos')
    else: sos = butter(o, hi, 'low', fs=SR, output='sos')
    return sosfilt(sos, x)

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def dec(d, tau): return np.exp(-t_(d) / tau)
def env(d, a, r):  # attack/release linear-ish envelope
    t = t_(d); return np.clip(t / max(a, 1e-4), 0, 1) * np.clip((d - t) / max(r, 1e-4), 0, 1)
def sweep(f0, f1, d): return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, int(d * SR))) / SR)
def room(x, rt=.35, mix=.18):
    ir = noise(rt) * dec(rt, rt / 6); ir = bp(ir, 200, 6000); ir /= np.abs(ir).sum() ** .5 * 6
    y = fftconvolve(x, ir)[:len(x) + int(rt * SR)]; out = np.zeros(len(y)); out[:len(x)] = x
    return out + mix * y / (np.abs(y).max() + 1e-9) * np.abs(x).max()
def cat(*parts, gaps):
    out = np.zeros(int((sum(gaps) + .6) * SR)); pos = 0
    for p, g in zip(parts, gaps): out[int(pos * SR):int(pos * SR) + len(p)] += p; pos += g
    return out

def M(*xs):  # sum signals of different lengths
    n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def tickc(f=3500, d=.012, tau=.002): return bp(noise(d), f * .6, min(f * 1.6, 20000)) * dec(d, tau)
def thud(f=90, d=.25, tau=.05): return np.sin(2 * np.pi * f * t_(d) * (1 - .3 * t_(d) / d)) * dec(d, tau)
def metal(fs=(2100, 3370, 5230), d=.08, tau=.015): return sum(np.sin(2 * np.pi * f * t_(d)) for f in fs) * dec(d, tau) / len(fs)
def rustle(d, lo=1200, hi=7000):
    x = bp(noise(d), lo, hi); a = bp(np.abs(noise(d)) ** 3, None, 30); return x * a / (a.max() + 1e-9) * env(d, .03, .12)
def keyp(): return M(.7 * bp(noise(.03), 800, 3000) * dec(.03, .004), .4 * thud(220, .04, .008))
def whoosh(d=.35, f0=500, f1=2600):
    x = noise(d); n = len(x); seg = 8; out = np.zeros(n)
    for i in range(seg):  # stepped sweep
        a, b = i * n // seg, (i + 1) * n // seg; fc = f0 * (f1 / f0) ** (i / seg)
        out[a:b] = bp(x, fc * .6, fc * 1.6)[a:b]
    return out * np.hanning(n)

def engine(c):
    d = 5.0; t = t_(d); f = 46 * (1 - .12 * t / d)  # receding prop: doppler drop
    x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 7)) * (1 + .5 * np.sin(2 * np.pi * np.cumsum(f * 4) / SR))
    x = x + .6 * bp(noise(d), 60, 600)
    lp = bp(x, None, 900) * (1 - t / d) + bp(x, None, 250) * (t / d)
    return lp * env(d, .05, 3.5)
def flap(c): return cat(*[M(tickc(rng.uniform(2500, 4500)), .3 * tickc(900, .02, .004)) for _ in range(5)], gaps=list(rng.uniform(.025, .04, 5)))
def click(c): return tickc(2200, .02, .003) + .3 * thud(400, .02, .004)
def tick(c): return .7 * tickc(3800, .012, .0015)
def keys(c): return cat(*[keyp() for _ in range(c.get('n', 6))], gaps=[c.get('dt', .08) * rng.uniform(.8, 1.2) for _ in range(c.get('n', 6))])
def typewriter(c): return cat(*[M(keyp(), .5 * metal((1800, 2900, 4100), .05, .008), .5 * thud(140, .06, .012)) for _ in range(c.get('n', 8))], gaps=[c.get('dt', .11) * rng.uniform(.8, 1.25) for _ in range(c.get('n', 8))])
def delete(c): return cat(*[.8 * keyp() for _ in range(c.get('n', 6))], gaps=[c.get('dt', .07)] * c.get('n', 6))
def leather(c): return room(M(thud(120, .2, .03), .6 * bp(noise(.12), 300, 2500) * dec(.12, .015)), .25, .1)
def scan(c): d = .9; return .5 * sweep(1300, 1900, d) * env(d, .1, .3) + .15 * bp(noise(d), 2000, 5000) * env(d, .1, .3)
def select(c): return .6 * sweep(900, 1350, .09) * dec(.09, .03)
def pulse(c, f=80, d=.5): return np.sin(2 * np.pi * f * t_(d)) * np.sin(np.pi * t_(d) / d) ** 2
def pulse_low(c): return pulse(c, 55, .8)
def beep_empty(c): return cat(*[.5 * np.sin(2 * np.pi * f * t_(.09)) * env(.09, .005, .03) for f in (660, 440)], gaps=[.12, .12])
def paper(c): return rustle(.5)
def notes(c): return rustle(.4, 2000, 9000)
def envelope(c): return rustle(.45, 800, 5000)
def pages(c): return cat(*[rustle(.18, 1500, 8000) for _ in range(3)], gaps=[.15] * 3)
def whoosh_s(c): return whoosh(.3)
def slide(c): return .8 * whoosh(.25, 300, 1400)
def send(c): return M(whoosh(.3, 700, 3500), np.pad(.4 * sweep(700, 1100, .08) * dec(.08, .03), (int(.25 * SR), 0)))
def pop(c): return .6 * sweep(550, 950, .07) * dec(.07, .02)
def lock(c): return metal() + .4 * thud(160, .08, .015)
def latch(c): return cat(M(metal((1900, 3100, 4700)), .3 * thud(180, .06, .01)), M(metal((2000, 3300, 5000)), .3 * thud(170, .06, .01)), gaps=[.24, .2])
def pin(c): return M(tickc(4500, .01, .0015), .6 * thud(180, .06, .01))
def ring(c):
    d = 1.1; x = (np.sin(2 * np.pi * 400 * t_(d)) + np.sin(2 * np.pi * 450 * t_(d))) * env(d, .02, .05)
    return bp(np.tanh(2 * x), 300, 3000) * .5
def dial(c):
    n = 9; return M(cat(*[tickc(1800, .015, .002) for _ in range(n)], gaps=[.065] * n), .1 * bp(noise(.6), 300, 1200) * env(.6, .05, .1))
def click_no(c): return M(.7 * tickc(1200, .02, .004), .08 * np.sign(np.sin(2 * np.pi * 180 * t_(.08))) * dec(.08, .02))
def clock(c):
    d = c.get('dur', 8); n = int(d); return cat(*[(.35 if i % 2 else .45) * tickc(2600 if i % 2 else 3200, .015, .002) for i in range(n)], gaps=[1.0] * n)
def creak(c):
    d = 1.3; t = t_(d); f = 90 + 140 * np.sin(np.pi * t / d) ** 2 + 20 * np.sin(2 * np.pi * 3 * t)
    pulses = (np.diff(np.floor(np.cumsum(f) / SR), prepend=0) > 0).astype(float)
    x = sum(bp(pulses, fc * .8, fc * 1.2) for fc in (600, 1150, 2300))
    return x * env(d, .1, .3)
def pause_click(c): return .8 * tickc(1500, .02, .004)
def string(c): d = .35; return M(.5 * sweep(180, 360, d) * dec(d, .08), .2 * bp(noise(.05), 2000, 6000) * dec(.05, .01))
def scratch(d, lo=2500, hi=7000): x = bp(noise(d), lo, hi) * (1 + .8 * np.sign(np.sin(2 * np.pi * 14 * t_(d)))); return x * env(d, .02, .08)
def strike(c): return scratch(.3)
def draw(c): return .6 * scratch(.6, 1500, 5000)
def marker(c): return .7 * scratch(.4, 2000, 4500) + .1 * np.sin(2 * np.pi * 3100 * t_(.4)) * env(.4, .05, .1)
def pen(c): return .6 * scratch(.5, 3000, 8000)
def murmur(c):
    d = c.get('dur', 6); x = np.zeros(int(d * SR))
    for _ in range(14):  # many distant voices: formant-ish band noise with syllable-rate AM
        fc = rng.uniform(250, 1100); am = bp(np.abs(noise(d)), None, rng.uniform(3, 6)); am = np.clip(am / am.std() - .3, 0, None)
        x += bp(noise(d), fc * .7, fc * 1.4) * am
    return room(bp(x, None, 1600), .8, .4)[:int(d * SR)] * env(d, 1, 1.2)
def wind(c):
    d = c.get('dur', 6); g = bp(np.abs(noise(d)), None, .4); g = .4 + g / g.max()
    return (bp(noise(d), 250, 1400) * g + .5 * bp(noise(d), None, 200)) * env(d, 1.2, 1.5)
def alert(c): return cat(*[.5 * np.sin(2 * np.pi * f * t_(.12)) * env(.12, .005, .06) for f in (740, 990)], gaps=[.13, .13])
def scroll(c):
    d = c.get('dur', 1.2); ts = np.cumsum(.04 + .12 * (np.linspace(0, 1, 40) ** 2)); ts = ts[ts < d]
    return cat(*[.6 * tickc(3000, .01, .0015) for _ in ts], gaps=list(np.diff(np.r_[0, ts])[1:]) + [.1])
def error(c): return cat(*[.45 * bp(np.sign(np.sin(2 * np.pi * f * t_(.14))), None, 1800) * env(.14, .01, .06) for f in (520, 390)], gaps=[.15, .15])
def press(c): return room(cat(*[M(thud(70, .25, .06), .5 * metal((900, 1500, 2600), .12, .03), .3 * rustle(.15)) for _ in range(3)], gaps=[.26] * 3), .4, .2)
def gavel(c): return bp(room(M(thud(180, .3, .04), .5 * thud(450, .2, .02), .5 * bp(noise(.02), 500, 4000) * dec(.02, .004)), .9, .35), None, 1800)
def horn(c):
    d = 3.2; x = sum(np.sin(2 * np.pi * 108 * k * t_(d)) / k ** 1.3 for k in range(1, 8))
    return bp(room(x * env(d, .6, 1.2), 2.0, .6), None, 700)
def stamp(c, k): x = M(thud(85 if k > 1 else 110, .35, .06 * k), .6 * bp(noise(.05), 300, 3000) * dec(.05, .008)); return room(x, .3 + .2 * k, .12 * k) * k ** .4
def stamp_s(c): return .7 * stamp(c, 1)
def stamp_m(c): return stamp(c, 1.4)
def stamp_hard(c): return 1.3 * stamp(c, 2.2)

LVL = {'wind': -18, 'murmur': -16, 'clock': -20, 'engine': -12}  # dB re VO speech RMS; default -12

# shot -> ambience bed (rule 248/257); None = UI shots with no place sound
AMB = ['air'] * 4 + ['office'] * 3 + [None] + ['office'] * 3 + ['corr'] + ['room'] * 4 + [None] + ['arch'] * 3 + [None, 'hall', 'wind', 'wind'] + \
      ['office'] * 4 + ['arch'] * 4 + ['room'] * 5 + ['arch', 'wind', None]
assert len(AMB) == 40
def bed(kind, d):
    n = int(d * SR); w = rng.standard_normal((2, n))
    pink = np.stack([bp(ch, None, 500) for ch in w])
    if kind == 'air': x = pink + .5 * np.stack([murmur({'dur': d})[:n]] * 2)
    elif kind == 'office': x = np.stack([bp(ch, None, 350) for ch in w])
    elif kind == 'corr': x = .8 * np.stack([bp(ch, None, 250) for ch in w])
    elif kind == 'room': x = .6 * np.stack([bp(ch, None, 220) for ch in w])
    elif kind == 'arch': x = pink * .7 + .25 * np.stack([rustle(d, 1500, 6000)[:n] * (rng.random() < .5) for _ in (0, 1)])
    elif kind == 'hall': x = np.stack([bp(ch, None, 300) for ch in w]) + .3 * np.stack([room(bp(ch, 100, 400), 1.5, .5)[:n] for ch in w])
    else: x = np.stack([wind({'dur': d + 3})[SR:SR + n] for _ in (0, 1)])
    return x

def rms_db(x): return 10 * np.log10(np.mean(x ** 2) + 1e-12)

if __name__ == '__main__':
    pre = 'highpass=f=80,afftdn=nf=-40,equalizer=f=150:t=q:w=1:g=2,equalizer=f=4000:t=q:w=1.2:g=2,deesser=i=.25,acompressor=threshold=-20dB:ratio=3:attack=10:release=150:makeup=2'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '05_voice/vo.wav', '-af', pre, '-ar', str(SR), '-ac', '1', '06_exports/vo_proc.wav'], check=True)
    vo, _ = sf.read('06_exports/vo_proc.wav'); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
    fr = vo[:len(vo) // 2400 * 2400].reshape(-1, 2400); fdb = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    ref = 10 * np.log10((fr[fdb > -40] ** 2).mean())  # speech-only RMS
    print('VO speech RMS dBFS', round(ref, 1))

    fx = np.zeros((2, N + 10 * SR))
    quiet = [(ST[16] - 8 * F, ST[16]), (128.28 - 6 * F, 128.4)]  # rule 249: ambience-only gaps
    for cue in json.load(open('sfx.json')):
        if any(a <= cue['t'] < b for a, b in quiet): continue
        x = globals()[cue['type']](cue); x = x / np.sqrt(np.sum(x ** 2) / max(len(x), .2 * SR) + 1e-12)
        x *= 10 ** ((ref + LVL.get(cue['type'], -12)) / 20) * cue.get('g', 1)
        pan = rng.uniform(-.2, .2); i = int(cue['t'] * SR)
        fx[0, i:i + len(x)] += x * (1 - pan); fx[1, i:i + len(x)] += x * (1 + pan)
    fx = fx[:, :N]
    for a, b in quiet: fx[:, int(a * SR):int(b * SR)] = 0

    amb = np.zeros((2, N)); xf = int(.25 * SR)
    for k, kind in enumerate(AMB):
        if not kind: continue
        a, b = int(ST[k] * SR), int((ST[k + 1] if k < 39 else TL['vo']) * SR)
        cut = k in (16, 22)  # hard cuts S16->S17, S22->S23 keep hard sound change
        a0 = a if cut or k == 0 else max(0, a - xf); x = bed(kind, (b + xf - a0) / SR)[:, :min(b + xf, N) - a0]
        x *= 10 ** ((ref - 18 - rms_db(x)) / 20)
        e = np.ones(x.shape[1]); f = 2400 if cut or k == 0 else xf
        e[:f] = np.linspace(0, 1, f); e[-xf:] = np.linspace(1, 0, xf)
        amb[:, a0:a0 + x.shape[1]] += x * e
    amb[:, int(TL['vo'] * SR):] = 0  # rule 272: last 0.5 s silent

    mix = vo[None] + fx + amb
    print('stems dB (fx, amb) vs VO:', round(rms_db(fx) - rms_db(vo), 1), round(rms_db(amb) - rms_db(vo), 1))
    sf.write('06_exports/mix_raw.wav', mix.T.astype(np.float32), SR, subtype='FLOAT')
    m = subprocess.run(['ffmpeg', '-hide_banner', '-i', '06_exports/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
    ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '06_exports/mix_raw.wav', '-af', ln + f',aresample={SR}', '-c:a', 'pcm_s24le', '06_exports/mix.wav'], check=True)
    print(subprocess.run(['ffmpeg', '-hide_banner', '-i', '06_exports/mix.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1])
