// Section 1: the group chat. The receipt photo, the replies that pile up, Thursday's silence, the long press.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { approach, at, chain, clamp, ease, follow, live, logMix, mix, Pointer, PullReveal, settle } from '../../kit';
import { T } from './timeline';
import { ACCENT, Avatar, CARD, GROUND, H, INK, LINE, ME, MUTED, Receipt, TabIcon, W, Who, sans, shadow, Glyph } from './parts';

// ---- layout (world px, before the chat's scroll and scale) ----
const COL_L = 60;
const COL_R = 1020;
const ORIGIN_Y = 1400; // the line the newest message keeps above the input bar
const PHOTO = { x: 420, y: 400, w: 600, h: 780 };
const B1_Y = 1200;
const BUBBLE_H = 98;
const REPLY_Y0 = 1322;
const REPLY_STEP = 160;

type Reply = { f: number; who: Who; text: string };
export const REPLIES: Reply[] = [
  { f: 70, who: 'Rui', text: 'how much is mine?' },
  { f: 92, who: 'Inês', text: 'I only had the fish' },
  { f: 110, who: 'João', text: 'did we split the wine?' },
  { f: 124, who: 'Mariana', text: "I'll sort it later" },
  { f: 134, who: 'Leo', text: 'who paid the taxi??' },
  { f: 141, who: 'Rui', text: 'Sami??' },
  { f: 147, who: 'João', text: 'send me the number' },
  { f: 152, who: 'Inês', text: 'fish only. just saying' },
  { f: 156, who: 'Leo', text: 'later!!' },
  { f: 160, who: 'Mariana', text: 'which dinner was this' },
  { f: 163, who: 'Rui', text: 'the octopus one' },
  { f: 166, who: 'João', text: 'ok' },
  { f: 168, who: 'Leo', text: 'brb' },
];
const replyTop = (i: number) => REPLY_Y0 + i * REPLY_STEP;
const LAST_BOTTOM = replyTop(REPLIES.length - 1) + 38 + BUBBLE_H;
const SEP_Y = LAST_BOTTOM + 150;
const GUYS_Y = SEP_Y + 110;

// the chat's scroll (world px) and scale on a frame
const scrollTargets: [number, number][] = [[0, 0], ...REPLIES.map((r, i): [number, number] => [r.f, Math.max(0, replyTop(i) + 38 + BUBBLE_H - ORIGIN_Y)])];
const PHOTO_SCROLL = PHOTO.y + PHOTO.h / 2 - 830; // the photo centred a hair above the middle
const THU_S = 1.25;
// with scale s about ORIGIN_Y, the bubble's centre lands at screen y 880
const GUYS_SCROLL = GUYS_Y + BUBBLE_H / 2 - ORIGIN_Y - (880 - ORIGIN_Y) / THU_S;
export const chatCam = (f: number) => {
  // 1) replies: the newest stays above the input bar; the camera pulls back as the count grows
  let scroll = follow(f, scrollTargets, 3.2);
  let s = logMix(settle(f, 128, 9), 1, 0.66);
  // 2) Thursday: the whole chat travels up, back to full size
  const atThu = follow(T.thursday, scrollTargets, 3.2);
  if (f >= T.thursday) {
    scroll = chain(f, [[T.thursday, atThu], [T.thursday + 20, GUYS_SCROLL]]);
    s = logMix(at(f, T.thursday, 20, ease.inOut), logMix(settle(T.thursday, 128, 9), 1, 0.66), THU_S);
  }
  // 3) back down to the receipt photo: a scroll with a reader, it stops on the photo
  if (f >= T.scrollBack) {
    scroll = chain(f, [[T.scrollBack, GUYS_SCROLL], [T.scrollBack + 22, PHOTO_SCROLL]]);
    s = logMix(at(f, T.scrollBack, 22, ease.inOut), THU_S, 1);
  }
  return { scroll, s };
};
const toScreenY = (wy: number, cam: { scroll: number; s: number }) => ORIGIN_Y + (wy - cam.scroll - ORIGIN_Y) * cam.s;
const toScreenX = (wx: number, cam: { s: number }) => W / 2 + (wx - W / 2) * cam.s;

