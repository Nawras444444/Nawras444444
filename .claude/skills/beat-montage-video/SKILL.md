---
name: beat-montage-video
description: Turn a set of flat graphic scene images plus a voiceover and a music track into one beat-synced montage video (9:16 or any ratio) in which every scene is rebuilt from cut-out layers that animate in, camera moves, cuts land on music beats, and every scene ends on its exact original image. Use whenever the user supplies several poster/scene images with a voice-over or narration and music and asks for a video, montage, reel, short, explainer, "animate these scenes", camera moves, transitions synced to music, or a 30-60 second video in the style of an earlier poster animation. Also use when the user asks to rebuild a montage, change timing, or fix a scene layer.
---

# Beat-synced montage video

Companion to `poster-motion-html` (single poster). Same method, extended to many scenes,
camera moves, transitions and audio. Working example: `references/` and `assets/`
(a 10-scene, 46.6 s, 1080x1920 piece). Read `assets/montage-template.html` before writing
a new one: reuse its engine (easing, `render(t)`, `seek`, `?t=`, `?render=1`).

## Pipeline

Scripts resolve paths from their own folder. Copy `scripts/*` and `assets/montage-template.html`
(as `template.html`) into the project folder, put scene images in `assets/`, and run them there.


1. **Inputs.** Scene images (keep the order the voice-over uses), voice WAV, music MP3.
   Copy into `assets/` as `00.jpg`, `01.jpg`, ... in voice order.
2. **Transcribe the voice** with word timestamps (faster-whisper, `language` = the
   spoken language). Pipe audio through ffmpeg to float32 PCM first: passing the file
   path to faster-whisper fails on current PyAV. Use the word times to place each scene
   cut just before its keyword.
   - Check the transcript for words the TTS reads aloud that were only labels in the
     script (e.g. "Closing"). Remove them from the script and regenerate if unwanted.
3. **Beats.** Detect tempo and kick onsets from the music (log-magnitude spectral flux on
   a 1024/256 STFT; kicks from the <250 Hz band). Snap scene cuts to half-beats near the
   keyword. Store kick times for the camera punch.
4. **Measure and extract layers** (`scripts/extract_layers.py`). Per scene, list layer
   boxes in source px (`x0,y0,x1,y1`) by first finding connected components of "ink"
   pixels (`gray < 215 or sat > 60` vs. the paper colour). Each layer gets:
   - `mode`: `diff` (generic), `dark` (black letters, colour un-premultiplied against
     the plate), `red` / `yellow` (colour masks), `ring` (thin pencil lines, use
     brightness not saturation so dark lines are kept), `stylus` (pen-shaped mask).
   - `fullbox: true` for soft objects (shadows, glow, devices) so the whole box is
     removed from the plate.
   - `src: nodark` when letters sit on a coloured shape (fill letters first).
   - Overlaps: `minus: [...]` removes a layer's pixels that another layer owns.
   - Plate: `inpaint` (small objects) or a smooth paper model (2-D polynomial fit +
     matched grain) for large removals. Use `plate: grid` for ruled paper (detect period,
     rebuild the tile). Use `plate: colmedian` for pure colour fields.
   - Stray generator text in an image: `remove=[(x0,y0,x1,y1)]` before extraction, and
     refill with paper sampled just outside the box.
   - Verify: the script prints a rebuild error per scene (plate + layers vs image). Target
     mean < 1, p99 < 25. Look at `_err.jpg` for ghosts. Look at plates in a contact sheet.
5. **Write the choreography** in `template.html`: one `CHOREO[scene](S, u, E)` per scene
   (u = seconds since the scene cut) returning the camera state `{fx, fy, s, r}` in image
   px. `render(t)` sets each scene's layers, runs the transition for each cut, then the
   kick pulse. Scene-specific helpers: `origin()` for pivot points, `wipe()` for mask
   reveals, `slam()` for hard stops, `pop()` for overshoot, conic-gradient masks for
   pencil-traced rings.
6. **Transitions** in `transition(type, out, in, k)`: each cut uses a different type
   (zoom into a shape, whip up/left with blur, split wipe, iris, roll, soft fade through
   white, dive into a dot, slide). Keep half-lengths short (0.3 s, 0.45 s for the soft one).
7. **Camera rules.** Clamp the focus point so the view never shows past the image edge
   (`camTransform`). Compute cover scale for rotations. Use `r` for roll with care:
   a 90 degree roll is fine for a sideways word, dramatic but readable.
8. **Build and check.** `python3 scripts/build.py` (inlines `layers.json` and kick times
   into `index.html`). Stills: `node scripts/shots.js OUTDIR t1 t2 ...`. Check every cut
   (t-0.2, t, t+0.2) and each scene's settled frame. Fix choreography or layers, rebuild.
9. **Audio.** `scripts/mix.sh OUT.wav` (music at ~0.12 gain, sidechain-ducked under the
   voice, loudnorm to -14 LUFS). Check music ~10 dB under voice in the speech sections.
10. **Render** frames with `node scripts/render.js OUT.mp4 30` (30 fps, `seek` per frame,
    piped to ffmpeg libx264 crf 18). Mux with `ffmpeg -c:v copy -c:a aac -shortest`.
    **Run the render in the background** (about 3 minutes for 46 s at 1080x1920); a
    foreground call can be killed and the worker restarted.
11. **Verify the output**: sample frames across the timeline, plus the last frame against
    the source image. Commit sources; keep the MP4 out of git if large and say so.

## Pitfalls (from the working example)

- Dark-on-dark letters fail the plate if the mask uses only saturation. Use brightness.
- Thin lines in a mask get lost by a blur; take `max(a, blur(a))`.
- Stray generator text and object shadows leak into plates. Check the plate contact sheet
  before rendering.
- Hand-written geometry (`clipPath` circles, polygons) must match the image pixels; check
  by probing with a screenshot.
- Bottom-of-scene `clipPath` masks on a `.lay` cut off its child; set `overflow:hidden`
  only on containers meant to clip.
- Music ducking: sidechain threshold ~0.03 on the normalised voice; music gain 0.12.
- Keep the final scene settled on its exact image (fade `final.jpg` in after the choreography).

## Files

- `scripts/extract_layers.py`: layer and plate extraction (edit the `SCENES` dict).
- `scripts/build.py`: inline `layers.json` + `beats.json` into the template.
- `scripts/mix.sh`: voice + ducked music mix, loudnorm.
- `scripts/render.js`, `scripts/shots.js`: frame render and stills (Playwright, 1080x1920 -- change the viewport for other ratios).
- `assets/montage-template.html`: engine template with the 10-scene choreography.
- `references/`: example beat map and layer map.
