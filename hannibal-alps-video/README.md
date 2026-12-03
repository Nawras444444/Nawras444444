# عبور حنبعل لجبال الألب — Hannibal's Alpine Crossing

A 9:16 (1080×1920) motion-graphics short built with HTML, CSS, SVG and GSAP 3. The 8 storyboard grids are split into 33 full-bleed shots (32 panels, plus a second, tighter use of panel L1), synced to the Arabic voiceover.

| File | What it is |
| --- | --- |
| `index.html` | Standalone player (~14 MB). Panels, voiceover, fonts and GSAP are all embedded, so it works offline. |
| `hannibal_alps_9x16.mp4` | The rendered video: 30 fps, H.264 + AAC, 103 s long, about 89 MB (2-pass, ~6.9 Mbps). `render.js` also writes a CRF-19 master of about 390 MB, which git ignores. |
| `src/template.html` | The source to edit: the shot list, transitions, headlines, badges and the master timeline. |
| `build.py` | Crops and upscales the panels, then inlines everything into `index.html`. |
| `render.js` | Renders frames headless through the page's `seek(t)` and muxes them with the voiceover. |
| `source/` | The original grids, the production brief, panel bounds, Whisper word timings, the font CSS and GSAP. |

## Timing

The voiceover runs **99.1 s**, not the 60 s the brief planned for. Every scene is locked to the narration instead of fixed 7.5 s blocks. The word times come from Whisper and drive the captions and the closing quote.

| Scene | Time | Narration |
| --- | --- | --- |
| 1 Siege & decision | 0.0–27.0 | في عام مئتين وثمانية عشر … عبر جبال الألب المتجمدة |
| 2 The army | 27.0–40.6 | قاد جيشاً … لم تطأها قدم جيشٍ من قبل |
| 3 Nature's hell | 40.6–50.2 | واجهتهم عواصف … حصدت نصف الجيش |
| 4 Fire & vinegar | 50.2–69.7 | وحين سدّت صخرةٌ … طريقاً وسط الجليد |
| 5 Summit | 69.7–79.7 | وبعد خمسة عشر يوماً … سهول إيطاليا الخضراء |
| 6 Rome in shock | 79.7–84.7 | صُدمت روما … |
| 7 Cannae | 84.7–91.4 | ليسحق حنبعل جحافلها … |
| 8 The quote | 91.4–103.0 | إما أن نجد طريقاً، أو نصنع واحداً! |

## Controls (index.html)

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `R` | Restart |
| `H` | Hide the control bar, for a clean screen recording |
| `←` / `→` | Seek 2 s back or forward |
| `1`–`8` | Jump to a scene |

The control bar also has a scrubber, speed settings (0.5×, 1×, 1.5×) and an **SFX** toggle for Web Audio whooshes and clicks. SFX is off by default, so you hear only the voice.

## Rebuild / re-render

```bash
python3 build.py            # add --panels to re-crop the panels from source/grids
node render.js stills 12 48 # check single frames → stills/
node render.js video        # full render → hannibal_alps_9x16.mp4 (needs Playwright + ffmpeg)
```