// ---- parts ----
const Bubble: React.FC<{ me?: boolean; text: string; f0: number; f: number; maxW?: number }> = ({ me, text, f0, f }) => {
  const p = approach(f, f0, 3.5);
  if (f < f0) return null;
  return (
    <div
      style={{
        display: 'inline-block',
        padding: '24px 34px',
        borderRadius: 40,
        borderBottomRightRadius: me ? 14 : 40,
        borderBottomLeftRadius: me ? 40 : 14,
        background: me ? ME : CARD,
        color: me ? '#FFFFFF' : INK,
        fontFamily: sans,
        fontSize: 40,
        lineHeight: '50px',
        fontWeight: 450,
        letterSpacing: '-0.005em',
        whiteSpace: 'nowrap',
        boxShadow: me ? 'none' : shadow(1),
        transformOrigin: me ? '100% 100%' : '0% 100%',
        transform: `translateY(${mix(p, 34, 0)}px) scale(${mix(p, 0.9, 1)})`,
      }}
    >
      {text}
    </div>
  );
};

const ReplyRow: React.FC<{ r: Reply; i: number; f: number }> = ({ r, i, f }) => {
  if (f < r.f) return null;
  const p = approach(f, r.f, 3.5);
  return (
    <div style={{ position: 'absolute', left: COL_L, top: replyTop(i), display: 'flex', alignItems: 'flex-end', gap: 18 }}>
      <div style={{ transform: `scale(${mix(p, 0.6, 1)})`, transformOrigin: '50% 100%' }}>
        <Avatar who={r.who} size={60} />
      </div>
      <div>
        <div style={{ fontFamily: sans, fontSize: 28, color: MUTED, fontWeight: 500, margin: '0 0 8px 14px', transform: `translateY(${mix(p, 20, 0)}px)` }}>{r.who}</div>
        <Bubble text={r.text} f0={r.f} f={f} />
      </div>
    </div>
  );
};

// the photo as Sami took it: the receipt on a grey café table
export const ReceiptPhoto: React.FC<{ w: number; h: number; lift?: number }> = ({ w, h, lift = 0 }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 38,
      borderBottomRightRadius: 14,
      overflow: 'hidden',
      position: 'relative',
      background: '#D9DCE3',
      boxShadow: lift > 0 ? shadow(2 + lift * 4) : shadow(1),
    }}
  >
    {/* the table: a matte grey stone with one soft light from the top left */}
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #E3E6EC 0%, #D3D7DF 60%, #C9CDD6 100%)' }} />
    <div style={{ position: 'absolute', left: w * 0.15, top: h * 0.06, transform: 'rotate(-4deg)', filter: 'drop-shadow(0 10px 14px rgba(30,36,60,0.16)) drop-shadow(0 2px 3px rgba(30,36,60,0.18))' }}>
      <Receipt w={w * 0.7} />
    </div>
    <div style={{ position: 'absolute', right: 22, bottom: 18, fontFamily: sans, fontSize: 24, fontWeight: 500, color: '#FFFFFF', textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}>21:52</div>
  </div>
);

export const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: -200, top: -600, width: W + 400, height: 970, background: GROUND, borderBottom: `2px solid ${LINE}` }}>
    <div style={{ position: 'absolute', left: 200, top: 600, width: W, height: 370 }}>
    <div style={{ position: 'absolute', left: 52, top: 262, display: 'flex', alignItems: 'center', gap: 22 }}>
      <Glyph name="ChevronLeft" size={52} color={INK} stroke={2.4} />
      <div style={{ position: 'relative', width: 120, height: 84 }}>
        <Avatar who="Inês" size={64} style={{ position: 'absolute', left: 0, top: 0 }} />
        <Avatar who="Rui" size={64} style={{ position: 'absolute', left: 50, top: 18 }} />
      </div>
      <div>
        <div style={{ fontFamily: sans, fontSize: 44, fontWeight: 620, color: INK, letterSpacing: '-0.015em' }}>Lisbon crew</div>
        <div style={{ fontFamily: sans, fontSize: 28, fontWeight: 450, color: MUTED, marginTop: 4 }}>Sami, Inês, Rui, Mariana, João, Leo</div>
      </div>
    </div>
    </div>
  </div>
);

