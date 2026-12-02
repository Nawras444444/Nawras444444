# The Long Tail — motion graphics short (9:16)

1080x1920, 30 fps, 84 s, Arabic voiceover. Built from the spec in `src/spec.md`,
the 9 scene images in `src/s1.jpg` … `src/s9.jpg`, and `src/voiceover.wav`.

Output: `long_tail.mp4`.

## Timing

The voiceover runs 82.9 s, not the 49 s in the script, so scene cuts follow the
pauses in the real recording (silence detection + Whisper transcript):

| # | Scene | Start (s) | Voiceover |
|---|-------|-----------|-----------|
| 1 | Hook | 0.0 | لماذا تربح منصات… |
| 2 | Long-tail curve | 9.1 | السر يكمن… مبدأ الذيل الطويل |
| 3 | Limited shelves | 17.2 | في الماضي… الرفوف محدودة |
| 4 | Internet changed the game | 26.0 | لكن الإنترنت غيّر اللعبة |
| 5 | Millions of rare products | 30.2 | بدلاً من التنافس… أرباحاً أكبر |
| 6 | The scale | 48.2 | تخيل رسماً بيانياً… يتفوق على الرأس |
| 7 | Choose your niche | 65.3 | سواء كنت صانع محتوى… |
| 8 | Loyal audience | 72.4 | اختر زاويتك… جمهورك |
| 9 | Finale | 77.8 | فالثروة الحقيقية تختبئ في الذيل الطويل |

Entrance moves follow the spec's frame numbers. A few reveals are moved to the
moment the narrator says them: the scene 2 title, the scene 5 lower card, bars
and arrow, and the scene 6 underline.

## Pipeline

1. `python3 prep.py` (needs `opencv-python-headless`): the text is baked into
   the images. For each text block it finds the glyphs, inpaints them out of a
   clean background plate (`assets/sN_plate.jpg`) and saves the text as its own
   RGBA layer (`assets/sN_<name>.png`), so text can animate over the image.
   Scene 5's growth bars get the same treatment. `--debug` writes check sheets
   to `debug/`.
2. `node render.js frames`: `scene.html` draws each frame on a canvas
   (camera moves, text reveals, light and particle overlays, grain, vignette,
   cross-dissolves); Playwright captures `frames/`.
   `node render.js stills 5 30 70` renders single test frames to `stills/`.
3. Encode:
   ```
   ffmpeg -framerate 30 -i frames/f%05d.jpg -i src/voiceover.wav \
     -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
     -c:a aac -b:a 192k -ar 48000 -af "apad" -shortest -movflags +faststart long_tail.mp4
   ```

## Limits

The images are flat renders, so objects inside them (the man, the balance, the
lens) don't move on their own. Motion comes from the camera, the separated text,
and the overlays drawn on top.
