# Voice at -14 LUFS + UI/ASMR effects only (no music), ducked under the voice.
# python3 src/audio.py voice.wav build/events.json build/mix.wav
import json, subprocess, sys, wave
import numpy as np

voice_in, events_in, out = sys.argv[1:4]
SR = 48000
ev = json.load(open(events_in))
OFF, END = ev['off'], ev['end']
N = int(END * SR)
rng = np.random.default_rng(18)

# --- voice: two-pass loudnorm to -14 LUFS, 48 kHz mono ---
af = 'loudnorm=I=-14:TP=-1.5:LRA=11'
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', voice_in, '-af', af + ':print_format=json', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
m = json.loads(log[log.rindex('{'):log.rindex('}') + 1])
af2 = (f"{af}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
       f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', voice_in, '-af', af2, '-ar', str(SR), '-ac', '1',
                      '-f', 's16le', '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, '<i2').astype(np.float64) / 32768
voice = np.zeros(N)
i0 = int(OFF * SR); voice[i0:i0 + len(vo)] = vo[:N - i0]

# --- effect synthesis ---
def T(d): return np.arange(int(d * SR)) / SR
def db(x): return 10 ** (x / 20)
def norm(x, peak_db): return x / (np.abs(x).max() + 1e-9) * db(peak_db)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def sweep(f0, f1, d, k=1.0):
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** k; return np.sin(2 * np.pi * np.cumsum(f) / SR)

def pop(f0=520):  # soft UI pop
    t = T(.09); return norm(sweep(f0, f0 * .55, .09) * np.minimum(t / .002, 1) * np.exp(-t * 45), -27)
def whoosh(d, peak):  # airy band-limited noise swell
    t = T(d); x = band(rng.standard_normal(len(t)), 250, 3200) * np.sin(np.pi * t / d) ** 2; return norm(x, peak)
def click(f=3800, peak=-22):
    t = T(.03); x = band(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 400) + .4 * np.sin(2 * np.pi * f * t) * np.exp(-t * 250)
    return norm(x, peak)
def camera():
    x = np.zeros(int(.2 * SR)); a = click(3200, 0); b = click(2400, 0)
    x[:len(a)] += a; x[int(.065 * SR):int(.065 * SR) + len(b)] += .8 * b; return norm(x, -20)
def bell(parts, d, peak):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / r) for f, a, r in parts); return norm(x * np.minimum(t / .003, 1), peak)
def glass(): return bell([(1850, 1, .9), (2960, .6, .6), (4420, .4, .4), (6100, .25, .25)], 1.6, -24)
def chime(): return bell([(880, 1, 1.2), (1760, .45, .8), (2428, .3, .6), (3520, .15, .4)], 2.6, -21)
def hum():
    t = T(.9); x = (np.sin(2 * np.pi * 110 * t) + .4 * np.sin(2 * np.pi * 220 * t)) * np.sin(np.pi * t / .9) ** 2; return norm(x, -34)
def drop():
    t = T(.18); x = sweep(700, 1900, .06, .6); x = np.pad(x, (0, len(t) - len(x)), mode='wrap') * np.exp(-t * 28); return norm(x, -23)
def touch():
    t = T(.12); x = band(rng.standard_normal(len(t)), 80, 900) * np.exp(-t * 60) + .8 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 35)
    return norm(x, -24)

L = np.zeros(N); R = np.zeros(N)
def add(t, x, pan=0.0):
    i = int((t + OFF) * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; L[i:i + len(x)] += x * np.sqrt((1 - pan) / 2) * 1.41; R[i:i + len(x)] += x * np.sqrt((1 + pan) / 2) * 1.41

quads = ev['q']; start = {(si, qi): s for s, a, tr, si, qi in quads}
for s, a, tr, si, qi in quads:  # transitions
    if tr: add(a - .05, whoosh(.6, -24) if qi == 0 else whoosh(.42, -31), pan=.25 if qi % 2 else -.25)
for k, (t, kind, si, q, pulse) in enumerate(ev['tx']):  # text pops, varied pitch
    if kind in ('H1', 'H2', 'N', 'CAP', 'CHIP'): add(t, pop(440 + 90 * (k % 4)), pan=(k % 3 - 1) * .2)
    if pulse: add(pulse, chime())
# scene signatures (bible 791-798)
add(start[0, 0] + .05, camera())
add(start[1, 0], glass(), .15)
add(start[2, 0] + .1, whoosh(.9, -27))
add(next(t for t, kd, si, q, p in ev['tx'] if si == 3 and q == 0), click(4200, -21))
add(start[4, 0], click(2600, -22)); add(start[4, 0] + .05, hum())
add(start[5, 2] + .1, drop(), -.1)
add(start[6, 0] + .1, touch()); add(start[6, 2] + .25, touch(), .2)
add(start[7, 2] + .3, click(3000, -20))

# duck effects ~5 dB while the voice speaks
env = np.convolve(np.abs(voice), np.ones(int(.08 * SR)) / (.08 * SR), 'same')
duck = 1 - .45 * np.clip(env / .02, 0, 1)
duck = np.convolve(duck, np.ones(int(.05 * SR)) / (.05 * SR), 'same')
vc = voice * db(-3.01)  # mono voice sent to both channels: -3 dB keeps the stereo mix at -14 LUFS
mix = np.stack([vc + L * duck, vc + R * duck], 1)
def write(x):
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def lufs():
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(e[e.rindex('I:'):].split()[1])
write(mix); mix *= db(-14 - lufs())  # land the final stereo mix on -14 LUFS
mix *= min(1, db(-1) / np.abs(mix).max())
write(mix)
print('voice', m['input_i'], '->', -14, 'LUFS; peak', round(20 * np.log10(np.abs(mix).max()), 2), 'dBFS; dur', N / SR)
