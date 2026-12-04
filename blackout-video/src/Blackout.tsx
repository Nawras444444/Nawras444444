import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, interpolateColors,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { DURATION, Hud, ISO, SHOTS, Seg, Shot, Slot, darkness } from "./data";

// Alexandria (variable 100-900) bundled locally so renders need no network.
const fontFamily = "Alexandria";
loadFont({ family: fontFamily, url: staticFile("fonts/alexandria-arabic.woff2"), weight: "100 900",
  unicodeRange: "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC" });
loadFont({ family: fontFamily, url: staticFile("fonts/alexandria-latin.woff2"), weight: "100 900",
  unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });

const INK = "#0E1116";
const OVER = 12; // frames each shot overlaps the next while it fades out
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const textColor = (g: number) => interpolateColors(darkness(g), [0, 1], [INK, "#F3F5F8"]);

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const d = darkness(f);
  return (
    <AbsoluteFill style={{ backgroundColor: interpolateColors(d, [0, 1], ["#FFFFFF", "#0E1116"]) }}>
      <AbsoluteFill
        style={{
          opacity: 0.05,
          backgroundImage: `radial-gradient(${d > 0.5 ? "#fff" : INK} 2px, transparent 2.5px)`,
          backgroundSize: "36px 36px",
        }}
      />
    </AbsoluteFill>
  );
};

const ChapterBar: React.FC = () => {
  const f = useCurrentFrame();
  const i = SHOTS.findIndex((s) => f >= s.start && f < s.end + 1);
  const shot = SHOTS[Math.max(0, i)];
  let since = shot.start;
  for (let k = i - 1; k >= 0 && SHOTS[k].chapter === shot.chapter; k--) since = SHOTS[k].start;
  const local = f - since;
  const [num, label] = shot.chapter.split(" — ");
  const n = parseInt(num, 10);
  return (
    <div
      style={{
        position: "absolute", top: 92, right: 85, left: 85, direction: "rtl", fontFamily,
        opacity: interpolate(local, [0, 12], [0, 1], clamp),
        translate: interpolate(local, [0, 14], ["0px -24px", "0px 0px"], { ...clamp, easing: ease }),
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 700, color: textColor(f), display: "flex", gap: 18, alignItems: "center" }}>
        <span dir="ltr" style={{ color: shot.accent, unicodeBidi: "isolate" }}>{num}</span>
        <span style={{ opacity: 0.4 }}>—</span>
        <span>{label}</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {Array.from({ length: 7 }, (_, k) => (
          <div
            key={k}
            style={{
              width: 52, height: 7, borderRadius: 4,
              backgroundColor: k < n ? shot.accent : darkness(f) > 0.5 ? "#2A2F38" : "#E3E6EA",
            }}
          />
        ))}
      </div>
    </div>
  );
};

// shortcut: size from character count (Alexandria Black ~0.68em per Arabic glyph incl. spaces); measure the DOM if lines start clipping.
const fitSize = (lines: Seg[][]) =>
  Math.min(88, Math.floor(910 / (0.68 * Math.max(...lines.map((l) => l.map((s) => (typeof s === "string" ? s : s.hl)).join("").length)))));

