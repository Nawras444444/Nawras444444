import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { CounterBadge } from '../components/CounterBadge';
import { FramelessAsset, Ronin } from '../components/FramelessAsset';
import { Arrow, Chip, Mark } from '../components/motion';
import { T } from '../timeline';
import { Beat, SceneOpener } from './shared';

const t = T.m2;
const r = (f: number) => f - t.start;
const END = T.m3.start - t.start;

/** Artery crosses the screen right -> left, then the mouth enters with a big ❌. */
const VenomBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAt = r(t.mouth) - r(t.blood);
  const x = interpolate(frame, [0, 110], [1450, -350], { extrapolateRight: 'clamp' });
  return (
    <>
      <FramelessAsset src="assets/props/prop_bloodstream.png" width={900} x={x} y={1000} enter="none" rotate={-8} />
      {frame < mouthAt ? (
        <BoldArabicTitle pre="محاولة مصّه" main="لَنْ تُخْرِجَ شَيْئاً" highlight="شَيْئاً" tone="red" size={124} y={320} />
      ) : (
        <>
          <FramelessAsset src="assets/props/prop_mouth_poison.png" width={660} y={1040} delay={mouthAt} />
          <Mark type="cross" size={280} x={830} y={760} delay={mouthAt + 6} />
          <BoldArabicTitle main="تَسْمِيمُ فَمِكَ + بَكْتِيرْيَا" highlight="تَسْمِيمُ" tone="red" size={108} y={320} delay={mouthAt} />
        </>
      )}
    </>
  );
};

const CalmHeart: React.FC = () => {
  const frame = useCurrentFrame();
  const bpm = interpolate(frame, [0, 110], [120, 65], { extrapolateRight: 'clamp' });
  const period = (60 / bpm) * 30;
  const ph = (frame % period) / period;
  const beat = ph < 0.2 ? Math.sin((ph / 0.2) * Math.PI) * 0.06 : 0;
  return <FramelessAsset src="assets/props/prop_calm_heart.png" width={560} x={730} y={860} scale={1 + beat} />;
};

export const Mistake2: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} to={r(t.fangs)}>
      <SceneOpener scene="scene_desert_snake" title="2. مَصُّ سُمِّ الأَفْعَى" duration={r(t.fangs)} zoomFrom={1.05} zoomTo={1.25}>
        <Chip text="خُرَافَةٌ خَطِيرَةٌ جِدّاً!" icon="cross" tone="red" y={1600} delay={r(t.myth)} size={60} />
      </SceneOpener>
    </Beat>

    <Beat from={r(t.fangs)} to={r(t.blood)}>
      <FramelessAsset src="assets/props/prop_snake_fangs.png" width={760} y={640} zoomFrom={1.05} zoomTo={1.25} zoomDuration={130} />
      <FramelessAsset src="assets/props/prop_stopwatch.png" width={400} x={290} y={1360} delay={10} rotate={-6} />
      <CounterBadge from={1} to={5} steps={[1, 3, 5]} duration={90} delay={14} format={(v) => `0${Math.round(v)}s`} tone="red" size={190} x={740} y={1330} label="ثوانٍ معدودة" />
    </Beat>

    <Beat from={r(t.blood)} to={r(t.heart)}>
      <VenomBeat />
    </Beat>

    <Beat from={r(t.heart)} to={r(t.arm)}>
      <Ronin pose={5} enter="cut" width={470} x={280} y={1280} />
      <CalmHeart />
      <CounterBadge from={120} to={65} duration={110} delay={6} format={(v) => `${Math.round(v)} BPM`} tone="green" size={112} x={760} y={1340} pulse />
      <BoldArabicTitle main="اهْدَأْ لإِبْطَاءِ النَّبْضِ" highlight="اهْدَأْ" tone="green" size={118} y={300} />
    </Beat>

    <Beat from={r(t.arm)} to={END}>
      <FramelessAsset src="assets/props/prop_low_arm.png" width={640} x={500} y={1010} zoomFrom={1} zoomTo={1.12} zoomDuration={160} />
      <Arrow x={900} y={760} angle={90} length={360} tone="green" delay={8} />
      <BoldArabicTitle pre="اجعل الطرف المصاب" main="أَسْفَلَ مُسْتَوَى القَلْبِ" highlight="أَسْفَلَ" tone="green" size={116} y={320} />
      <Chip text="ثُمَّ المُسْتَشْفَى فَوْراً" icon="check" tone="green" y={1560} delay={r(t.hospital) - r(t.arm)} />
    </Beat>
  </AbsoluteFill>
);
