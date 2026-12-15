# SHIFT 2030 — 5 مهن ستنقرض و5 مهن ستنفجر

Vertical reel (1080×1920, 30 fps, 80 s) built from 8 AI-generated 2×2 boards + voiceover.
Each quarter takes the full screen in turn; the 2×2 grid is never shown.

Pipeline (run from this folder):

```sh
python3 prep.py        # slice boards -> q/sNqM.jpg, upscale, remove baked labels
python3 timeline.py    # shot list synced to the VO -> timeline.js
python3 audio.py       # procedural SFX bed (no music) -> sfx.wav
node render.js         # canvas renderer (scene.html) -> frames/
# VO compress + loudness (-14 LUFS) + SFX mix
ffmpeg -i src/vo.wav -i sfx.wav -filter_complex "[0:a]aresample=48000,highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=5:release=120,volume=12.2dB,alimiter=limit=0.84:attack=3:release=60:level=disabled,aformat=channel_layouts=stereo,apad[v];[v][1:a]amix=inputs=2:normalize=0:duration=shortest,alimiter=limit=0.89:level=disabled[m]" -map "[m]" -c:a pcm_s16le mix.wav
# grade (contrast, 7% vignette, light grain, sharpen) + H.264 20 Mbps
ffmpeg -framerate 30 -i frames/f%05d.jpg -i mix.wav -vf "eq=contrast=1.06:saturation=1.05,vignette=a=0.32,noise=alls=3:allf=t,unsharp=5:5:0.35,format=yuv420p" -c:v libx264 -preset slow -b:v 20M -maxrate 24M -bufsize 40M -profile:v high -c:a aac -b:a 256k -movflags +faststart -shortest shift2030_reel.mp4
python3 carousel.py    # 8 carousel boards (2×2) -> carousel/
```

`node render.js stills 12.5 30.9` renders single frames to `stills/` for checking.
