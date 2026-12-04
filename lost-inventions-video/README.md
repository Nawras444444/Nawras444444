# 5 اختراعات قديمة اختفى سرّها — Remotion

Vertical video, 1080×1920, 30 fps, 4250 frames (141.7 s). The length follows the real voiceover
(`public/audio/voiceover.mp3`, 141.4 s), not the 120 s in the brief. Every beat is placed on the
spoken word, using word timestamps of the recording (see `src/timeline.ts` and the `At s={...}`
blocks in `src/sections/`).

## Commands

```bash
npm i
npm run dev         # Remotion Studio preview
npm run typecheck   # npx tsc --noEmit
npm run render      # out/lost-inventions.mp4
npm run still       # out/still.png (frame 150)
```

## Structure

- `src/Video.tsx`: main composition (dot-grid page, camera push-in, screen shake, timeline bar, audio)
- `src/timeline.ts`: duration, section boundaries, shake hits (seconds)
- `src/sections/`: one file per invention + `Outro.tsx`
- `src/components/`: `SafeAssetImage`, `AudioLayer` (+ `Sfx`), `Ronin`, `TopTimelineBar`,
  `ComicPanelFrame` (+ `PropStage`, `Burst`), `StampBadge`, `ComparisonBarChart`,
  `RadarScannerSVG`, `Text` (title, numeral, cards, counters), `Icons`, `Effects`

## Assets (`public/`)

| Folder | Files |
| --- | --- |
| `assets/ronin/` | `ronin_01.png` … `ronin_10.png` (transparent cut-outs) |
| `assets/scenes/` | `scene_greek_fire`, `scene_damascus_forge`, `scene_roman_harbor`, `scene_shipwreck_dive`, `scene_bridge_collapse`, `scene_gears_blueprint`, `scene_locked_chest` |
| `assets/props/` | `prop_siphon`, `prop_sword`, `prop_concrete`, `prop_antikythera`, `prop_flexible_glass`, `prop_glass_red`, `detail_nanotubes` |
| `assets/characters/` | `char_byzantine`, `char_roman`, `char_smith`, `char_scientist` |
| `audio/` | `voiceover.mp3`; optional `music.mp3` (looped at 12 %, fades out over the last 20 frames) |
| `audio/sfx/` | `whoosh`, `sword_whoosh`, `stamp`, `pop`, `tick` (simple synthesized placeholders) |

A missing image renders as a labelled placeholder and a missing audio file is skipped, so you can
replace any file with the same name and the preview keeps working.
