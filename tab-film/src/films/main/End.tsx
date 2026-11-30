// Section 3: the receipt tears into five shares that become the chat card's rows; they get paid; "Settled";
// the claim; the mark (the receipt torn in two).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { accel, approach, at, clamp, ease, live, LockupType, mix, Odometer, settle } from '../../kit';
import { T } from './timeline';
import { Header, InputBar } from './Chat';
import { receiptBox, TEAR, TEAR_W } from './Tab';
import { ACCENT, ACCENT_SOFT, Avatar, CARD, FRIENDS, GROUND, INK, LINE, MUTED, OWED, Receipt, receiptHeight, SHARES, TabIcon, W, Who, eur, sans, shadow, Glyph } from './parts';

// ---- the tear ----
const TEAR_H = receiptHeight(TEAR_W);
const N = 5;
const SH = TEAR_H / N;
const TOOTH = TEAR_W * 0.035;
const ROT = [-2.6, 1.9, -1.3, 2.3, -1.7];
// a strip of the receipt: band i, with zigzag edges where it was torn
const stripPoly = (i: number, w: number, h: number) => {
  const n = Math.round(w / TOOTH);
  const step = w / n;
  const pts: string[] = [];
  const topTorn = i > 0;
  const botTorn = i < N - 1;
  for (let k = 0; k <= n; k++) pts.push(`${(k * step).toFixed(1)}px ${(topTorn ? (k % 2 ? 0 : TOOTH * 0.5) : 0).toFixed(1)}px`);
  for (let k = n; k >= 0; k--) pts.push(`${(k * step).toFixed(1)}px ${(botTorn ? h - (k % 2 ? TOOTH * 0.5 : 0) : h).toFixed(1)}px`);
  return `polygon(${pts.join(',')})`;
};

// ---- the chat card ----
const CC = { x: 90, y: 430, w: 900 };
const ROW_TOP = 726;
const ROW_H = 120;
const rowBox = (i: number) => ({ x: CC.x + 20, y: ROW_TOP + i * ROW_H, w: CC.w - 40, h: ROW_H });
const PAID = [T.paid1, T.paid2, T.paid3, T.paid4, T.paid5];
const landAt = (i: number) => T.land + [12, 9, 6, 3, 0][i]; // bottom strip first, so none crosses another
const LAND_DUR = 22;

const ShareFace: React.FC<{ who: Who; f: number; i: number; land: number }> = ({ who, f, i, land }) => {
  const paid = at(f, PAID[i], 4, ease.out);
  const pop = paid > 0 ? 1 + 0.12 * (1 - approach(f, PAID[i], 3)) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: `0 ${mix(land, 34, 22)}px`, gap: 22, fontFamily: sans }}>
      <Avatar who={who} size={mix(land, 84, 72)} ringW={0} style={{ boxShadow: 'none' }} />
      <span style={{ flex: 1, fontSize: 42, fontWeight: 560, color: INK, letterSpacing: '-0.01em' }}>{who}</span>
      <span style={{ fontSize: 42, fontWeight: 560, color: INK, fontVariantNumeric: 'tabular-nums' }}>{eur(SHARES[who])}</span>
      {land > 0.6 && (
        <div
          style={{
            width: 176,
            height: 60,
            borderRadius: 30,
            marginLeft: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: 28,
            fontWeight: 600,
            background: paid > 0 ? ACCENT_SOFT : '#F0F1F5',
            color: paid > 0 ? ACCENT : MUTED,
            transform: `scale(${pop})`,
            opacity: clamp((land - 0.6) * 4),
          }}
        >
          {paid > 0 && <Glyph name="Check" size={28} color={ACCENT} stroke={2.8} />}
          {paid > 0 ? 'Paid' : 'Requested'}
        </div>
      )}
    </div>
  );
};

const Strip: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const who = FRIENDS[i];
  const rb = receiptBox(f);
  const s = rb.w / TEAR_W;
  const open = settle(f, T.tear + i * 1.5, 5);
  const flip = at(f, T.flip + i * 3, 12, ease.inOut);
  const land = at(f, landAt(i), LAND_DUR, ease.expoInOut);
  // the strip's box: in the receipt, torn apart, then dealt into its row
  const gap = 30 * open;
  const x0 = rb.x;
  const y0 = rb.y + i * SH * s + (i - 2) * gap;
  const r = rowBox(i);
  const x = mix(land, x0, r.x);
  const y = mix(land, y0, r.y);
  const w = mix(land, TEAR_W * s, r.w);
  const h = mix(land, SH * s, r.h);
  const rot = ROT[i] * open * (1 - land);
  const deg = flip * 180;
  const front = deg < 90;
  const lift = Math.sin(flip * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1600, transform: `rotate(${rot}deg) translateZ(0)` }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `rotateX(${deg}deg) scale(${1 + 0.05 * lift})`,
          transformStyle: 'preserve-3d',
          filter: land < 1 ? `drop-shadow(0 ${mix(lift, 8, 24)}px ${mix(lift, 12, 30)}px rgba(30,36,70,${mix(land, 0.16, 0.06)}))` : undefined,
        }}
      >
        {front ? (
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', clipPath: stripPoly(i, w, h) }}>
            <div style={{ position: 'absolute', left: 0, top: -i * SH * s, width: TEAR_W, transformOrigin: '0 0', transform: `scale(${s})` }}>
              <Receipt w={TEAR_W} flat />
            </div>
          </div>
        ) : (
          <div style={{ position: 'absolute', inset: 0, transform: 'rotateX(180deg)', background: land > 0.9 ? 'transparent' : '#FDFDFC', clipPath: land > 0.9 ? undefined : stripPoly(i, w, h), borderRadius: 18 * land }}>
            <ShareFace who={who} f={f} i={i} land={land} />
          </div>
        )}
      </div>
    </div>
  );
};

