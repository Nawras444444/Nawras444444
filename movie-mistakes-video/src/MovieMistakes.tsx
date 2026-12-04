import { AbsoluteFill, Sequence } from 'remotion';
import { AudioLayer } from './components/AudioLayer';
import { TopTimelineBar } from './components/TopTimelineBar';
import { Intro } from './scenes/Intro';
import { Mistake1 } from './scenes/Mistake1';
import { Mistake2 } from './scenes/Mistake2';
import { Mistake3 } from './scenes/Mistake3';
import { Mistake4 } from './scenes/Mistake4';
import { Outro } from './scenes/Outro';
import { C, TOTAL_FRAMES } from './theme';
import { SFX, T } from './timeline';

const sections: [number, number, React.FC][] = [
  [T.intro.start, T.m1.start, Intro],
  [T.m1.start, T.m2.start, Mistake1],
  [T.m2.start, T.m3.start, Mistake2],
  [T.m3.start, T.m4.start, Mistake3],
  [T.m4.start, T.outro.start, Mistake4],
  [T.outro.start, TOTAL_FRAMES, Outro],
];

export const MovieMistakes: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    {sections.map(([from, to, S]) => (
      <Sequence key={from} from={from} durationInFrames={to - from}>
        <S />
      </Sequence>
    ))}
    <TopTimelineBar starts={[T.m1.start, T.m2.start, T.m3.start, T.m4.start, T.outro.start]} />
    <AudioLayer sfx={SFX} />
  </AbsoluteFill>
);
