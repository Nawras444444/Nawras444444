# حفرة الدوبامين الرخيص — Cheap Dopamine Trap

A vertical 9:16 (1080×1920) motion-graphics video for TikTok, Reels and Shorts. It is built with HTML, CSS, SVG and GSAP 3, and the timeline is locked to the Arabic voiceover.

| File | What it is |
| --- | --- |
| `dist/cheap-dopamine-trap.html` | A single, fully offline player (images, voice, fonts and GSAP are inlined). Open it in any browser. |
| `cheap-dopamine-trap.mp4` | The rendered video: 1080×1920, 30 fps, 72 s, H.264 + AAC 48 kHz (37 MB, about −15.6 LUFS), with the voice and subtle UI SFX. |
| `index.html` | The source player. It loads `assets/` and `vendor/` by relative path. |
| `assets/panels/` | 32 full-bleed panels cut from the 8 storyboard grids (borders removed). |
| `assets/audio/voiceover.mp3` | The voiceover (71.36 s). |
| `tools/` | `slice_panels.py`, `build.py`, `render.js`, `sfx_mix.py` |

## Player controls

| Key | Action |
| --- | --- |
| Space | Play / pause |
| R | Restart |
| ← / → | Seek 2 s |
| 1–8 | Jump to a chapter |
| G | TikTok safe-zone guide (top 190 · bottom 390 · right 160 · left 60) |
| H | Hide the control bar (for clean screen recording) |

The HUD also has a scrubber, a timecode (`00:14.2 / 01:12.0`), chapter buttons, a speed toggle (0.5x / 1x / 1.5x) and an SFX toggle.

## Art direction

- **Palette:** Midnight Screen Black `#0D0F14` (canvas), glass surfaces `rgba(13,15,20,.66)`, Electric Dopamine Violet `#9D4EDD` (cheap dopamine), Cyber Mint `#00F5D4` (focus), Crisp Studio White `#F8F9FA`. The whole frame shifts from violet to mint at the turn (50.45 s).
- **Type:** Cairo 900 for headlines, Tajawal 800 for captions, Space Grotesk and JetBrains Mono for UI badges. Arabic is animated by whole words only, with masked upward slides, so the letters always stay joined.
- **Captions:** karaoke-style, with each word lighting up on its measured timestamp. Power words get a violet or mint highlighter sweep.
- **Transitions:** whip pan, match-cut zoom, TikTok-style swipe, 45° diagonal split-bar wipe, slam, iris, rack focus, 3D flip, spin, glitch, freeze-frame snap, mint morph bridge, shutter, parallax peel and flash cut.

## Timeline (synced to the voiceover)

| Time | Chapter | Overlay |
| --- | --- | --- |
| 0.00–9.55 | Daily trap | Hook headline, odometer `00:05 → 02:00 HRS`, infinite-scroll badge |
| 9.55–17.50 | Real-life boredom | Headline, `BOOK [BORING] vs SCROLL [FAST]`, kinetic «ثقيلة» drop and «مملة؟» metronome |
| 17.50–30.40 | Inside your brain | «كسلك» struck out, hero punch «حفرة الدوبامين الرخيص!», spike → crash ribbon, +1 DOSE notifications, free-dose card |
| 30.40–41.70 | Tolerance | Dose counter, `STIMULATION 100% · JOY 10%`, joy-signal flatline, patience and focus chips |
| 41.70–50.45 | Silent drain | Freeze frame, «+3 ساعات يومياً», `85% DISTRACTION / 15% FOCUS` on the ring, glitch «تشتتٍ قاتل!» |
| 50.45–53.75 | The turn | `CHEAP DOPAMINE ✕ vs DEEP WORK ✓` card |
| 53.75–60.50 | Brain reset | `CHEAP SCROLL OFF → FOCUS ON` toggles, first-hour card, healthy boredom, neural reset ring |
| 60.50–72.00 | Build your life | Reading / achievement / deep-focus checklist, closing quote, `FOCUS ARCHIVE // END` |

The voiceover runs 71.36 s, not 60 s, so the chapters follow its measured timing instead of 7.5 s per image. The panels are ordered by what is being said. Image 6's panels are split between «الحل يبدأ بقرار» and «شغف القراءة» because the line «الفرق شاسع…» is not in the recording.

## Rebuild

```bash
python3 tools/slice_panels.py <uploads_dir> assets/panels   # cut the grids
python3 tools/build.py                                      # -> dist/cheap-dopamine-trap.html
node tools/render.js frames /tmp/frames 30 4                # every frame + cues.json
python3 tools/sfx_mix.py /tmp/frames/cues.json voice.wav mix.wav 72
# measure first: ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:print_format=json -f null -
ffmpeg -framerate 30 -i /tmp/frames/f%05d.jpg -i mix.wav \
  -af loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=…:measured_TP=…:measured_LRA=…:measured_thresh=…:offset=…:linear=true \
  -c:v libx264 -crf 23 -preset slow -maxrate 8M -bufsize 16M -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart -shortest cheap-dopamine-trap.mp4
```