const HeadlineView: React.FC<{ lines: Seg[][]; at: number; until: number; shot: Shot }> = ({ lines, at, until, shot }) => {
  const size = fitSize(lines);
  const frame = useCurrentFrame();
  const local = frame - at;
  if (local < 0 || frame > until + 8) return null;
  let hlIndex = 0;
  return (
    <div
      style={{
        position: "absolute", top: 205, right: 85, width: 910, direction: "rtl", textAlign: "right",
        fontFamily, fontWeight: 900, fontSize: size, lineHeight: 1.18, whiteSpace: "nowrap", color: textColor(shot.start + frame),
        opacity: interpolate(frame, [until, until + 8], [1, 0], clamp),
      }}
    >
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            opacity: interpolate(local, [li * 5, li * 5 + 10], [0, 1], clamp),
            translate: interpolate(local, [li * 5, li * 5 + 16], ["0px 60px", "0px 0px"], { ...clamp, easing: ease }),
          }}
        >
          {line.map((seg, si) => {
            if (typeof seg === "string") return <span key={si}>{seg}</span>;
            const c = hlIndex++ % 2 === 0 ? shot.accent : shot.accent2;
            const grow = interpolate(local, [12 + li * 5, 30 + li * 5], [0, 100], { ...clamp, easing: ease });
            return (
              <span
                key={si}
                style={{
                  color: c,
                  backgroundImage: `linear-gradient(${c}40, ${c}40)`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 0 bottom 0.12em",
                  backgroundSize: `${grow}% 0.24em`,
                  textShadow: `0 0 28px ${c}55`,
                }}
              >
                {seg.hl}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const SceneView: React.FC<{ id: string; at: number; until: number; card: boolean; push: boolean }> = ({
  id, at, until, card, push,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  if (local < 0 || frame > until + 12) return null;
  const enter = spring({ frame: local, fps, config: { damping: 200 }, durationInFrames: 22 });
  const kb = interpolate(local, [0, until - at + 12], [1, 1.06], clamp);
  const startScale = push ? 1.3 : 1.08;
  return (
    <div
      style={{
        position: "absolute", left: 0, right: 0, top: 470, height: 1040,
        display: "flex", alignItems: "center", justifyContent: "center",
        opacity: interpolate(frame, [until, until + 12], [1, 0], clamp) * enter,
        translate: `${interpolate(enter, [0, 1], [-140, 0]) + interpolate(frame, [until, until + 12], [0, 90], clamp)}px 0px`,
      }}
    >
      <Img
        src={staticFile(`assets/${id}.jpg`)}
        style={{
          maxWidth: 800, maxHeight: 990,
          scale: String(interpolate(enter, [0, 1], [startScale, 1]) * kb),
          borderRadius: card ? 30 : 0,
          border: card ? `5px solid ${INK}` : "none",
          boxShadow: card ? "0 34px 70px rgba(14,17,22,0.25)" : "none",
          mixBlendMode: card ? "normal" : "multiply",
        }}
      />
    </div>
  );
};

const SLOT: Record<Slot, React.CSSProperties> = {
  bl: { left: 48, top: 1150 }, br: { right: 48, top: 1150 },
  tl: { left: 48, top: 500 }, tr: { right: 48, top: 500 },
};

const PropCard: React.FC<{ id: string; at: number; slot: Slot; i: number }> = ({ id, at, slot, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  if (local < 0) return null;
  const pop = spring({ frame: local, fps, config: { damping: 11, stiffness: 170 } });
  const tilt = i % 2 === 0 ? -4 : 4;
  return (
    <div
      style={{
        position: "absolute", ...SLOT[slot], width: 280, padding: 10, borderRadius: 20,
        backgroundColor: "#fff", border: `4px solid ${INK}`, boxShadow: "0 22px 44px rgba(14,17,22,0.28)",
        opacity: interpolate(local, [0, 6], [0, 1], clamp),
        scale: String(interpolate(pop, [0, 1], [0.4, 1])),
        rotate: `${interpolate(pop, [0, 1], [tilt * 3, tilt])}deg`,
        translate: `0px ${Math.sin((frame + i * 20) / 22) * 7}px`,
      }}
    >
      <Img src={staticFile(`assets/${id}.jpg`)} style={{ width: "100%", display: "block", borderRadius: 12 }} />
    </div>
  );
};

const HudView: React.FC<{ hud: Hud; shot: Shot }> = ({ hud, shot }) => {
  const frame = useCurrentFrame();
  const local = frame - hud.at;
  if (local < 0) return null;
  const box: React.CSSProperties = {
    position: "absolute", left: 85, right: 85, top: 1530, direction: "rtl", fontFamily, fontWeight: 700,
    color: "#fff", backgroundColor: hud.type === "cta" ? shot.accent : "#111318", borderRadius: 24,
    padding: "26px 34px", boxShadow: "0 20px 46px rgba(14,17,22,0.3)",
    opacity: interpolate(local, [0, 10], [0, 1], clamp),
    translate: interpolate(local, [0, 16], ["0px 50px", "0px 0px"], { ...clamp, easing: ease }),
  };
  if (hud.type === "status") {
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(frame / 7));
    return (
      <div style={{ ...box, display: "flex", alignItems: "center", gap: 22, fontSize: 42 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: shot.accent2, opacity: pulse, boxShadow: `0 0 18px ${shot.accent2}` }} />
        <span>{hud.text}</span>
      </div>
    );
  }
  if (hud.type === "meter") {
    const steps = Math.abs(hud.to - hud.from);
    const v = Math.round(interpolate(local, [8, 8 + steps * 6], [hud.from, hud.to], clamp));
    const c = hud.to < hud.from ? shot.accent2 : shot.accent;
    return (
      <div style={box}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 38 }}>
          <span>{hud.label}</span>
          <span style={{ color: c }}>
            <span dir="ltr" style={{ unicodeBidi: "isolate" }}>{v} / 10</span>
            <span style={{ color: "#fff", opacity: 0.55 }}> — </span>
            {hud.note}
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18, direction: "rtl" }}>
          {Array.from({ length: 10 }, (_, k) => (
            <div key={k} style={{ flex: 1, height: 26, borderRadius: 6, backgroundColor: k < v ? c : "#2A2F38", boxShadow: k < v ? `0 0 12px ${c}88` : "none" }} />
          ))}
        </div>
      </div>
    );
  }
  if (hud.type === "compare") {
    return (
      <div style={{ ...box, display: "flex", flexDirection: "column", gap: 16 }}>
        {hud.items.map((it, k) => {
          const w = interpolate(local, [10 + k * 8, 40 + k * 8], [0, it.value], { ...clamp, easing: ease });
          const c = k === 0 ? "#6B7280" : shot.accent;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36 }}>
              <span style={{ width: 250 }}>{it.label}</span>
              <div style={{ flex: 1, height: 24, borderRadius: 12, backgroundColor: "#2A2F38", overflow: "hidden" }}>
                <div style={{ width: `${w}%`, height: "100%", backgroundColor: c, borderRadius: 12 }} />
              </div>
              <span dir="ltr" style={{ width: 110, textAlign: "left", color: k === 0 ? "#9CA3AF" : c, unicodeBidi: "isolate" }}>
                {Math.round(w)}%
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div style={{ ...box, color: INK, fontWeight: 900, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
      <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        <path d="M8.5 11h7M8.5 14.5h4.5" />
      </svg>
      <span>{hud.text}</span>
    </div>
  );
};

const ShotView: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const dur = shot.end - shot.start;
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [dur, dur + OVER], [1, 0], clamp) }}>
      {shot.scenes.map((s, k) => (
        <SceneView
          key={s.id}
          id={s.id}
          at={s.at}
          until={shot.scenes[k + 1]?.at ?? dur}
          card={index === 0 || !ISO.has(s.id)}
          push={index === 0}
        />
      ))}
      {shot.props.map((p, k) => (
        <PropCard key={p.id} id={p.id} at={p.at} slot={p.slot} i={k + index} />
      ))}
      {shot.headlines.map((h, k) => (
        <HeadlineView key={k} lines={h.lines} at={h.at} until={shot.headlines[k + 1]?.at ?? dur} shot={shot} />
      ))}
      <HudView hud={shot.hud} shot={shot} />
    </AbsoluteFill>
  );
};

