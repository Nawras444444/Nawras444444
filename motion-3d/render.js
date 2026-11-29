// Renders index.html?render=1 frame-by-frame with headless Chromium, then muxes with ffmpeg.
// usage: node render.js stills 1 5 9 13   |   node render.js video [fps]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [, , mode = 'video', ...rest] = process.argv;
const DIR = __dirname, CACHE = path.join(DIR, '.cdn-cache');
fs.mkdirSync(CACHE, { recursive: true });

// serve CDN modules through a local curl cache (curl honours the environment proxy)
function cdn(url) {
  const f = path.join(CACHE, url.replace(/[^a-z0-9.]+/gi, '_'));
  if (!fs.existsSync(f)) execFileSync('curl', ['-sfL', '-o', f, url]);
  return fs.readFileSync(f);
}

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async () => {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', e => console.error('pageerror', e.message));
    p.on('console', m => { if (m.type() === 'error') console.error('console', m.text()); });
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: cdn(r.request().url()) }));
    await p.goto('file://' + DIR + '/index.html?render=1');
    await p.waitForFunction('window.ready', null, { timeout: 120000 });
    return p;
  };
  const save = (file, dataUrl) => fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));

  if (mode === 'stills') {
    const p = await mk(); fs.mkdirSync(path.join(DIR, 'stills'), { recursive: true });
    for (const t of rest.map(Number)) { const t0 = Date.now(); save(path.join(DIR, `stills/t${t}.jpg`), await p.evaluate(t => window.renderFrame(t), t)); console.log('still', t, Date.now() - t0, 'ms'); }
    await browser.close(); return;
  }

  const FPS = Number(rest[0] || 30), N = 15 * FPS, K = 4, FR = path.join(DIR, 'frames');
  fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR);
  const first = await mk();
  fs.writeFileSync(path.join(DIR, 'audio.wav'), Buffer.from(await first.evaluate(() => window.renderAudio()), 'base64'));
  console.log('audio done');
  const pages = [first, ...(await Promise.all([...Array(K - 1)].map(mk)))];
  let done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async (p, k) => {
    for (let i = k; i < N; i += K) {
      save(path.join(FR, `f${String(i).padStart(4, '0')}.jpg`), await p.evaluate(t => window.renderFrame(t), i / FPS));
      if (++done % 30 === 0) console.log(`${done}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FR, 'f%04d.jpg'), '-i', path.join(DIR, 'audio.wav'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-shortest',
    path.join(DIR, 'motion-graphics-3d.mp4')], { stdio: 'inherit' });
  console.log('video written');
})();
