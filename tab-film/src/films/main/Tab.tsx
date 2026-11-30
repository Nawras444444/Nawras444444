// Section 2: inside Tab. The receipt is read line by line, becomes the split card, faces are tapped onto items,
// Inês's share opens giant, and one press sends the requests.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ActionMorph, accel, approach, at, chain, clamp, ease, follow, lookLight, mix, Odometer, Pointer, settle, live } from '../../kit';
import { T } from './timeline';
import { ACCENT, ACCENT_SOFT, Avatar, CARD, FRIENDS, GROUND, H, INK, ITEMS, LINE, MUTED, PEOPLE, Receipt, receiptHeight, receiptRowY, SHARES, W, WINE, Who, eur, sans, shadow, Glyph } from './parts';

// ---- layout ----
export const RC_W = 660; // the receipt while it is read
export const RC = { x: (W - RC_W) / 2, y: 392, w: RC_W, h: receiptHeight(RC_W) };
export const CARD_BOX = { x: 50, y: 360, w: 980, h: 1150 };
export const THUMB = { x: 92, y: 392, w: 80 };
export const THUMB_H = receiptHeight(THUMB.w);
const DOCK_Y = 540; // avatars' top
const AV = 92;
const ORDER: Who[] = ['Sami', 'Inês', 'Rui', 'Mariana', 'João', 'Leo'];
export const avX = (i: number) => 92 + 74.5 + 149 * i; // centre x
const ROW0 = 742;
const ROW_H = 66;
const rowY = (i: number) => ROW0 + i * ROW_H;
export const PILL = { x: 92, y: 1418, w: 896, h: 86 };

// the read: the scan band reaches item i on this frame
const SCAN_DUR = 54;
const bandY = (f: number) => mix(at(f, T.scan, SCAN_DUR, ease.inOut), RC.y, RC.y + RC.h);
const itemReadAt = (i: number) => {
  // invert bandY numerically: first frame the band is past the row's middle
  const r = receiptRowY(RC_W, 4 + i);
  const target = RC.y + r.y + r.h * 0.6;
  for (let f = T.scan; f < T.scan + SCAN_DUR + 2; f++) if (bandY(f) >= target) return f;
  return T.scan + SCAN_DUR;
};
// rows of the card build on a compressing cadence after the receipt has landed in the header
const CADENCE = [0, 9, 18, 27, 34, 39, 43, 46, 49, 52];
const rowAt = (i: number) => T.toCard + 11 + CADENCE[i];

const ReadBand: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.scan - 2 || f > T.scan + SCAN_DUR + 6) return null;
  const y = bandY(f);
  const gone = at(f, T.scan + SCAN_DUR, 6);
  return (
    <div style={{ position: 'absolute', left: RC.x - 24, width: RC.w + 48, top: y - 120, height: 124, opacity: 1 - gone, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(43,71,217,0) 0%, rgba(43,71,217,0.10) 100%)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, borderRadius: 3, background: ACCENT, boxShadow: `0 0 18px rgba(43,71,217,0.45)` }} />
    </div>
  );
};

const TopBar: React.FC<{ f: number }> = ({ f }) => {
  const found = f >= T.scan + SCAN_DUR + 2;
  const p = approach(f, T.scan + SCAN_DUR + 2, 3);
  return (
    <div style={{ position: 'absolute', left: 0, top: 236, width: W, height: 100 }}>
      <div style={{ position: 'absolute', left: 52, top: 26, display: 'flex', alignItems: 'center', gap: 8, fontFamily: sans, fontSize: 34, color: ACCENT, fontWeight: 500 }}>
        <Glyph name="ChevronLeft" size={46} color={ACCENT} stroke={2.4} />
        Chat
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontFamily: sans, fontSize: 40, fontWeight: 620, color: INK, letterSpacing: '-0.01em', overflow: 'hidden', height: 56 }}>
        {!found ? (
          <span>Reading receipt</span>
        ) : (
          <span style={{ display: 'inline-block', transform: `translateY(${mix(p, 40, 0)}px)` }}>Split receipt</span>
        )}
      </div>
    </div>
  );
};

