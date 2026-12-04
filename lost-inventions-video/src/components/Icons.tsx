import { C, CAIRO } from "../theme";

// Flat comic icons drawn in SVG (ink outline, brand colors).
type P = { size?: number; style?: React.CSSProperties };
const svg = (size: number, style: React.CSSProperties | undefined, children: React.ReactNode, vb = "0 0 100 100") => (
  <svg width={size} height={size} viewBox={vb} style={{ overflow: "visible", ...style }}>
    {children}
  </svg>
);
const ink = { stroke: C.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const WaterDrop: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <>
    <path d="M50 6 C66 32 82 50 82 66 A32 32 0 0 1 18 66 C18 50 34 32 50 6 Z" fill="#5EC3E6" {...ink} />
    <path d="M34 64 A16 16 0 0 0 46 82" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </>);

export const Fire: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <>
    <path d="M50 4 C58 24 80 34 80 62 A30 30 0 0 1 20 62 C20 46 30 38 34 26 C38 38 44 40 46 44 C50 30 46 16 50 4 Z" fill={C.orange} {...ink} />
    <path d="M50 46 C56 58 66 62 66 74 A16 16 0 0 1 34 74 C34 64 44 60 50 46 Z" fill={C.ochre} {...ink} strokeWidth={4} />
  </>);

export const ArrowLeft: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <path d="M92 40 L44 40 L44 22 L8 50 L44 78 L44 60 L92 60 Z" fill={C.ink} {...ink} />);

export const ArrowDown: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <path d="M40 6 L60 6 L60 52 L80 52 L50 94 L20 52 L40 52 Z" fill={C.red} {...ink} />);

export const Eclipse: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <>
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={50} y1={4} x2={50} y2={16} {...ink} stroke={C.ochre} strokeWidth={6} transform={`rotate(${i * 30} 50 50)`} />
    ))}
    <circle cx={50} cy={50} r={30} fill={C.ochre} {...ink} />
    <circle cx={60} cy={44} r={27} fill={C.ink} />
  </>);

export const Planet: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <>
    <circle cx={50} cy={50} r={26} fill={C.orange} {...ink} />
    <ellipse cx={50} cy={52} rx={46} ry={13} fill="none" {...ink} stroke={C.ink} transform="rotate(-18 50 50)" />
    <circle cx={86} cy={18} r={6} fill={C.teal} {...ink} strokeWidth={3} />
  </>);

export const Orbit: React.FC<P> = ({ size = 120, style }) =>
  svg(size, style, <>
    <ellipse cx={50} cy={50} rx={44} ry={26} fill="none" {...ink} strokeDasharray="8 7" />
    <circle cx={50} cy={50} r={14} fill={C.ochre} {...ink} />
    <circle cx={92} cy={46} r={8} fill={C.teal} {...ink} strokeWidth={3} />
  </>);

export const Hammer: React.FC<P> = ({ size = 160, style }) =>
  svg(size, style, <>
    <rect x={44} y={30} width={12} height={66} rx={4} fill="#9A5B2E" {...ink} />
    <path d="M18 12 L76 12 L86 22 L86 34 L18 34 Z" fill="#8C8C8C" {...ink} />
  </>);

export const Coin: React.FC<P & { metal: "gold" | "silver"; label: string }> = ({ size = 150, style, metal, label }) =>
  svg(size, style, <>
    <circle cx={50} cy={50} r={44} fill={metal === "gold" ? C.ochre : "#C9CED6"} {...ink} />
    <circle cx={50} cy={50} r={33} fill="none" {...ink} strokeWidth={3} strokeDasharray="4 4" />
    <text x={50} y={60} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.ink} style={{ fontFamily: CAIRO }}>
      {label}
    </text>
  </>);
