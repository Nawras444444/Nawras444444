# لماذا نتذكر أول حب؟ — motion-graphics player

- `index.html`: the player (HTML/CSS/GSAP/SVG, 1080x1920). Open it in a browser and press Play. It also has Pause, Replay, a scrubber and a time readout.
- `img/01.png` … `img/09.png`: the 2x2 illustration grids, one per scene. **`img/08.png` is missing**: until you add it, scene 8 borrows panels from images 4 and 5.
- `vo.wav`: the Arabic voiceover. The timeline follows it, so the video runs 98.5 s (the voiceover is 95 s long, not 60 s).
- `first-love.mp4`: the rendered video (voiceover plus soft clicks on keyword blocks and card pops).

Captions are timed word by word. `tools/align.py` aligns the script to `vo.wav` using Whisper word times snapped to the pauses. Its output (`tools/timing.json`) is pasted into `TIMING` in `index.html`. Re-run it if the voiceover changes.

Render the video again (the page needs network access for GSAP and Google Fonts):

```
node render.js stills                 # check frames: stills/t<sec>.jpg, middle of every panel
node render.js frames /tmp/frames     # 30 fps JPEG frames
python3 tools/mux.py /tmp/frames first-love.mp4
```

Text style: a fixed band at the top of the frame. It holds:

- a header bar with the chapter number, the chapter title and a progress line;
- the narration in plain white text, typed in word by word with a caret;
- keyword phrases on rose, amber or white blocks;
- the reasons ("السبب X") as numbered tags;
- a vertical side tag.

There are no caption boxes.

Each scene's settings live in the `SC` array in `index.html`:

- `ch`: the chapter title;
- `side`: the side tag;
- `hl`: the keyword phrases and their colours;
- `mg`: the motion graphics, positioned in frame pixels.
