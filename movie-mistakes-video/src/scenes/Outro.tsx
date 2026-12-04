import { AbsoluteFill } from 'remotion';
import { BoldArabicTitle } from '../components/BoldArabicTitle';
import { Ronin } from '../components/FramelessAsset';
import { Arrow, Chip } from '../components/motion';
import { T } from '../timeline';

export const Outro: React.FC = () => {
  const cta = T.outro.cta - T.outro.start;
  return (
    <AbsoluteFill>
      <Ronin pose={1} enter="slide-up" width={820} x={540} y={1290} />
      <BoldArabicTitle pre="أي خطأ كنت تصدّقه؟" main="اكْتُبْهُ فِي التَّعْلِيقَاتِ" tone="fire" size={132} preSize={64} y={360} mainDelay={cta} />
      <Arrow x={990} y={1150} angle={90} length={260} tone="red" delay={cta + 8} />
      <Chip text="تابعني للجزء الثاني" icon="none" tone="gold" y={1590} delay={cta + 52} size={58} />
    </AbsoluteFill>
  );
};