// the balance: owed to you, stepping down with each payment
const OwedLine: React.FC<{ f: number }> = ({ f }) => {
  let from = OWED;
  let to = OWED;
  let start = 0;
  let left = OWED;
  FRIENDS.forEach((w, i) => {
    if (f >= PAID[i]) {
      from = left;
      left = Math.round((left - SHARES[w]) * 100) / 100;
      to = left;
      start = PAID[i];
    }
  });
  const style: React.CSSProperties = { fontFamily: sans, fontSize: 112, fontWeight: 620, color: INK, letterSpacing: '-0.035em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 };
  return f < T.paid1 ? <span style={style}>{eur(OWED)}</span> : <Odometer value={to} from={from} start={start} dur={8} decimals={2} prefix="€" style={style} />;
};

const SETTLED_FROM = { x: CC.x + 50, y: 610, size: 112 };
const WORD_W = 860; // "Settled" at 240 px, measured below
const SETTLED_TO = { y: 900, size: 240 };

const ChatCard: React.FC<{ f: number }> = ({ f }) => {
  const rise = clamp((f - (T.land + 12 + LAND_DUR - 6)) / 3);
  // the card grows up out of its rows once the strips are in
  const grow = settle(f, T.land + 26, 5);
  const topClip = mix(grow, ROW_TOP - CC.y - 24, 0);
  const swap = at(f, T.settled, 8, ease.inOut);
  // the card's own header arrives once the strips have passed below it
  const hd = 0;
  const hdStyle = (k: number): React.CSSProperties => ({ opacity: f < T.land + 30 + k * 2 || (k < 2 && f >= T.settled + 9) ? 0 : 1, transform: `translateY(${mix(approach(f, T.land + 30 + k * 2, 3.5), 24, 0)}px)` });
  void hd;
  return (
    <div style={{ position: 'absolute', left: CC.x, top: CC.y, width: CC.w, height: ROW_TOP + 5 * ROW_H + 30 - CC.y, borderRadius: 44, borderBottomRightRadius: 16, background: CARD, boxShadow: shadow(3), opacity: rise, clipPath: `inset(${topClip}px -80px -120px -80px round 44px)` }}>
      <div style={{ position: 'absolute', left: 50, top: 38, display: 'flex', alignItems: 'center', gap: 18, fontFamily: sans, fontSize: 30, fontWeight: 520, color: MUTED, ...hdStyle(0) }}>
        <TabIcon size={52} />
        Tasca do Sol · split with Tab
      </div>
      <div style={{ position: 'absolute', left: 50, top: 124, fontFamily: sans, fontSize: 34, fontWeight: 480, color: MUTED, ...hdStyle(1) }}>{f < T.settled + 4 ? 'Owed to you' : 'All paid back'}</div>
      <div style={{ position: 'absolute', left: 48, top: 172, height: 124, overflow: 'hidden', width: 800, ...hdStyle(2) }}>
        <div style={{ transform: `translateY(${-swap * 130}px)` }}>
          <OwedLine f={f} />
        </div>
      </div>
      {[1, 2, 3, 4].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 40, right: 40, top: ROW_TOP - CC.y + k * ROW_H, borderTop: `2px solid ${LINE}`, opacity: at(f, landAt(k) + LAND_DUR - 4, 6) }} />
      ))}
    </div>
  );
};

