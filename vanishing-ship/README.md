# لغز السفينة التي اختفت — The Vanishing Ship Mystery

Vertical 1080x1920 motion-graphics video (70 s: 68.4 s voiceover + closing hold).

- `index.html` — self-contained player (all images, fonts, GSAP, audio inlined). Open in a browser.
- `vanishing-ship.mp4` — rendered video, 30 fps, voiceover only.
- `index.src.html` — editable source; `python3 tools/build.py` regenerates `index.html`.
- `node tools/render.js vanishing-ship.mp4` — re-renders the MP4 from `index.html`.
- `tools/crop.py` — splits the 7 storyboard grids into the 28 panels in `panels/`.

Caption timings come from word timestamps of the voiceover (Whisper).
