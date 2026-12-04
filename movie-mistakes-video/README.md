# 4 أخطاء قاتلة تعلمناها من الأفلام — Remotion

1080×1920 · 30fps · 4380 frames (146s). The brief planned 120s, but the recorded
voiceover runs 145.3s, so every beat in `src/timeline.ts` was moved onto the real
pauses in the audio.

## Commands
```bash
npm install
npm run dev        # preview in Remotion Studio
npm run render     # -> out/movie-mistakes.mp4
npm run typecheck  # tsc --noEmit
```

## Structure
- `src/timeline.ts`: beat frames and SFX cues. Edit this file to re-time the video.
- `src/components/`: `FramelessAsset` (with `Ronin`), `BoldArabicTitle`, `TopTimelineBar`,
  `CounterBadge`, `StampBadge` (+ `useScreenShake`), `AudioLayer`, `motion.tsx` (check/cross marks, arrows, chips, flash).
- `src/scenes/`: Intro, Mistake1–4, Outro.
- `public/assets/`: 10 ronin poses, 6 scenes and 24 props, cut from the grid sheets by
  `scripts/extract_assets.py <uploads_dir>`.
- `public/audio/`: `voiceover.mp3` plus synthesized SFX from `scripts/make_audio.sh`.
  To use your own sound, drop a file with the same name in this folder. Add `bgm.mp3`
  for music: it plays at 12% volume and fades out over the last 20 frames. A missing
  audio file is skipped, and a missing image shows a grey placeholder.
