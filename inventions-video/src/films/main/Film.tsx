// «أغبى 10 اختراعات»: vertical 1080x1920, 30 fps, 88.5 s. The timeline lives in timeline.ts (read off the voiceover);
// scenes in scenesA / scenesB, joins in joins.tsx, shared pieces in lib.tsx.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { Cues } from '../../kit';
import { sfx } from '../../sfx';
import { GustWipe, PageWipe, RadialWipe, SoundBars, SpoonWipe, StarDissolve, BarsFall, WheelIris, WhiteOut } from './joins';
import { C, useFonts } from './lib';
import { Intro, S1, S2, S3, S4, S5 } from './scenesA';
import { Outro, S10, S6, S7, S8, S9 } from './scenesB';
import TIMING from './timing.json';
import { END, SC, VO_AT } from './timeline';

// every join as its move's first frame and length (frames.mjs joins reads these plain numbers)
export const JOINS: ({ at: number; len: number } | number)[] = [
  { at: 164, len: 20 },
  { at: 374, len: 28 },
  { at: 581, len: 14 },
  { at: 792, len: 28 },
  { at: 993, len: 28 },
  { at: 1236, len: 21 },
  { at: 1462, len: 26 },
  { at: 1664, len: 26 },
  { at: 1901, len: 26 },
  { at: 2123, len: 28 },
  { at: 2320, len: 47 },
];
// the call to follow: the ending is measured from here
export const LOCKUP = 2534;

const SCENES: [React.FC, keyof typeof SC][] = [
  [Intro, 'intro'],
  [S1, 's1'],
  [S2, 's2'],
  [S3, 's3'],
  [S4, 's4'],
  [S5, 's5'],
  [S6, 's6'],
  [S7, 's7'],
  [S8, 's8'],
  [S9, 's9'],
  [S10, 's10'],
  [Outro, 'outro'],
];

// ---------- sound ----------
const syn = (name: string, leadMs = 0) => ({ src: `sfx/synth-${name}.wav`, leadMs });
const POP = syn('pop');
const WHOOSH = syn('whoosh', 300);
const RISER = syn('riser', 1300);
const ORDS = [SC.s1.ord, SC.s2.ord, SC.s3.ord, SC.s4.ord, SC.s5.ord, SC.s6.ord, SC.s7.ord, SC.s8.ord, SC.s9.ord, SC.s10.ord];

const CUES = [
  // opening: the stickers slap down, the 10 lands, the marker rings it, a riser carries the zoom
  { at: 2, ...sfx['mixkit-2384'], volume: 0.22 },
  { at: 14, ...sfx['mixkit-2384'], volume: 0.18 },
  { at: 27, ...sfx['mixkit-2384'], volume: 0.16 },
  { at: 6, ...POP, volume: 0.45 },
  { at: 40, ...sfx['mixkit-1530'], volume: 0.22 },
  { at: 182, ...RISER, volume: 0.3 },
  { at: 178, ...WHOOSH, volume: 0.35 },
  // each number badge
  ...ORDS.map((at) => ({ at, ...POP, volume: 0.32 })),
  // 1 umbrella
  { at: SC.s1.accent + 6, ...sfx['kenney-rpg-cloth1'], volume: 0.3 },
  { at: SC.s1.wind + 4, ...WHOOSH, volume: 0.45 },
  // 2 skates
  { at: SC.s2.title + 4, ...syn('roll'), volume: 0.28 },
  { at: SC.s2.sub, ...sfx['mixkit-1049'], volume: 0.2 },
  { at: SC.s2.wobble, ...syn('boing'), volume: 0.32 },
  { at: 589, ...WHOOSH, volume: 0.32 },
  // 3 page turner
  { at: SC.s3.title + 12, ...sfx['kenney-rpg-bookflip3'], volume: 0.4 },
  { at: SC.s3.sub - 2, ...sfx['kenney-rpg-bookflip3'], volume: 0.4 },
  { at: SC.s3.accent + 8, ...sfx['kenney-rpg-bookflip3'], volume: 0.4 },
  { at: SC.s3.title + 22, ...sfx['kenney-interface-tick_001'], volume: 0.3 },
  { at: 806, ...sfx['mixkit-1530'], volume: 0.32 },
  // 4 cage
  { at: SC.s4.sub, ...sfx['mixkit-2857'], volume: 0.42 },
  ...[0, 8, 16].map((d) => ({ at: SC.s4.accent + d, ...sfx['kenney-interface-tick_001'], volume: 0.26 })),
  { at: 1006, ...WHOOSH, volume: 0.32 },
  // 5 hair helmet
  { at: SC.s5.accent, ...POP, volume: 0.28 },
  { at: SC.s5.dream + 8, ...POP, volume: 0.26 },
  { at: 1245, ...WHOOSH, volume: 0.28 },
  // 6 mirror glasses
  { at: SC.s6.title + 18, ...sfx['kenney-interface-tick_001'], volume: 0.22 },
  { at: SC.s6.sub - 2, ...sfx['mixkit-2384'], volume: 0.28 },
  { at: 1478, ...RISER, volume: 0.26 },
  { at: 1474, ...WHOOSH, volume: 0.3 },
  // 7 feeder
  { at: SC.s7.sub + 4, ...sfx['mixkit-2585'], volume: 0.3 },
  { at: SC.s7.accent + 4, ...sfx['mixkit-1830'], volume: 0.45 },
  { at: 1677, ...WHOOSH, volume: 0.4 },
  // 8 giant wheel
  { at: SC.s8.title, ...syn('roll'), volume: 0.28 },
  { at: SC.s8.sub, ...sfx['mixkit-1049'], volume: 0.2 },
  { at: SC.s8.ground, ...syn('boing'), volume: 0.28 },
  { at: 1910, ...WHOOSH, volume: 0.34 },
  // 9 massage
  { at: SC.s9.title, ...syn('buzz'), volume: 0.26 },
  { at: SC.s9.sub, ...syn('buzz'), volume: 0.22 },
  { at: SC.s9.gears, ...syn('gears'), volume: 0.38 },
  { at: 2132, ...WHOOSH, volume: 0.32 },
  // 10 reading machine
  { at: SC.s10.title, ...sfx['mixkit-2585'], volume: 0.32 },
  { at: SC.s10.sub, ...sfx['kenney-interface-tick_001'], volume: 0.24 },
  { at: 2349, ...RISER, volume: 0.26 },
  { at: 2353, ...WHOOSH, volume: 0.34 },
  // ending: the punchline, then the follow button (its pop is the last effect)
  { at: SC.outro.smart, ...POP, volume: 0.28 },
  { at: SC.outro.you, ...sfx['mixkit-2070'], volume: 0.34 },
  { at: SC.outro.end1, ...sfx['mixkit-2384'], volume: 0.22 },
  { at: SC.outro.follow, ...POP, volume: 0.5 },
  { at: SC.outro.follow + 20, ...sfx['mixkit-2585'], volume: 0.22 },
  { at: SC.outro.follow + 44, ...sfx['mixkit-2585'], volume: 0.22 },
];