// "Settled": out of the card's amount line, up to giant
const Settled: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.settled + 2 || f > T.claim + 16) return null;
  const inP = at(f, T.settled + 2, 8, ease.inOut); // rolls in where the amount was
  const lift = at(f, T.settled + 12, 22, ease.expoInOut);
  const shove = accel(f, T.claim, 12, 1.5);
  const k = mix(lift, SETTLED_FROM.size / SETTLED_TO.size, 1);
  const ww = WORD_W;
  // the word's centre: from the card's amount line (left-aligned) to the frame's centre
  const cx = mix(lift, SETTLED_FROM.x + (ww * SETTLED_FROM.size) / SETTLED_TO.size / 2, W / 2);
  const y = mix(lift, SETTLED_FROM.y + 62, SETTLED_TO.y);
  const creep = 1 + 0.02 * at(f, T.settled + 32, 50, ease.out);
  const ul = at(f, T.settled + 26, 16, ease.inOut);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - ww / 2,
        top: y,
        width: ww,
        transform: `translateY(-50%) translateX(${-shove * 1300}px) scale(${k * creep})`,
        transformOrigin: '50% 50%',
        filter: shove > 0.05 ? `blur(${Math.min(18, shove * 24)}px)` : undefined,
      }}
    >
      <div style={{ overflow: 'hidden', paddingBottom: 30 }}>
        <div style={{ fontFamily: sans, fontSize: SETTLED_TO.size, fontWeight: 620, color: INK, letterSpacing: '-0.045em', lineHeight: 1, transform: `translateY(${mix(inP, 110, 0)}%)`, whiteSpace: 'nowrap' }}>Settled</div>
      </div>
      <svg width={760} height={60} viewBox="0 0 760 60" style={{ position: 'absolute', left: 20, bottom: -18, overflow: 'visible' }}>
        <path d="M6 34 C 160 22, 330 46, 520 30 S 700 26, 752 34" fill="none" stroke={ACCENT} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ul} />
      </svg>
    </div>
  );
};

const Claim: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.claim + 2 || f >= T.lockup) return null;
  const p = approach(f, T.claim + 2, 4.5);
  const creep = 1 + 0.018 * at(f, T.claim + 14, 70, ease.out);
  const ul = at(f, T.claim + 20, 16, ease.inOut);
  const style: React.CSSProperties = { fontFamily: sans, fontSize: 114, fontWeight: 520, color: INK, letterSpacing: '-0.03em', lineHeight: 1.1, whiteSpace: 'nowrap', textAlign: 'center' };
  const blur = Math.max(0, (1 - p) * 26 - 1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 900, transform: `translateY(-50%) translateX(${(1 - p) * 1300}px) scale(${creep})`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      <div style={style}>Receipts that</div>
      <div style={{ ...style, position: 'relative' }}>
        <span>split </span>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          themselves
          <svg width="100%" height={40} viewBox="0 0 560 40" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: -14, overflow: 'visible' }}>
            <path d="M4 22 C 120 12, 260 32, 400 18 S 530 16, 556 22" fill="none" stroke={ACCENT} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ul} vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
      </div>
    </div>
  );
};

const Lockup: React.FC<{ f: number }> = ({ f }) => {
  if (f < T.lockup) return null;
  const creep = 1 + 0.03 * at(f, T.lockup, T.end - T.lockup, ease.out);
  return (
    <AbsoluteFill style={{ transform: `scale(${creep})` }}>
      <LockupType
        name="Tab"
        markW={230}
        at={T.lockup}
        hold={16}
        size={150}
        color={INK}
        y={900}
        mark={(p) => (
          <div style={{ transform: `scale(${mix(approach(f, T.lockup, 3.5), 1.14, 1)})` }}>
            <TabIcon size={230} split={settle(f, T.lockup + 2, 4)} />
          </div>
        )}
      />
    </AbsoluteFill>
  );
};

export const EndScene: React.FC = () => {
  const f = useCurrentFrame();
  const away = accel(f, T.settled + 8, 12, 1.5); // the chat drops away as "Settled" lifts
  const chatIn = settle(f, T.land - 10, 7);
  // the camera keeps a slow push on the card while it gets paid, and leans toward each row as it flips
  const lean = PAID.reduce((a, p, i) => a + 6 * (at(f, p - 2, 6) - at(f, p + 4, 10)) * (i % 2 ? 1 : -1), 0);
  const L = live(f, { drift: 2, push: 0.01, roll: 0, seed: 12, start: T.land + 20 });
  const chatIdle = f > T.land + 20 ? `translate(${L.x}px, ${L.y + lean}px) scale(${L.scale})` : '';
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      {f < T.claim && (
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${away * 1700}px) ${chatIdle}`, transformOrigin: '540px 960px', filter: away > 0.1 ? `blur(${Math.min(16, away * 20)}px)` : undefined }}>
          {f >= T.land - 10 && (
            <>
              <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(chatIn, -380, 0) - away * 2600}px)` }}>
                <Header />
              </div>
              <ChatCard f={f} />
              <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(chatIn, 500, 0)}px)` }}>
                <InputBar f={f} />
              </div>
            </>
          )}
          {f < T.claim && FRIENDS.map((_, i) => <Strip key={i} i={i} f={f} />)}
        </div>
      )}
      <Settled f={f} />
      <Claim f={f} />
      <Lockup f={f} />
    </AbsoluteFill>
  );
};
void TEAR;
