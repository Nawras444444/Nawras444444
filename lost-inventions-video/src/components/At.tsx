import { Sequence } from "remotion";
import { f } from "../timeline";

// A <Sequence> addressed in voiceover seconds: visible from `s` until `until`.
export const At: React.FC<{ s: number; until: number; name?: string; children: React.ReactNode }> = ({ s, until, name, children }) => (
  <Sequence from={f(s)} durationInFrames={Math.max(1, f(until) - f(s))} name={name}>
    {children}
  </Sequence>
);
