// Usage: node render.mjs stills 12.5 30 ...   -> out/still_<t>.png
//        node render.mjs video [workers]      -> out/video_silent.mp4 + out/sfx.json
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';

const FPS = 30, PORT = 8123, dir = new URL('.', import.meta.url).pathname;
fs.mkdirSync(dir + 'out', { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', PORT, '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.waitForFunction('window.ready === true');
  return page;
}

const [mode, ...args] = process.argv.slice(2);
const browser = await chromium.launch();
try {
  if (mode === 'stills') {
    const page = await openPage(browser);
    for (const t of args) {
      await page.evaluate(t => seek(t), +t);
      await page.screenshot({ path: `${dir}out/still_${t}.png` });
    }
  } else {
    const workers = +(args[0] || 4);
    const probe = await openPage(browser);
    const { dur, sfx } = await probe.evaluate(() => ({ dur: window.DUR, sfx: window.SFX }));
    fs.writeFileSync(dir + 'out/sfx.json', JSON.stringify({ dur, sfx }));
    await probe.close();
    const total = Math.round(dur * FPS), per = Math.ceil(total / workers);
    await Promise.all([...Array(workers)].map(async (_, w) => {
      const a = w * per, b = Math.min(total, a + per);
      const page = await openPage(browser);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', FPS, `${dir}out/part${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = a; f < b; f++) {
        await page.evaluate(t => seek(t), f / FPS);
        const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if ((f - a) % 300 === 0) console.log(`worker ${w}: ${f - a}/${b - a}`);
      }
      ff.stdin.end();
      await new Promise(r => ff.on('close', r));
    }));
    fs.writeFileSync(dir + 'out/parts.txt', [...Array(workers)].map((_, w) => `file 'part${w}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', dir + 'out/parts.txt', '-c', 'copy', dir + 'out/video_silent.mp4']);
  }
} finally {
  await browser.close();
  srv.kill();
}
