# Mix soft clicks (card pops) under the voiceover, then encode frames + audio to MP4.
# usage: python3 tools/mux.py <framesdir> out.mp4
import json, subprocess, sys, wave
import numpy as np

frames, out = sys.argv[1], sys.argv[2]
here = __file__.rsplit('/tools/', 1)[0]
with wave.open(f'{here}/vo.wav') as w:
    sr = w.getframerate(); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
n = len(list(p for p in __import__('os').listdir(frames) if p.endswith('.jpg')))
dur = n / 30
mix = np.zeros(int(dur * sr)); mix[:len(vo)] += vo[:len(mix)]
t = np.arange(int(.08 * sr)) / sr
f = 1500 * (700 / 1500) ** (t / .05).clip(0, 1)                      # 1500 -> 700 Hz sweep, like the player
click = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.minimum(t / .005, 1) * np.exp(-t / .018) * .12
for p in json.load(open(f'{frames}/pops.json')):
    i = int(p * sr); seg = mix[i:i + len(click)]; seg += click[:len(seg)]
wav = f'{frames}/mix.wav'
with wave.open(wav, 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix.clip(-1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{frames}/f%05d.jpg', '-i', wav,
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', out], check=True)
