// Tab: a 31 s vertical launch film. One artefact (the receipt) through every verb: read, split, tear, send, pay.
// The timeline T: every scene and every sound cue reads its frames from it.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Cues, GrowIris, Music } from '../../kit';
import { sfx } from '../../sfx';
import { ChatScene, SPLIT_ROW } from './Chat';
import { TabScene } from './Tab';
import { EndScene } from './End';
import { ACCENT, GROUND } from './parts';
import { T } from './timeline';

export { T };

export const JOINS: ({ at: number; len: number } | number)[] = [
  { at: T.pull, len: 8 },
  { at: T.thursday, len: 22 },
  { at: T.scrollBack, len: 24 },
  { at: T.iris, len: 10 },
  { at: T.toCard, len: 24 },
  { at: T.tapInes, len: 14 },
  { at: T.inesBack, len: 14 },
  { at: T.send + 22, len: 22 },
  { at: T.tear, len: 30 },
  { at: T.land, len: 34 },
  { at: T.settled, len: 34 },
  { at: T.claim, len: 16 },
  { at: T.lockup, len: 16 },
];
export const LOCKUP = 885;

const click = (at: number, volume = 0.18) => ({ at, ...sfx['kenney-interface-click_003'], volume });
const CUES = [
  click(70, 0.14),
  click(92, 0.14),
  click(110, 0.14),
  { at: T.press, ...sfx['kenney-interface-click_001'], volume: 0.2 },
  { at: T.tap, ...sfx['kenney-interface-click_001'], volume: 0.22 },
  { at: T.toCard, ...sfx['kenney-rpg-bookflip3'], volume: 0.22 },
  click(T.tapWine),
  click(T.tapI),
  click(T.tapR),
  click(T.tapJ),
  click(T.tapRest),
  click(T.tapInes),
  { at: T.send, ...sfx['kenney-interface-click_001'], volume: 0.22 },
  { at: T.tear, ...sfx['mixkit-2384'], volume: 0.5 },
  { at: T.flip, ...sfx['kenney-rpg-cloth4'], volume: 0.28 },
  ...[T.paid1, T.paid2, T.paid3, T.paid4, T.paid5].map((at) => ({ at, ...sfx['kenney-interface-tick_002'], volume: 0.2 })),
];

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      <Music src="music/bed.mp3" startFrom={74.55} enterAt={T.pull} volume={0.5} fadeIn={6} duck={[T.tear]} breaths={[T.tear, T.lockup]} breathLen={8} fadeOut={40} />
      <Cues cues={CUES} />
      {f < T.iris + 12 ? (
        <GrowIris from={<ChatScene />} to={<TabScene />} at={T.iris} x={SPLIT_ROW.x} y={SPLIT_ROW.y} shape="rounded" box={{ w: SPLIT_ROW.w, h: SPLIT_ROW.h, r: 24 }} dur={12} rim={ACCENT} />
      ) : f < T.tear ? (
        <TabScene />
      ) : (
        <EndScene />
      )}
    </AbsoluteFill>
  );
};

export const duration = T.end;