const Sfx: React.FC = () => (
  <>
    <Sequence from={42} durationInFrames={60}><Audio src={staticFile("sfx/powerdown.wav")} volume={0.5} /></Sequence>
    {SHOTS.map((s, i) => (
      <React.Fragment key={i}>
        {i > 0 && (
          <Sequence from={s.start - 6} durationInFrames={24}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.32} /></Sequence>
        )}
        {s.scenes.slice(1).map((sc) => (
          <Sequence key={sc.id} from={s.start + sc.at - 4} durationInFrames={24}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} /></Sequence>
        ))}
        {s.props.map((p) => (
          <Sequence key={p.id} from={s.start + p.at} durationInFrames={6}><Audio src={staticFile("sfx/pop.wav")} volume={0.22} /></Sequence>
        ))}
        {s.hud.type === "meter" &&
          Array.from({ length: Math.abs(s.hud.to - s.hud.from) }, (_, k) => (
            <Sequence key={k} from={s.start + (s.hud as { at: number }).at + 8 + (k + 1) * 6} durationInFrames={3}>
              <Audio src={staticFile("sfx/tick.wav")} volume={0.18} />
            </Sequence>
          ))}
        {(s.hud.type === "status" || s.hud.type === "compare") && (
          <Sequence from={s.start + s.hud.at} durationInFrames={3}><Audio src={staticFile("sfx/tick.wav")} volume={0.2} /></Sequence>
        )}
      </React.Fragment>
    ))}
    <Sequence from={SHOTS[8].start} durationInFrames={54}><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>
    <Sequence from={SHOTS[9].start + 285} durationInFrames={54}><Audio src={staticFile("sfx/chime.wav")} volume={0.3} /></Sequence>
  </>
);

export const Blackout: React.FC = () => (
  <AbsoluteFill style={{ fontFamily }}>
    <Background />
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={s.start} durationInFrames={Math.min(s.end + OVER, DURATION) - s.start} name={s.chapter}>
        <ShotView shot={s} index={i} />
      </Sequence>
    ))}
    <ChapterBar />
    <Audio src={staticFile("voiceover.wav")} />
    <Sfx />
  </AbsoluteFill>
);
