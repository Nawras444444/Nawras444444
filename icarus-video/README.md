# The Icarus Syndrome — 9:16 motion video

`icarus_syndrome_9x16.mp4` — 1080×1920, 30 fps, 68.5 s, voiceover + ambient score (−14 LUFS).

Pipeline:
1. `python3 build_layers.py` — splits each poster in `src/` into a clean plate + RGBA layers (text, feather, wings, statue…) in `assets/`.
2. `python3 audio.py` — generates `music.wav` (score + whooshes + impact).
3. `node render.js frames OUTDIR 6` — renders every frame of `scene.html` (canvas, deterministic `draw(t)`).
4. ffmpeg mux (see commit message / session) with voice ducking.

Preview: serve the folder and open `scene.html` (`?t=12.3` shows one frame).
Scene cuts sit in the voiceover pauses: 0 · 5.4 · 12.8 · 19.95 · 28.7 · 34.6 · 42.2 · 50.95 · 59.6 · 68.5 s.
