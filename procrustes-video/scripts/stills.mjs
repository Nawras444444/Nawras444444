// Render selected frames as stills for review: node scripts/stills.mjs <outDir> <frame...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [out, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.HS || null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "ProcrustesBed", browserExecutable });
for (const fr of frames) {
  await renderStill({
    composition,
    serveUrl,
    frame: Number(fr),
    output: `${out}/f${String(fr).padStart(4, "0")}.png`,
    scale: 0.4,
    browserExecutable,
  });
  process.stdout.write(fr + " ");
}
