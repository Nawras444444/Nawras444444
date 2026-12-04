import { AbsoluteFill, Sequence } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { FramelessAsset } from '../components/FramelessAsset';
import { useScreenShake } from '../components/StampBadge';

/** A beat: [from, to) in frames relative to the parent section. */
export const Beat: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={to - from}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

/** Section opener: number + title over a full-width, frameless scene that melts into the white page. */
export const SceneOpener: React.FC<{
  scene: string; title: string; duration: number; zoomFrom?: number; zoomTo?: number; shakeAt?: number; children?: React.ReactNode;
}> = ({ scene, title, duration, zoomFrom = 1, zoomTo = 1.15, shakeAt, children }) => {
  const shake = useScreenShake(shakeAt ?? -999, 16, 14);
  return (
    <AbsoluteFill style={{ transform: shake }}>
      <FramelessAsset src={`assets/scenes/${scene}.png`} width={1080} y={1190} enter="fade"
        zoomFrom={zoomFrom} zoomTo={zoomTo} zoomDuration={duration} softEdgeMask={{ top: 16, bottom: 20 }} />
      {title ? <BoldArabicTitle main={title} tone="gold" size={112} y={300} /> : null}
      {children}
    </AbsoluteFill>
  );
};
