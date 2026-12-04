import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { FramelessAsset, Ronin } from '../components/FramelessAsset';
import { Chip, Flash, Mark } from '../components/motion';
import { useScreenShake } from '../components/StampBadge';
import { C, FONT } from '../theme';
import { T } from '../timeline';
import { Beat, SceneOpener } from './shared';

const t = T.m3;
const r = (f: number) => f - t.start;
const END = T.m4.start - t.start;

/** Door close-up, then a bullet rips right -> left across the screen. */
const DoorBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = r(t.bullet) - r(t.door);
  const bx = interpolate(frame, [hit, hit + 14], [1500, -500], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shake = useScreenShake(hit + 6, 14, 24);
  return (
    <AbsoluteFill style={{ transform: shake }}>
      <FramelessAsset src="assets/props/prop_car_door_cutaway.png" width={640} y={1060} zoomFrom={1.05} zoomTo={1.2} zoomDuration={270} />
      {frame < hit ? (
        <BoldArabicTitle pre="الحقيقة الصادمة؟" main="مُجَرَّدُ صَفِيحٍ رَقِيقٍ" highlight="صَفِيحٍ رَقِيقٍ" tone="red" size={116} y={320} />
      ) : (
        <>
          <BoldArabicTitle main="يَخْتَرِقُهُ كَالوَرَقَةِ!" highlight="كَالوَرَقَةِ!" tone="red" size={128} y={320} delay={hit + 6} />
          <Mark type="cross" size={260} x={820} y={760} delay={hit + 12} />
        </>
      )}
      {frame >= hit && frame <= hit + 14 ? (
        <FramelessAsset src="assets/props/prop_bullet_paper.png" width={520} x={bx} y={1060} enter="none" style={{ scale: '-1 1' }} />
      ) : null}
      <Flash at={hit + 6} />
    </AbsoluteFill>
  );
};

const EngineBeat: React.FC = () => {
  const deflect = 50;
  const shake = useScreenShake(deflect, 12, 18);
  return (
    <AbsoluteFill style={{ transform: shake }}>
      <FramelessAsset src="assets/props/prop_car_engine.png" width={900} x={560} y={900} delay={14} zoomFrom={1} zoomTo={1.12} zoomDuration={200} />
      <Ronin pose={10} enter="cut" width={430} x={250} y={1420} />
      <FramelessAsset src="assets/props/prop_bullet_deflect.png" width={430} x={790} y={1390} enter="slide-left" delay={deflect - 8} />
      <Flash at={deflect} />
      <BoldArabicTitle pre="المكان الوحيد الذي يحميك" main="كُتْلَةُ المُحَرِّكِ الفُولَاذِيَّةُ" highlight="الفُولَاذِيَّةُ" tone="gold" size={100} y={320} />
      <Mark type="check" size={200} x={900} y={560} delay={deflect + 10} />
    </AbsoluteFill>
  );
};

const Side: React.FC<{ label: string; ok: boolean; x: number; delay: number }> = ({ label, ok, x, delay }) => (
  <>
    <div style={{ position: 'absolute', left: x - 250, width: 500, top: 1290, textAlign: 'center', direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: 54, whiteSpace: "nowrap", color: ok ? C.teal : C.red }}>
      {label}
    </div>
    <Mark type={ok ? 'check' : 'cross'} size={170} x={x} y={1500} delay={delay} />
  </>
);

export const Mistake3: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} to={r(t.door)}>
      <SceneOpener scene="scene_car_shootout" title="3. بَابُ السَّيَّارَةِ" duration={r(t.door)} zoomFrom={1} zoomTo={1.14} shakeAt={r(t.inMovies)}>
        <Flash at={r(t.inMovies)} />
        <Flash at={r(t.inMovies) + 14} length={6} />
        <Chip text="في الأفلام: الرصاص يرتد بشرارات!" icon="none" tone="gold" y={1600} delay={r(t.inMovies)} size={54} />
      </SceneOpener>
    </Beat>

    <Beat from={r(t.door)} to={r(t.engine)}>
      <DoorBeat />
    </Beat>

    <Beat from={r(t.engine)} to={r(t.compare)}>
      <EngineBeat />
    </Beat>

    <Beat from={r(t.compare)} to={END}>
      <FramelessAsset src="assets/props/prop_wheel_rim.png" width={540} x={370} y={800} enter="slide-right" />
      <FramelessAsset src="assets/props/prop_shield_check.png" width={340} x={810} y={800} delay={8} />
      <div style={{ position: 'absolute', left: 538, top: 1270, width: 4, height: 330, background: '#E5E5E5' }} />
      <Side label="باب السيارة" ok={false} x={800} delay={14} />
      <Side label="المحرك / العجلات" ok x={280} delay={24} />
      <BoldArabicTitle main="احْتَمِ بِالفُولَاذِ" highlight="بِالفُولَاذِ" tone="gold" size={120} y={300} />
    </Beat>
  </AbsoluteFill>
);
