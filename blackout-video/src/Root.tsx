import { Composition } from "remotion";
import { Blackout } from "./Blackout";
import { DURATION, FPS } from "./data";

export const RemotionRoot: React.FC = () => (
  <Composition id="Blackout" component={Blackout} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
