// تصدير الفيلم إطاراً بإطار: node render.mjs [--fps 30] [--at 1,2,3] [--out dir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]?.startsWith('--') || arr[i + 1] === undefined ? true : arr[i + 1]]] : a), []));
const dir = path.dirname(new URL(import.meta.url).pathname);
const out = path.resolve(args.out || path.join(dir, 'out'));
fs.mkdirSync(out, { recursive: true });
const FPS = +(args.fps || 30);
const W = 405, H = 720, SCALE = 1080 / 405;
const url = 'file://' + path.join(dir, 'index.html') + '?render';

const browser = await chromium.launch();
async function newPage() {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: 'body{display:block!important;min-height:0!important}' });
  return page;
}
const shot = (page, t) => page.evaluate(t => window.seek(t), t).then(() => page.locator('#reelContainer').screenshot({ type: 'png', animations: 'allow' }));

const page0 = await newPage();
const TOTAL = await page0.evaluate(() => window.TOTAL);
fs.writeFileSync(path.join(out, 'hits.json'), JSON.stringify(await page0.evaluate(() => window.HITS)));

if (args.at) {
  for (const t of String(args.at).split(',').map(Number)) {
    fs.writeFileSync(path.join(out, `at_${t.toFixed(2)}.png`), await shot(page0, t));
  }
  await browser.close();
  process.exit(0);
}

// الإطارات تُرسم بالتوازي على عدة صفحات ثم تُرتب وتُرسل للمرمّز
const N = Math.round(TOTAL * FPS);
const PAGES = 4;
const pages = [page0, ...(await Promise.all(Array.from({ length: PAGES - 1 }, newPage)))];
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=1080:1920:flags=lanczos', '-movflags', '+faststart',
  path.join(out, 'video_only.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });

// كل صفحة ترسم مقاطع متتالية (حتى يبقى تبديل المشاهد داخل الصفحة نادراً)
const CHUNK = 30;
const buf = new Map();
let nextWrite = 0, nextFrame = 0;
const t0 = Date.now();
async function flush() {
  while (buf.has(nextWrite)) {
    const b = buf.get(nextWrite); buf.delete(nextWrite);
    if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    nextWrite++;
    if (nextWrite % 150 === 0) console.log(`frame ${nextWrite}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
await Promise.all(pages.map(async page => {
  while (nextFrame < N) {
    const from = nextFrame; nextFrame = Math.min(N, nextFrame + CHUNK);
    for (let f = from; f < Math.min(from + CHUNK, N); f++) {
      buf.set(f, await shot(page, f / FPS));
      // تجنب تراكم الذاكرة: انتظر حتى يلحق الكاتب
      while (f - nextWrite > CHUNK * PAGES * 2) await new Promise(r => setTimeout(r, 20));
      await flush();
    }
  }
}));
await flush();
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.log('done', N, 'frames');