// the stack of faces on a row
const RowStack: React.FC<{ who: Who[]; f: number; from: number; size?: number }> = ({ who, f, from, size = 42 }) => (
  <div style={{ display: 'flex', alignItems: 'center' }}>
    {who.slice(0, 3).map((w, k) => {
      const p = approach(f, from + k * 2, 2.6);
      return <Avatar key={w} who={w} size={size} ringW={0} style={{ marginLeft: k ? -12 : 0, fontSize: size * 0.44, transform: `scale(${mix(clamp(p), 0.3, 1)})`, opacity: f < from + k * 2 ? 0 : 1, boxShadow: `0 0 0 3px ${CARD}` }} />;
    })}
    {who.length > 3 && f >= from + 6 && <span style={{ fontFamily: sans, fontSize: 26, fontWeight: 600, color: MUTED, marginLeft: 8 }}>+{who.length - 3}</span>}
  </div>
);

const wineTaps: { who: Who; f: number }[] = [
  { who: 'Inês', f: T.tapI },
  { who: 'Rui', f: T.tapR },
  { who: 'João', f: T.tapJ },
];
const waveAt = (i: number) => T.tapRest + 6 + Math.round(Math.pow(Math.abs(i - WINE), 0.8) * 3);

const SplitCard: React.FC<{ f: number }> = ({ f }) => {
  const arrive = settle(f, T.toCard - 4, 6);
  const wineSel = at(f, T.tapWine, 4) * (1 - at(f, T.tapRest, 8));
  // the card grows with its rows: never an empty slab waiting to be filled
  const hTargets: [number, number][] = [[T.toCard - 4, ROW0 - CARD_BOX.y + 10], ...ITEMS.map((_, i): [number, number] => [rowAt(i) - 1, ROW0 - CARD_BOX.y + (i + 1) * ROW_H + 24]), [rowAt(9) + 3, CARD_BOX.h]];
  const ch = follow(f, hTargets, 2.5);
  return (
    <div style={{ position: 'absolute', left: CARD_BOX.x, top: CARD_BOX.y, width: CARD_BOX.w, height: ch, overflow: 'hidden', borderRadius: 44, background: CARD, boxShadow: shadow(3), transform: `translateY(${mix(arrive, 260, 0)}px)`, opacity: clamp(arrive * 4) }}>
      {/* header: the receipt lives here as a thumbnail (drawn by the scene) */}
      <div style={{ position: 'absolute', left: THUMB.x - CARD_BOX.x + THUMB.w + 30, top: 46, fontFamily: sans, opacity: f < T.toCard + 12 ? 0 : 1, transform: `translateX(${mix(approach(f, T.toCard + 12, 3.5), -30, 0)}px)` }}>
        <div style={{ fontSize: 46, fontWeight: 640, color: INK, letterSpacing: '-0.015em' }}>Tasca do Sol</div>
        <div style={{ fontSize: 32, fontWeight: 460, color: MUTED, marginTop: 6 }}>10 items · €253.80 · 6 people</div>
      </div>
      {/* the dock of faces */}
      {ORDER.map((w, i) => {
        const tap = wineTaps.find((t) => t.who === w);
        const ring = tap ? at(f, tap.f, 3) * (1 - at(f, T.tapRest + 2, 8)) : 0;
        const dip = tap ? at(f, tap.f - 1, 2) - at(f, tap.f + 1, 6) : 0;
        const inesFocus = w === 'Inês' ? at(f, T.tapInes - 1, 2) - at(f, T.tapInes + 1, 6) : 0;
        const p = approach(f, T.toCard + 4 + i * 2, 3);
        return (
          <div key={w} style={{ position: 'absolute', left: avX(i) - CARD_BOX.x - 70, top: DOCK_Y - CARD_BOX.y, width: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${mix(p, 30, 0)}px)`, opacity: clamp(p * 3) }}>
            <div style={{ transform: `scale(${1 - 0.06 * (dip + inesFocus)})` }}>
              <Avatar who={w} size={AV} ring={ring > 0.05 ? `rgba(43,71,217,${ring})` : undefined} ringW={4} />
            </div>
            <div style={{ marginTop: 10, fontFamily: sans, fontSize: 28, fontWeight: 520, color: INK }}>{w}</div>
            <div style={{ marginTop: 2, fontFamily: sans, fontSize: 30, fontWeight: 560, color: f >= T.shares ? INK : '#A6ABBB', fontVariantNumeric: 'tabular-nums', height: 38 }}>
              {f >= T.shares ? <Odometer value={SHARES[w]} from={0} start={T.shares + i} dur={22} decimals={2} prefix="€" /> : '·'}
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 42, right: 42, top: ROW0 - CARD_BOX.y - 10, borderTop: `2px solid ${LINE}` }} />
      {/* the items */}
      {ITEMS.map((it, i) => {
        const a = rowAt(i);
        if (f < a) return null;
        const p = approach(f, a, 3);
        const isWine = i === WINE;
        const sel = isWine ? wineSel : 0;
        const who: Who[] = isWine ? wineTaps.filter((t) => f >= t.f).map((t) => t.who) : f >= waveAt(i) ? ORDER : [];
        const stackFrom = isWine ? 0 : waveAt(i);
        return (
          <div
            key={it.name}
            style={{
              position: 'absolute',
              left: 22,
              right: 22,
              top: rowY(i) - CARD_BOX.y,
              height: ROW_H,
              borderRadius: 20,
              background: sel > 0 ? `rgba(43,71,217,${0.09 * sel})` : 'transparent',
              display: 'flex',
              alignItems: 'center',
              padding: '0 20px',
              fontFamily: sans,
              fontSize: 36,
              color: INK,
              transform: `translateY(${mix(p, 26, 0)}px)`,
            }}
          >
            <span style={{ width: 62, color: '#9AA0B2', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{it.q}×</span>
            <span style={{ flex: 1, fontWeight: 480, whiteSpace: 'nowrap' }}>{it.name}</span>
            <div style={{ width: 200, display: 'flex', justifyContent: 'flex-end', marginRight: 24 }}>
              {isWine ? (
                wineTaps.map((t, k) =>
                  f >= t.f ? <Avatar key={t.who} who={t.who} size={42} ringW={0} style={{ marginLeft: k ? -12 : 0, fontSize: 18, transform: `scale(${mix(approach(f, t.f, 2.4), 0.3, 1)})`, boxShadow: `0 0 0 3px ${CARD}` }} /> : null,
                )
              ) : who.length ? (
                <RowStack who={who} f={f} from={stackFrom} />
              ) : null}
            </div>
            <span style={{ width: 120, textAlign: 'right', fontWeight: 520, fontVariantNumeric: 'tabular-nums' }}>{it.amt.toFixed(2)}</span>
          </div>
        );
      })}
    </div>
  );
};

// the button under the card: "Split the rest evenly" until it is pressed, then the send action
const RestPill: React.FC<{ f: number }> = ({ f }) => {
  const a = rowAt(9) + 4;
  if (f < a || f >= SEND_AT - 12) return null;
  const p = approach(f, a, 3);
  const dip = at(f, T.tapRest - 1, 2) - at(f, T.tapRest + 1, 7);
  const done = at(f, T.tapRest, 6);
  return (
    <div
      style={{
        position: 'absolute',
        left: PILL.x,
        top: PILL.y,
        width: PILL.w,
        height: PILL.h,
        borderRadius: PILL.h / 2,
        background: ACCENT_SOFT,
        color: ACCENT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        fontFamily: sans,
        fontSize: 34,
        fontWeight: 600,
        transform: `translateY(${mix(p, 24, 0)}px) scale(${1 - 0.04 * dip})`,
        opacity: clamp(p * 3),
      }}
    >
      {done < 1 ? <Glyph name="Users" size={38} color={ACCENT} stroke={2.2} /> : <Glyph name="Check" size={38} color={ACCENT} stroke={2.4} />}
      {done < 1 ? 'Split the rest evenly' : 'Split evenly'}
    </div>
  );
};
const SEND_AT = T.send - 20; // ActionMorph's `at` (press lands at at + 20)

// Inês's share, opened from her face: the result seen big once
const InesSheet: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.tapInes + 1 || f > T.inesBack + 14) return null;
  const cx = avX(1);
  const cy = DOCK_Y + AV / 2;
  const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
  const open = at(f, T.tapInes + 1, 12, ease.expoOut);
  const close = at(f, T.inesBack, 12, ease.expoInOut);
  const r = mix(open, AV / 2, R) * (1 - close) + (AV / 2) * close;
  const inner = mix(open, 0.6, 1) * mix(close, 1, 0.5);
  const rise = approach(f, T.tapInes + 6, 4);
  const creep = 1 + 0.03 * at(f, T.tapInes + 10, 70, ease.out);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${cx}px ${cy}px)` }}>
      <AbsoluteFill style={{ background: CARD }} />
      <AbsoluteFill style={{ transformOrigin: `${cx}px ${cy}px`, transform: `scale(${inner})` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${creep})`, transformOrigin: '50% 60%' }}>
          <Avatar who="Inês" size={170} />
          <div style={{ marginTop: 26, fontFamily: sans, fontSize: 60, fontWeight: 600, color: INK, letterSpacing: '-0.015em' }}>Inês</div>
          <div style={{ marginTop: 40, fontFamily: sans, fontSize: 250, fontWeight: 620, color: INK, letterSpacing: '-0.045em', lineHeight: 1, fontVariantNumeric: 'tabular-nums', transform: `translateY(${mix(rise, 40, 0)}px)` }}>€38.90</div>
          <div style={{ marginTop: 70, width: 820, fontFamily: sans, fontSize: 36, color: INK, transform: `translateY(${mix(approach(f, T.tapInes + 12, 4), 30, 0)}px)`, opacity: f >= T.tapInes + 12 ? 1 : 0 }}>
            {[
              ['Bacalhau à Brás', '18.50'],
              ['Her part of the rest', '20.40'],
            ].map(([a, b], k) => (
              <div key={a} style={{ display: 'flex', justifyContent: 'space-between', padding: '22px 6px', borderTop: k ? `2px solid ${LINE}` : 'none' }}>
                <span style={{ fontWeight: 480 }}>{a}</span>
                <span style={{ fontWeight: 520, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The receipt's box on a frame: large while it is read, then in the card's header, then large again for the tear. */
export const receiptBox = (f: number) => {
  const toThumb = settle(f, T.toCard, 5);
  const back = at(f, T.send + 26, 16, ease.expoInOut);
  const big = { x: RC.x, y: RC.y, w: RC.w };
  const thumb = { x: THUMB.x, y: THUMB.y, w: THUMB.w };
  const tear = TEAR;
  let b = big;
  if (f >= T.toCard) b = { x: mix(toThumb, big.x, thumb.x), y: mix(toThumb, big.y, thumb.y), w: Math.exp(mix(toThumb, Math.log(big.w), Math.log(thumb.w))) };
  if (f >= T.send + 26) b = { x: mix(back, thumb.x, tear.x), y: mix(back, thumb.y, tear.y), w: Math.exp(mix(back, Math.log(thumb.w), Math.log(tear.w))) };
  return b;
};
export const TEAR_W = 600;
export const TEAR = { x: (W - TEAR_W) / 2, y: 420, w: TEAR_W };

// the camera of the Tab section: it rides the scan band down the receipt, pulls back for the card, goes to the taps,
// and is back at rest when the receipt is handed to the tear
const tabCam = (f: number) => {
  const z = chain(f, [
    [T.iris, 1],
    [T.scan, 1.02],
    [T.scan + SCAN_DUR, 1.12],
    [T.toCard + 22, 1],
    [T.tapWine - 6, 1.035],
    [T.tapJ + 6, 1.045],
    [T.tapRest - 4, 1.01],
    [T.tapInes, 1.03],
    [T.send - 8, 1.02],
    [T.send + 10, 1.045],
    [T.send + 30, 1],
  ]);
  const fy = chain(f, [
    [T.iris, 900],
    [T.scan, 640],
    [T.scan + SCAN_DUR, 1300],
    [T.toCard + 22, 960],
    [T.tapWine - 6, 860],
    [T.tapJ + 6, 820],
    [T.tapRest - 4, 1150],
    [T.tapInes, 900],
    [T.send - 8, 1200],
    [T.send + 10, 1420],
    [T.send + 30, 960],
  ]);
  return { z, fy };
};

export const TabScene: React.FC = () => {
  const f = useCurrentFrame();
  const L = lookLight(ACCENT, GROUND);
  const rb = receiptBox(f);
  const s = rb.w / RC_W;
  const leave = accel(f, T.send + 24, 14); // the card falls away as the receipt grows back
  const idle = f < T.toCard ? live(f, { drift: 1.5, push: 0.003, roll: 0, seed: 5, start: T.iris }) : { x: 0, y: 0, scale: 1 };
  const read = (i: number) => at(f, itemReadAt(i), 6, ease.inOut);
  const cam = tabCam(f);
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      <AbsoluteFill style={{ transformOrigin: `${W / 2}px ${cam.fy}px`, transform: `scale(${cam.z})` }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${leave * 2300}px)`, filter: leave > 0.15 ? `blur(${Math.min(14, leave * 18)}px)` : undefined }}>
        <TopBar f={f} />
        {f >= T.toCard - 4 && <SplitCard f={f} />}
        <RestPill f={f} />
        <ActionMorph L={L} label="Send 5 requests" working="Sending" doneLabel="" at={SEND_AT} pressAt={20} dur={18} x={W / 2} y={PILL.y + PILL.h / 2} w={PILL.w} trackW={PILL.w} size={32} />
      </div>
      {/* the receipt: one object through the whole section */}
      <div style={{ position: 'absolute', left: rb.x, top: rb.y, width: RC_W, transformOrigin: '0 0', transform: `translate(${idle.x}px, ${idle.y}px) scale(${s * idle.scale})`, filter: `drop-shadow(0 ${mix(s, 4, 18)}px ${mix(s, 8, 30)}px rgba(30,36,70,0.14)) drop-shadow(0 2px 3px rgba(30,36,70,0.12))` }}>
        <Receipt w={RC_W} flat lineMark={(i) => read(i) * (1 - at(f, T.toCard, 4))} />
      </div>
      <ReadBand f={f} />
      <Pointer
        touch
        size={92}
        keys={[
          { f: T.tapWine - 12, x: 980, y: 1600 },
          { f: T.tapWine, x: 430, y: rowY(WINE) + ROW_H / 2 },
          { f: T.tapI, x: avX(1), y: DOCK_Y + AV / 2 },
          { f: T.tapR, x: avX(2), y: DOCK_Y + AV / 2 },
          { f: T.tapJ, x: avX(4), y: DOCK_Y + AV / 2 },
          { f: T.tapRest, x: W / 2 + 60, y: PILL.y + PILL.h / 2 },
          { f: T.tapInes, x: avX(1), y: DOCK_Y + AV / 2 },
          { f: T.inesBack + 4, x: avX(1) + 40, y: DOCK_Y + 300 },
          { f: T.send, x: W / 2 + 40, y: PILL.y + PILL.h / 2 },
        ]}
        clicks={[T.tapWine, T.tapI, T.tapR, T.tapJ, T.tapRest, T.tapInes, T.send]}
        start={T.tapWine - 12}
        exitAt={T.send + 8}
        color={INK}
        ring={ACCENT}
      />
      </AbsoluteFill>
      <InesSheet f={f} />
    </AbsoluteFill>
  );
};
void FRIENDS;
void PEOPLE;
void eur;
