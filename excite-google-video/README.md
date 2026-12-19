# 62 · الشركة التي رفضت شراء جوجل (zinoulogic · مال وأعمال)

Vertical 1080×1920, 30 fps motion-graphics video built from the episode package, the 8 storyboard grids and the voice-over.

## Pipeline
1. `transcribe.py` – Whisper word timestamps → `assets/words.json`
2. `align.py` – script↔speech alignment, cuts snapped to speech onsets → `assets/timeline.json`
3. `crop_upscale.py` – grids → 32 panels, Real-ESRGAN ×4, cover 1080×1920 → `shots/` (needs the uploaded grids + `assets/anime6B.pth`)
4. `layers.py` – brand-orange grade, cut-outs of moving elements, inpainted backgrounds → `layers/`
5. `data.js` – timeline + lines + layer meta for the page
6. `scene.html` + `shots.js` – deterministic motion engine (`seek(t)`), every cue on a spoken word
7. `node render.js video 4` → `out/seg*.mp4`, `out/sfx.json`; `node render.js subs` → subtitle strips
8. `python3 audio.py 202.0667` – voice at -14 LUFS + synthesized UI sounds → `out/mix.wav`
9. `python3 export.py` – `out/final/`: AR_ES_EN, AR_EN, AR_ES, clean MP4s (H.264 18 Mb/s, AAC 320) + SRTs
10. `cover.html` → `deliver/62_cover.png`

`deliver/` holds the cover and SRTs. The MP4s (~440 MB each) are not in git.
