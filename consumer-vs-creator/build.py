"""Sync the silent 90s cut to the voiceover and add synthesized SFX.
usage: python3 build.py VIDEO.mp4 VOICE.wav OUT.mp4
"""
import sys, subprocess, wave, numpy as np

video, voice, out = sys.argv[1:4]

# (voice time, source video time). Scene cuts sit in the pause between voice lines,
# consumer->creator switches sit just before the creator clause starts.
ANCHORS = [
    (0, 0),
    (8.60, 8.0),  (12.70, 11.7),   # 2 يستهلك / يصنع
    (16.63, 15.5), (20.40, 19.5),  # 3 يتصفح / يتعلم
    (24.70, 23.5), (28.10, 27.5),  # 4 يتمنى / يجرّب
    (32.98, 31.5), (36.30, 35.7),  # 5 الأفكار
    (41.39, 40.0), (45.30, 44.4),  # 6 يحفظ / ينشر
    (50.13, 49.0), (54.95, 52.7),  # 7 النقد
    (58.00, 56.5), (61.15, 60.7),  # 8 الإلهام / العادة
    (66.64, 65.0), (70.20, 69.2),  # 9 6 ساعات / ساعة
    (74.18, 73.5), (77.00, 77.2),  # 10 يمضي / يستثمر
    (81.84, 81.0),                 # 11 الخاتمة
    (91.00, 90.0),
]
DUR = ANCHORS[-1][0]
CUTS = sorted(set([8.60, 16.63, 24.70, 32.98, 41.39, 50.13, 58.00, 66.64, 74.18, 81.84]))
SWITCHES = [12.70, 20.40, 28.10, 36.30, 45.30, 54.95, 61.15, 70.20, 77.00]

# ---- video: piecewise retime, one segment at a time (keeps memory low) ----
import os, tempfile
tmp = tempfile.mkdtemp()
seglist = os.path.join(tmp, "list.txt")
with open(seglist, "w") as L:
    for i, ((o0, s0), (o1, s1)) in enumerate(zip(ANCHORS, ANCHORS[1:])):
        k = (o1 - o0) / (s1 - s0)
        assert 0.7 < k < 1.4, (i, k)
        seg = os.path.join(tmp, f"s{i:02d}.mp4")
        nfr = round(o1 * 30) - round(o0 * 30)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(s0), "-t", str(s1 - s0 + 0.5), "-i", video,
                        "-vf", f"setpts=PTS*{k:.5f},fps=30,scale=1080:1920:flags=lanczos,setsar=1",
                        "-frames:v", str(nfr), "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "21",
                        "-pix_fmt", "yuv420p", seg], check=True)
        L.write(f"file '{seg}'\n")

# ---- SFX: procedural, mixed under the voice ----
SR = 48000
N = int(DUR * SR)
fx = np.zeros(N)
rng = np.random.default_rng(7)
db = lambda d: 10 ** (d / 20)

def add(t, x, g_db):
    i = int(t * SR)
    x = x[: max(0, N - i)]
    fx[i:i + len(x)] += x * db(g_db)

def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode="same")
def norm(x): return x / (np.abs(x).max() + 1e-9)

def whoosh(d=0.5, k=30):
    t = tt(d); x = lp(rng.standard_normal(len(t)), k)
    return norm(x * np.sin(np.pi * t / d) ** 2)
def pop(f=900, d=0.15):
    t = tt(d); return np.sin(2 * np.pi * (f + 600 * np.exp(-t * 40)) * t) * np.exp(-t * 30)
def ding(f=1760, d=0.5):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 7)
def ticks(d=1.0):
    t = tt(d); x = np.zeros(len(t)); c = 0.0; gap = 0.09
    while c < d - 0.02:
        i = int(c * SR); x[i:i + 200] += rng.standard_normal(200) * np.exp(-np.arange(200) / 30)
        c += gap; gap = max(0.03, gap * 0.9)
    return norm(x)
def boom(d=1.0):
    t = tt(d); f = 40 + 60 * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5)
def thunder(d=0.9):
    t = tt(d); x = rng.standard_normal(len(t))
    return norm(x * np.exp(-t * 18) + lp(x, 60) * np.exp(-t * 4) * 3)
def crackle(d=0.5, dens=0.03):  # paper / page / rip
    t = tt(d); x = rng.standard_normal(len(t)) * (rng.random(len(t)) < dens)
    return norm(lp(x, 3) * np.sin(np.pi * t / d))
def riser(d=1.0):
    t = tt(d); return norm(lp(rng.standard_normal(len(t)), 8) * (t / d) ** 3 + np.sin(2 * np.pi * (200 + 600 * t / d) * t) * (t / d) ** 2 * .3)
def swipe(d=0.35):  # marker on paper
    return crackle(d, 0.25) * 0.8 + whoosh(d, 6) * 0.3

# intro
add(0.00, thunder(), -12)
add(2.60, swipe(), -20); add(3.20, swipe(), -20)
add(6.95, riser(0.8), -18); add(7.80, boom(), -14)

# transitions, each themed to the package (lightning, feed swipe, page, ink, flash,
# plane, rip, calendar, sand, sunrise)
TRANS = [thunder(0.7), whoosh(0.4, 10), crackle(0.5, 0.05), whoosh(0.6, 80),
         ding(2600, 0.4), whoosh(0.6, 20), crackle(0.6, 0.15), crackle(0.6, 0.08),
         crackle(0.8, 0.4), riser(1.0)]
for c, x in zip(CUTS, TRANS):
    add(c - len(x) / SR / 2, x, -14)

# inside each scene: consumer cue, half switch, creator cue + counter + ding, marker swipes
for s, sw in zip(CUTS[:-1], SWITCHES):
    add(s + 0.9, pop(500), -20)              # grey icon / counter appears
    add(s + 1.6, ticks(0.8), -22)            # grey counter rolls
    add(sw - 0.6, swipe(), -21)              # grey marker under consumer word
    add(sw - 0.15, whoosh(0.4, 25), -18)     # focus moves to the creator
    add(sw + 0.7, pop(1100), -20)            # teal element appears
    add(sw + 1.1, ticks(1.0), -22)           # teal counter / bar fills
    add(sw + 2.15, ding(), -20)
    add(sw + 2.6, swipe(), -21)              # teal marker under creator word

# outro
add(83.0, pop(800), -18); add(84.2, swipe(), -20)
add(85.2, pop(1000), -19); add(85.5, pop(1200), -19)
add(88.0, swipe(), -20); add(88.5, swipe(), -20)
add(88.9, pop(1100), -18); add(89.1, ding(1320), -18); add(89.25, ding(1760), -19)
add(DUR - 1.6, whoosh(0.5, 25), -16); add(DUR - 1.2, boom(), -14)

wave_path = out + ".fx.wav"
with wave.open(wave_path, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(fx, -1, 1) * 32767).astype("<i2").tobytes())

# voice at 0 dB, SFX ducked 4 dB under speech
af = ("[1:a]aresample=48000,apad,atrim=0:%s,asplit[vo][sc];"
      "[2:a]volume=1.0[f];[f][sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=20:release=250[fd];"
      "[vo][fd]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]") % DUR
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", seglist,
                "-i", voice, "-i", wave_path,
                "-filter_complex", af, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-t", str(DUR), "-movflags", "+faststart", out],
               check=True)
print("wrote", out)
