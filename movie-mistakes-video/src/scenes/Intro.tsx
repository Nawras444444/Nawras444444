import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { FramelessAsset, Ronin } from '../components/FramelessAsset';
import { Flash, PulseRings } from '../components/motion';
import { T } from '../timeline';
import { Beat } from './shared';

const Popcorn: React.FC = () => {
  const frame = useCurrentFrame();
  const wobble = Math.sin(frame / 2.2) * 2.2 * Math.max(0, 1 - frame / 40) + Math.sin(frame / 9) * 1.2;
  return (
    <>
      <PulseRings x={540} y={1230} size={760} />
      <FramelessAsset src="assets/props/prop_movie_popcorn.png" width={660} y={1230} rotate={wobble} zoomFrom={1.1} zoomTo={1.25} zoomDuration={127} />
    </>
  );
};

export const Intro: React.FC = () => {
  const end = T.m1.start;
  const pop = T.intro.popcorn;
  return (
    <AbsoluteFill>
      <Beat from={0} to={pop}>
        <FramelessAsset src="assets/props/prop_clapperboard.png" width={860} x={430} y={1120} rotate={-12} zoomFrom={1} zoomTo={1.12} zoomDuration={pop} />
        <Ronin pose={7} enter="slide-up" width={470} x={790} y={1160} />
      </Beat>
      <Beat from={pop} to={end}>
        <Popcorn />
        <Flash />
      </Beat>
      <Sequence from={0} durationInFrames={end}>
        <BoldArabicTitle pre="4 أخطاء تعلمناها من الأفلام" main="قَدْ تَقْتُلُكَ فَوْراً!" tone="red" size={150} preSize={60} y={360} />
      </Sequence>
    </AbsoluteFill>
  );
};