export const InputBar: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: 'absolute', left: -200, top: 1424, width: W + 400, height: H - 1424 + 600, background: GROUND }}>
    <div style={{ position: 'absolute', left: 200, top: 0, width: W, height: '100%' }}>
    <div style={{ position: 'absolute', left: COL_L, top: 16, width: COL_R - COL_L, height: 96, borderRadius: 48, background: CARD, boxShadow: shadow(1), display: 'flex', alignItems: 'center', padding: '0 30px', gap: 22, boxSizing: 'border-box' }}>
      <Glyph name="Plus" size={44} color={MUTED} />
      <div style={{ flex: 1, fontFamily: sans, fontSize: 36, color: '#9A9FB1', fontWeight: 450 }}>Message</div>
      <Glyph name="Mic" size={42} color={MUTED} />
    </div>
    {void f}
    </div>
  </div>
);

// ---- the chat world ----
const ChatWorld: React.FC<{ f: number }> = ({ f }) => {
  const press = at(f, T.press + 6, 10, ease.out) * (1 - at(f, T.menu + 2, 10));
  return (
    <>
      {/* the photo and Sami's first message */}
      <div style={{ position: 'absolute', left: PHOTO.x, top: PHOTO.y, transformOrigin: '50% 50%', transform: `scale(${1 - 0.025 * at(f, T.press, 5) + 0.035 * press})` }}>
        <ReceiptPhoto w={PHOTO.w} h={PHOTO.h} lift={press} />
      </div>
      <div style={{ position: 'absolute', right: W - COL_R, top: B1_Y }}>
        <Bubble me text="Dinner was €253.80, split it?" f0={-30} f={f} />
      </div>
      {REPLIES.map((r, i) => (
        <ReplyRow key={i} r={r} i={i} f={f} />
      ))}
      {/* Thursday */}
      {f >= T.thursday - 4 && (
        <>
          <div style={{ position: 'absolute', left: 0, width: W, top: SEP_Y, display: 'flex', justifyContent: 'center' }}>
            <div style={{ padding: '12px 30px', borderRadius: 30, background: '#E6E8EE', fontFamily: sans, fontSize: 30, fontWeight: 550, color: MUTED }}>Thursday</div>
          </div>
          <div style={{ position: 'absolute', right: W - COL_R, top: GUYS_Y }}>
            <Bubble me text="guys?" f0={T.thursday + 10} f={f} />
          </div>
          {f >= T.thursday + 22 && (
            <div style={{ position: 'absolute', right: W - COL_R, top: GUYS_Y + BUBBLE_H + 16, display: 'flex', alignItems: 'center', gap: 12, fontFamily: sans, fontSize: 28, fontWeight: 500, color: MUTED }}>
              <span>Seen by 5</span>
              <div style={{ display: 'flex' }}>
                {(['Inês', 'Rui', 'Mariana', 'João', 'Leo'] as Who[]).map((w, k) => (
                  <Avatar key={w} who={w} size={34} style={{ marginLeft: k ? -8 : 0, fontSize: 15, transform: `scale(${approach(f, T.thursday + 22 + k * 3, 3)})` }} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

// the long-press menu that springs from the photo
export const MENU = { x: 380, y: 1010, w: 640, row: 92 };
export const SPLIT_ROW = { x: MENU.x + MENU.w / 2, y: MENU.y + 16 + 3 * MENU.row + MENU.row / 2, w: MENU.w - 32, h: MENU.row };
const Menu: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.menu) return null;
  const p = approach(f, T.menu, 3.2);
  const hl = at(f, T.tap, 3, ease.out);
  const rows: { icon: string; label: string; tab?: boolean }[] = [
    { icon: 'Reply', label: 'Reply' },
    { icon: 'Forward', label: 'Forward' },
    { icon: 'Download', label: 'Save photo' },
    { icon: '', label: 'Split with Tab', tab: true },
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: MENU.x,
        top: MENU.y,
        width: MENU.w,
        padding: 16,
        boxSizing: 'border-box',
        borderRadius: 36,
        background: 'rgba(255,255,255,0.97)',
        boxShadow: shadow(6),
        transformOrigin: '60% 0%',
        transform: `translateY(${mix(p, -40, 0)}px) scale(${mix(p, 0.82, 1)})`,
        opacity: clamp(p * 3),
      }}
    >
      {rows.map((r, i) => (
        <div
          key={r.label}
          style={{
            height: MENU.row,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            padding: '0 24px',
            borderRadius: 24,
            borderTop: i ? `2px solid ${LINE}` : 'none',
            background: r.tab ? `rgba(43,71,217,${0.1 * hl})` : 'transparent',
            fontFamily: sans,
            fontSize: 38,
            fontWeight: r.tab ? 600 : 470,
            color: r.tab ? ACCENT : INK,
          }}
        >
          {r.tab ? <TabIcon size={52} /> : <div style={{ width: 52, display: 'flex', justifyContent: 'center' }}><Glyph name={r.icon} size={40} color={INK} /></div>}
          <span>{r.label}</span>
        </div>
      ))}
    </div>
  );
};

// a long press: a ring that closes round the finger
const LongPress: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.press || f > T.menu + 6) return null;
  const p = at(f, T.press, T.menu - T.press, ease.inOut);
  const gone = at(f, T.menu, 6);
  const r = 70;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: 'absolute', left: PRESS_PT.x - r - 10, top: PRESS_PT.y - r - 10, opacity: 1 - gone }}>
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={10} />
      <circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={ACCENT} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${r + 10} ${r + 10})`} strokeLinecap="round" />
    </svg>
  );
};
const PRESS_PT = { x: 700, y: 760 };

export const ChatScene: React.FC = () => {
  const f = useCurrentFrame();
  const cam = chatCam(f);
  // motion blur from the scroll's own speed
  const prev = chatCam(f - 1);
  const v = Math.abs(toScreenY(0, cam) - toScreenY(0, prev));
  const blur = Math.min(16, Math.max(0, (v - 18) * 0.08));
  const idle = live(f, { drift: 2, push: 0.004, roll: 0, seed: 3, start: T.thursday + 20 });
  const base = live(f, { drift: 2.5, push: 0, roll: 0, seed: 9 });
  const held = f >= T.thursday + 20 && f < T.scrollBack ? { x: idle.x + base.x, y: idle.y + base.y, scale: idle.scale } : { x: base.x, y: base.y, scale: 1 };
  const world = (
    <AbsoluteFill style={{ background: GROUND }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${W / 2}px ${ORIGIN_Y}px`,
          transform: `translate(${held.x - Math.max(0, cam.s - 1) * 600}px, ${held.y}px) scale(${cam.s * held.scale}) translateY(${-cam.scroll}px)`,
          filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}
      >
        <ChatWorld f={f} />
      </AbsoluteFill>
      <Header />
      <InputBar f={f} />
      <LongPress f={f} />
      <Menu f={f} />
      <Pointer touch size={92} keys={[{ f: T.press - 12, x: 960, y: 1300 }, { f: T.press, x: PRESS_PT.x, y: PRESS_PT.y }, { f: T.tap - 5, x: PRESS_PT.x + 6, y: PRESS_PT.y + 6 }, { f: T.tap, x: SPLIT_ROW.x - 40, y: SPLIT_ROW.y }]} clicks={[T.press, T.tap]} start={T.press - 12} exitAt={T.tap + 4} color={INK} ring={ACCENT} />
    </AbsoluteFill>
  );
  void toScreenX;
  // the opening: a macro on the printed total, pulled back hard to the chat
  return (
    <PullReveal at={T.pull} from={2.4} fx={TOTAL_PT.x} fy={TOTAL_PT.y} settle={0.03} settleDur={90}>
      {world}
    </PullReveal>
  );
};
// where the printed total sits on screen at the start (the receipt inside the photo, rotated -4 deg)
const TOTAL_PT = { x: 720, y: 785 };