// the bed dips under every spoken sentence and lifts in the gaps and the final hold
const SPEECH = (TIMING.segments as { s: number; e: number }[]).map((s) => [Math.round((s.s + 0.2) * 30), Math.round((s.e + 0.2) * 30)]);
const musicVolume = (f: number) => {
  let under = 0;
  for (const [s, e] of SPEECH) {
    const v = Math.min(1, Math.max(0, (f - (s - 9)) / 6), Math.max(0, (e + 9 - f) / 6));
    under = Math.max(under, v);
  }
  const base = f > SC.outro.voEnd ? 0.26 : 0.17;
  const fadeOut = Math.min(1, Math.max(0, (END - f) / 30));
  return (base - 0.085 * under) * fadeOut;
};

export const Film: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.white }}>
      {SCENES.map(([Comp, k]) => (
        <Sequence key={k} from={SC[k].start} durationInFrames={SC[k].end - SC[k].start} name={k}>
          <Comp />
        </Sequence>
      ))}
      <Sequence from={374} durationInFrames={28} name="join gust">
        <GustWipe len={28} />
      </Sequence>
      <Sequence from={581} durationInFrames={14} name="join iris">
        <WheelIris len={14} x={640} y={1660} />
      </Sequence>
      <Sequence from={792} durationInFrames={28} name="join page">
        <PageWipe len={28} />
      </Sequence>
      <Sequence from={993} durationInFrames={28} name="join bars">
        <BarsFall len={28} />
      </Sequence>
      <Sequence from={1236} durationInFrames={21} name="join stars">
        <StarDissolve x={709} y={1000} cover={15} len={21} />
      </Sequence>
      <Sequence from={1480} durationInFrames={8} name="join white">
        <WhiteOut len={8} />
      </Sequence>
      <Sequence from={1664} durationInFrames={26} name="join spoon">
        <SpoonWipe len={24} />
      </Sequence>
      <Sequence from={1901} durationInFrames={26} name="join radial">
        <RadialWipe len={26} cover={14} x={620} y={1405} />
      </Sequence>
      <Sequence from={2123} durationInFrames={28} name="join bars">
        <SoundBars len={28} cover={16} />
      </Sequence>
      {/* sound */}
      <Sequence from={VO_AT} name="voiceover">
        <Audio src={staticFile('vo.wav')} volume={1} />
      </Sequence>
      <Audio src={staticFile('music/bed.mp3')} startFrom={Math.round(2.03 * 30)} volume={musicVolume} />
      <Cues cues={CUES} />
    </AbsoluteFill>
  );
};

export const duration = END;
