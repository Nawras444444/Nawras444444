import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { CounterBadge } from '../components/CounterBadge';
import { FramelessAsset } from '../components/FramelessAsset';
import { Arrow, Chip, Mark, PulseRings } from '../components/motion';
import { T } from '../timeline';
import { Beat, SceneOpener } from './shared';

const t = T.m4;
const r = (f: number) => f - t.start;
const END = T.outro.start - t.start;

const ToxicBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const lungsAt = r(t.lungs) - r(t.toxic);
  const cloudY = interpolate(frame, [0, 200], [1350, 720], { extrapolateRight: 'clamp' });
  return (
    <>
      <FramelessAsset src="assets/props/prop_toxic_cloud.png" width={800} x={560} y={cloudY} scale={interpolate(frame, [0, 200], [1, 1.25], { extrapolateRight: 'clamp' })} />
      <Arrow x={950} y={1300} angle={-90} length={420} tone="red" delay={10} />
      {frame >= lungsAt ? (
        <>
          <PulseRings x={540} y={1250} size={620} period={22} />
          <FramelessAsset src="assets/props/prop_lungs_smoke.png" width={560} y={1250} delay={lungsAt} />
        </>
      ) : null}
      <BoldArabicTitle main="الدُّخَانُ السَّامُ يَرْتَفِعُ لِلأَعْلَى" highlight="السَّامُ" tone="red" size={104} y={320} />
    </>
  );
};

export const Mistake4: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} to={r(t.running)}>
      <SceneOpener scene="scene_burning_hallway" title="4. الرَّكْضُ فِي الحَرِيقِ" duration={r(t.running)} zoomFrom={1} zoomTo={1.18}>
        <Chip text="في السينما: يركضون وسط النار" icon="none" tone="gold" y={1600} delay={r(t.inMovies)} size={54} />
      </SceneOpener>
    </Beat>

    <Beat from={r(t.running)} to={r(t.toxic)}>
      <FramelessAsset src="assets/props/prop_running_man_smoke.png" width={460} x={300} y={1080} />
      <Mark type="cross" size={170} x={300} y={640} delay={10} />
      <CounterBadge from={0} to={70} duration={75} delay={6} format={(v) => (v >= 70 ? '70%+' : `${Math.round(v)}%`)} tone="red" size={210} x={740} y={780} label="من ضحايا الحرائق" />
      <FramelessAsset src="assets/props/prop_fire_vs_smoke.png" width={500} x={750} y={1360} delay={90} />
      <BoldArabicTitle main="لَا يَمُوتُونَ بِاللَّهَبِ!" highlight="بِاللَّهَبِ!" tone="red" size={116} y={300} delay={40} />
    </Beat>

    <Beat from={r(t.toxic)} to={r(t.cleanAir)}>
      <ToxicBeat />
    </Beat>

    <Beat from={r(t.cleanAir)} to={r(t.crawl)}>
      <FramelessAsset src="assets/props/prop_clean_air_layer.png" width={960} y={1000} zoomFrom={1} zoomTo={1.08} zoomDuration={85} />
      <Arrow x={0} y={1230} angle={0} length={190} tone="green" delay={6} />
      <Arrow x={1080} y={1230} angle={180} length={190} tone="green" delay={10} />
      <Chip text="طَبَقَةُ الهَوَاءِ النَّقِيِّ" icon="check" tone="green" y={1560} delay={8} />
      <BoldArabicTitle main="انْزِلْ لِلأَسْفَلِ" highlight="لِلأَسْفَلِ" tone="green" size={124} y={300} />
    </Beat>

    <Beat from={r(t.crawl)} to={END}>
      <SceneOpener scene="scene_crawling_smoke" title="" duration={END - r(t.crawl)} zoomFrom={1.05} zoomTo={1.18}>
        <FramelessAsset src="assets/props/prop_exit_sign.png" width={380} x={830} y={560} delay={10}
          style={{ filter: 'drop-shadow(0 0 30px rgba(6,214,160,0.75))' }} />
        <BoldArabicTitle main="ازْحَفْ عَلَى الأَرْضِ" highlight="ازْحَفْ" tone="green" size={130} y={300} />
        <Mark type="check" size={200} x={180} y={560} delay={14} />
      </SceneOpener>
    </Beat>
  </AbsoluteFill>
);
