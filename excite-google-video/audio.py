# Voice (-14 LUFS, 48 kHz stereo) + subtle synthesized UI sound effects from out/sfx.json -> out/mix.wav
# usage: python3 audio.py <duration_seconds>
import json, subprocess, sys, wave
import numpy as np

SR = 48000
DUR = float(sys.argv[1])
rng = np.random.default_rng(62)


def t_(d): return np.arange(int(d * SR)) / SR
def env(d, a=.004, k=8.0):  # fast attack, exponential decay
    t = t_(d); return np.minimum(t / a, 1) * np.exp(-k * t / d)
def band(x, lo, hi):  # FFT band-pass (no scipy here)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f0, f1, d):
    t = t_(d); return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, len(t))) / SR)
def tones(fs, d, k=6):
    t = t_(d); return sum(np.sin(2 * np.pi * f * t) / (n + 1) for n, f in enumerate(fs)) * env(d, .002, k)
def fade(x, d):  # whoosh-like rise and fall
    n = len(x); w = np.sin(np.linspace(0, np.pi, n)) ** 2; return x * w


SYN = {
    'pop':    lambda: sweep(900, 260, .07) * env(.07, .002, 5) + .15 * band(noise(.07), 2000, 8000) * env(.07, .001, 20),
    'tick':   lambda: tones([2200, 4400], .03, 10),
    'key':    lambda: band(noise(.03), 1500, 6000) * env(.03, .001, 9),
    'tap':    lambda: tones([820, 1600], .04, 9),
    'click':  lambda: tones([3800, 1200], .025, 10),
    'switch': lambda: tones([2500, 900], .035, 9),
    'stamp':  lambda: sweep(140, 55, .16) * env(.16, .002, 6) + .4 * band(noise(.16), 300, 3000) * env(.16, .001, 20),
    'thud':   lambda: sweep(110, 50, .22) * env(.22, .003, 6),
    'knock':  lambda: sweep(220, 140, .09) * env(.09, .001, 7) + .3 * band(noise(.09), 500, 2500) * env(.09, .001, 20),
    'whoosh': lambda: fade(band(noise(.38), 300, 2400), .38),
    'swish':  lambda: fade(band(noise(.22), 900, 5000), .22),
    'pull':   lambda: fade(band(noise(.3), 400, 3000), .3) * np.linspace(.3, 1, int(.3 * SR)),
    'flip':   lambda: band(noise(.09), 1500, 7000) * env(.09, .005, 7),
    'paper':  lambda: band(noise(.35), 2000, 7000) * env(.35, .03, 3) * (.6 + .4 * np.sin(2 * np.pi * 23 * t_(.35)) ** 2),
    'pen':    lambda: band(noise(.3), 3000, 8000) * fade(np.ones(int(.3 * SR)), .3) * (.5 + .5 * np.sin(2 * np.pi * 17 * t_(.3)) ** 2),
    'marker': lambda: band(noise(.4), 2500, 6000) * fade(np.ones(int(.4 * SR)), .4),
    'coin':   lambda: tones([2093, 3380, 5210, 6950], .45, 7),
    'ting':   lambda: tones([1760, 3520, 5280], .7, 6),
    'metal':  lambda: tones([610, 1170, 1930, 2870], .35, 7),
    'buzz':   lambda: np.sign(np.sin(2 * np.pi * 150 * t_(.25))) * .5 * fade(np.ones(int(.25 * SR)), .25),
    'roll':   lambda: band(noise(.6), 80, 700) * fade(np.ones(int(.6 * SR)), .6),
    'drawer': lambda: np.concatenate([band(noise(.3), 100, 900) * fade(np.ones(int(.3 * SR)), .3), sweep(120, 60, .12) * env(.12, .002, 6)]),
    'door':   lambda: band(noise(.45), 150, 1200) * fade(np.ones(int(.45 * SR)), .45),
    'cork':   lambda: sweep(500, 160, .06) * env(.06, .001, 4) + .5 * band(noise(.06), 1000, 6000) * env(.06, .001, 15),
    'fan':    lambda: (band(noise(1.6), 100, 900) + .3 * np.sin(2 * np.pi * 120 * t_(1.6))) * fade(np.ones(int(1.6 * SR)), 1.6),
}
# peak level of each effect (linear, before the per-event gain): all well under the voice
LEVEL = {'pop': .10, 'tick': .05, 'key': .05, 'tap': .08, 'click': .08, 'switch': .09, 'stamp': .16, 'thud': .14, 'knock': .14,
         'whoosh': .07, 'swish': .06, 'pull': .06, 'flip': .07, 'paper': .06, 'pen': .05, 'marker': .05, 'coin': .07,
         'ting': .07, 'metal': .08, 'buzz': .05, 'roll': .07, 'drawer': .09, 'door': .08, 'cork': .12, 'fan': .04}

ev = json.load(open('out/sfx.json'))
bus = np.zeros(int(DUR * SR) + SR)
for e in ev:
    k = e['type'] if e['type'] in SYN else 'pop'
    x = SYN[k](); x = x / (np.abs(x).max() + 1e-9) * LEVEL[k] * e.get('g', 1)
    i = int(e['t'] * SR); bus[i:i + len(x)] += x[:len(bus) - i]
bus = bus[:int(DUR * SR)]
missing = sorted({e['type'] for e in ev} - set(SYN))
if missing: print('no synth for', missing, '(used pop)')

# voice: two-pass loudnorm, 48 kHz. Mono -17 LUFS = -14 LUFS once duplicated to stereo
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'assets/voice.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = (f"loudnorm=I=-17:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}")
raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', 'assets/voice.wav', '-af', af, '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64)
voice = np.zeros_like(bus); voice[:min(len(v), len(bus))] = v[:len(bus)]

mix = voice + bus
peak = np.abs(mix).max()
if peak > .89: mix *= .89 / peak  # keep true-peak headroom
st = (np.repeat(mix[:, None], 2, 1) * 32767).astype('<i2')
with wave.open('out/mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print(f'mix: {len(ev)} sfx, {DUR:.2f}s, peak {peak:.2f}, voice LUFS in {j["input_i"]}')
