import { AbsoluteFill } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { CounterBadge } from '../components/CounterBadge';
import { FramelessAsset, Ronin } from '../components/FramelessAsset';
import { Arrow, Chip, Flash, PulseRings } from '../components/motion';
import { StampBadge, useScreenShake } from '../components/StampBadge';
import { T } from '../timeline';
import { Beat, SceneOpener } from './shared';

const t = T.m1;
const r = (f: number) => f - t.start;
const END = T.m2.start - t.start;

const StampBeat: React.FC = () => {
  const shake = useScreenShake(6, 16, 26);
  return (
    <AbsoluteFill style={{ transform: shake }}>
      <Ronin pose={3} enter="cut" width={640} y={1260} />
      <StampBadge text="أَسْرَعُ طَرِيقٍ لِلْمَوْتِ!" y={470} />
    </AbsoluteFill>
  );
};

export const Mistake1: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} to={r(t.stamp)}>
      <SceneOpener scene="scene_movie_hero_knife" title="1. سَحْبُ السِّكِّينِ" duration={r(t.stamp)} zoomFrom={1} zoomTo={1.15}>
        <Chip text="في الأفلام... بطولة!" icon="none" tone="gold" y={1600} delay={r(t.inMovies)} size={58} />
      </SceneOpener>
    </Beat>

    <Beat from={r(t.stamp)} to={r(t.plug)}>
      <StampBeat />
      <Flash />
    </Beat>

    <Beat from={r(t.plug)} to={r(t.bleed)}>
      <FramelessAsset src="assets/props/prop_knife_plug.png" width={920} y={1070} rotate={-6} zoomFrom={1} zoomTo={1.22} zoomDuration={r(t.bleed) - r(t.plug)} />
      <Arrow x={930} y={760} angle={145} length={230} tone="gold" delay={10} />
      <BoldArabicTitle pre="النصل داخل الجرح" main="يَعْمَلُ كَـ سَدَّادَة!" highlight="سَدَّادَة!" tone="gold" size={128} y={320} />
    </Beat>

    <Beat from={r(t.bleed)} to={r(t.bandage)}>
      <PulseRings x={540} y={880} size={700} period={18} />
      <FramelessAsset src="assets/props/prop_bleeding_danger.png" width={620} y={880} zoomFrom={1.1} zoomTo={1.3} zoomDuration={200} />
      <CounterBadge from={80} to={168} duration={170} delay={8} format={(v) => `${Math.round(v)} BPM`} tone="red" size={150} y={1420} pulse label="النبض يتسارع..." />
      <BoldArabicTitle main="نَزِيفٌ قَاتِلٌ فِي دَقَائِق" highlight="قَاتِلٌ" tone="red" size={116} y={300} />
    </Beat>

    <Beat from={r(t.bandage)} to={r(t.phone)}>
      <FramelessAsset src="assets/props/prop_bandage_stabilize.png" width={760} y={1000} zoomFrom={1.05} zoomTo={1.2} zoomDuration={140} />
      <BoldArabicTitle main="الحَلُّ الصَّحِيحُ" tone="green" size={124} y={300} />
      <Chip text="ثَبِّتْهُ فِي مَكَانِهِ" icon="check" tone="green" y={1540} delay={12} />
    </Beat>

    <Beat from={r(t.phone)} to={END}>
      <FramelessAsset src="assets/scenes/scene_hospital_er.png" width={1080} y={1290} enter="fade" softEdgeMask={{ top: 40, bottom: 18 }} zoomFrom={1} zoomTo={1.08} zoomDuration={70} />
      <FramelessAsset src="assets/props/prop_emergency_phone.png" width={500} y={760} enter="slide-up" />
      <BoldArabicTitle main="الحَلُّ الصَّحِيحُ" tone="green" size={124} y={300} delay={-30} />
      <Chip text="ثَبِّتْهُ فِي مَكَانِهِ" icon="check" tone="green" y={1340} delay={-30} size={52} />
      <Chip text="اتَّصِلْ بِالإِسْعَافِ" icon="check" tone="green" y={1500} delay={4} />
    </Beat>
  </AbsoluteFill>
);
