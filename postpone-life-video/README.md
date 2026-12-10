# لماذا نؤجل الحياة حتى تتحسن الظروف؟

A vertical (1080x1920, 30 fps) cinematic motion-graphics film for TikTok / Reels: 32 shots built from the four
panels of each of the eight supplied 2x2 grid images, Arabic kinetic typography, varied joins, the supplied
voice-over, a licensed music bed and a light sound design.

Deliverable: `../postpone-life-video.mp4` (H.264, AAC, -14 LUFS).

## How it is built

| Part | Where |
|---|---|
| Panels: grid detection, crop, x4 upscale | `tools/crop.py`, `tools/upscale.py` -> `public/panels/sXpY.jpg` (scene X, panel Y: TL, TR, BL, BR) |
| Voice-over (two spoken section labels cut, 0.3 s lead-in) | `public/audio/vo.flac` |
| Timeline: 32 shots, text and its timing, camera, effects, joins | `src/films/main/shots.ts` |
| Drawing: camera, Arabic type, effects, 13 join types | `src/films/main/Film.tsx` |
| Sound: VO + ducked music + effects | `audio/mix.py` (reads `audio/timeline.json`) |

Every text time is taken from a word-level transcription of the voice-over, so each line lands with the word.

## Rebuild

```bash
npm install
node scripts/sfx.mjs music mixkit-daniel-me-566 --as bed      # licensed audio is fetched, not committed
node scripts/sfx.mjs get mixkit-1063 mixkit-1049 mixkit-1530 mixkit-2384 kenney-rpg-bookflip3 mixkit-2070 mixkit-1133 kenney-rpg-cloth1 kenney-rpg-clothbelt
node --experimental-strip-types audio/timeline.mjs > audio/timeline.json
python3 audio/mix.py                                             # needs numpy + scipy -> out/mix.wav
npx remotion render src/index.ts main out/main-silent.mp4 --muted --crf=16
ffmpeg -i out/main-silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 256k -shortest ../postpone-life-video.mp4
```

Preview while editing: `node scripts/frames.mjs sheet`, `node scripts/frames.mjs still --frame N --full`.
