import { CSSProperties } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, Tone, TONE } from '../theme';

type Props = {
  /** Small lead-in line above the big line. */
  pre?: string;
  /** The big line (write diacritics in the string). */
  main: string;
  /** Part of `main` that gets the gradient + glow; whole line when omitted. */
  highlight?: string;
  tone?: Tone;
  size?: number;
  preSize?: number;
  /** Text center Y in px. */
  y?: number;
  /** White base text for use over dark images. */
  onDark?: boolean;
  delay?: number;
  /** Extra frames before the big line enters (after the lead-in). */
  mainDelay?: number;
  maxWidth?: number;
  style?: CSSProperties;
};

const Grad: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => (
  <span style={{
    backgroundImage: TONE[tone].grad,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    WebkitBoxDecorationBreak: 'clone',
    // gradient text: drop-shadow is the glow (text-shadow would bleed through the transparent fill)
    filter: `drop-shadow(0 0 22px ${TONE[tone].glow}) drop-shadow(0 4px 2px rgba(0,0,0,0.08))`,
    padding: '0 0.04em',
  }}>{children}</span>
);

export const BoldArabicTitle: React.FC<Props> = ({
  pre, main, highlight, tone = 'gold', size = 130, preSize = 54, y = 360, onDark, delay = 0, mainDelay = 5, maxWidth = 980, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - delay;
  const sPre = spring({ frame: f, fps, config: { damping: 16, stiffness: 160 } });
  const sMain = spring({ frame: f - (pre ? mainDelay : 0), fps, config: { damping: 12, stiffness: 170 } });
  const base = onDark ? '#FFFFFF' : C.ink;

  let body: React.ReactNode = <Grad tone={tone}>{main}</Grad>;
  if (highlight && main.includes(highlight)) {
    const [a, b] = main.split(highlight);
    body = <>{a}<Grad tone={tone}>{highlight}</Grad>{b}</>;
  }

  return (
    <div style={{
      position: 'absolute', left: (1080 - maxWidth) / 2, width: maxWidth, top: y, transform: 'translateY(-50%)',
      direction: 'rtl', textAlign: 'center', fontFamily: FONT, color: base, ...style,
    }}>
      {pre ? (
        <div style={{
          fontSize: preSize, fontWeight: 700, lineHeight: 1.25, marginBottom: preSize * 0.45, opacity: sPre * (onDark ? 1 : 0.88),
          transform: `translateY(${interpolate(sPre, [0, 1], [30, 0])}px)`,
          textShadow: onDark ? '0 3px 14px rgba(0,0,0,0.6)' : undefined,
        }}>{pre}</div>
      ) : null}
      <div style={{
        fontSize: size, fontWeight: 900, lineHeight: 1.05, letterSpacing: 0,
        opacity: interpolate(sMain, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        transform: `translateY(${interpolate(sMain, [0, 1], [60, 0])}px) scale(${interpolate(sMain, [0, 1], [0.85, 1])})`,
        textShadow: onDark ? '0 4px 18px rgba(0,0,0,0.55)' : undefined,
      }}>{body}</div>
    </div>
  );
};
