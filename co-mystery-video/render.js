// Frame-exact MP4 render: seeks the GSAP master timeline frame by frame in headless Chromium, pipes JPEGs to ffmpeg.
// usage: node render.js [out.mp4] [--workers 2] [--audio path] [--to seconds]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const WORKERS = +opt('--workers', 1), FPS = 30;
const AUDIO = opt('--audio', path.join(__dirname, 'assets/voiceover.mp3'));
const TO = opt('--to', null);
const OUT = path.resolve(args[0] || path.join(__dirname, 'out/co_mystery_9x16.mp4'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const run = (cmd, a, stdin) => new Promise((res, rej) => {
  const p = spawn(cmd, a, { stdio: [stdin ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  p.on('close', c => c ? rej(new Error(cmd + ' exit ' + c)) : res());
  if (stdin) stdin(p);
});

async function segment(browser, f0, f1, file) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'index.html') + '?render=1');
  await page.waitForFunction('window.__ready===true', null, { timeout: 90000 });
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], async ff => {
    for (let f = f0; f < f1; f++) {
      await page.evaluate(t => window.seek(t), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 300 === 0) console.log(`  ${path.basename(file)} frame ${f}/${f1}`);
    }
    ff.stdin.end();
  });
  await page.close();
}

(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch();
  const probe = await browser.newPage();
  await probe.goto('file://' + path.join(__dirname, 'index.html') + '?render=1');
  await probe.waitForFunction('window.__ready===true', null, { timeout: 90000 });
  const dur = TO ? +TO : await probe.evaluate('DUR');
  await probe.close();
  const total = Math.round(dur * FPS), tmp = OUT + '.parts';
  fs.mkdirSync(tmp, { recursive: true });
  const parts = Array.from({ length: WORKERS }, (_, i) => [Math.round(total * i / WORKERS), Math.round(total * (i + 1) / WORKERS), path.join(tmp, `p${i}.mp4`)]);
  await Promise.all(parts.map(([a, b, f]) => segment(browser, a, b, f)));
  await browser.close();
  fs.writeFileSync(path.join(tmp, 'list.txt'), parts.map(p => `file '${p[2]}'`).join('\n'));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-i', AUDIO,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(dur), '-movflags', '+faststart', OUT]);
  fs.rmSync(tmp, { recursive: true });
  console.log(`done ${OUT} (${total} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
})().catch(e => { console.error(e); process.exit(1); });
