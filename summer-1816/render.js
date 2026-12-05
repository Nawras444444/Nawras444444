// Renders index.html frame-by-frame to MP4 (1080x1920, 30fps) with the voiceover muxed in.
//   node render.js                 -> summer_1816.mp4
//   node render.js stills 3 21.5   -> stills/t3.jpg, stills/t21.5.jpg
// Optional: CACHE=/dir with gsap.min.js, cairo.css and the Cairo .woff2 files to render offline.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [, , mode, ...rest] = process.argv;
const FPS = 30, PAGES = 4, dir = __dirname, cache = process.env.CACHE;

async function open(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  if (cache) await p.route(/cdnjs|fonts\.(googleapis|gstatic)\.com/, r => {
    const u = r.request().url(), f = u.includes('gsap') ? 'gsap.min.js' : u.includes('googleapis') ? 'cairo.css' : path.basename(u);
    const body = fs.readFileSync(path.join(cache, f));
    r.fulfill({ body, contentType: f.endsWith('css') ? 'text/css' : f.endsWith('js') ? 'application/javascript' : 'font/woff2' });
  });
  p.on('pageerror', e => console.error('pageerror:', e.message));
  await p.goto('file://' + path.join(dir, 'index.html') + '?render');
  await p.waitForFunction('window.ready === true', null, { timeout: 60000 });
  return p;
}
const shot = async (p, t, file) => { await p.evaluate(t => window.seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 92 }); };

(async () => {
  const browser = await chromium.launch();
  if (mode === 'stills') {
    const p = await open(browser); fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of rest.map(Number)) await shot(p, t, path.join(dir, 'stills', `t${t}.jpg`));
    return browser.close();
  }
  const frames = path.join(dir, 'frames'); fs.mkdirSync(frames, { recursive: true });
  const pages = await Promise.all([...Array(PAGES)].map(() => open(browser)));
  const N = Math.round(await pages[0].evaluate('window.DUR') * FPS);
  let done = 0;
  await Promise.all(pages.map(async (p, k) => {
    for (let i = k; i < N; i += PAGES) {
      await shot(p, i / FPS, path.join(frames, `f${String(i).padStart(5, '0')}.jpg`));
      if (++done % 150 === 0) console.log(`${done}/${N}`);
    }
  }));
  await browser.close();
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%05d.jpg'), '-i', path.join(dir, 'voiceover.mp3'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-shortest', '-movflags', '+faststart',
    path.join(dir, 'summer_1816.mp4')], { stdio: 'inherit' });
  if (r.status === 0) fs.rmSync(frames, { recursive: true });
  process.exit(r.status);
})();
