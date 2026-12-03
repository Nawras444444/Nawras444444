// Frame-accurate renderer for index.html (uses the page's deterministic seek(t)).
//   node render.js stills 3.5 16.8 ...     -> stills/t<sec>.jpg   (contact checks)
//   node render.js video                   -> frames/ -> hannibal_alps_9x16_master.mp4 (CRF 19) -> hannibal_alps_9x16.mp4 (2-pass delivery)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const FPS = 30, DUR = 103, WORKERS = 4;
const URL = 'file://' + path.join(__dirname, 'index.html') + '?render=1';
(async () => {
  const [, , mode, ...rest] = process.argv;
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.error('PAGE ERROR', e.message));
    p.on('console', m => m.type() !== 'log' && console.error('console', m.type(), m.text()));
    await p.goto(URL); await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
    return p;
  };
  const shoot = async (p, t, file, q = 92) => { await p.evaluate(t => seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: q }); };
  if (mode === 'stills') {
    fs.mkdirSync(path.join(__dirname, 'stills'), { recursive: true });
    const p = await page();
    for (const t of rest.map(Number)) await shoot(p, t, path.join(__dirname, 'stills', `t${t.toFixed(2)}.jpg`), 80);
  } else {
    const dir = path.join(__dirname, 'frames'); fs.mkdirSync(dir, { recursive: true });
    const N = Math.round(DUR * FPS);
    let done = 0;
    await Promise.all([...Array(WORKERS).keys()].map(async k => {
      const p = await page();
      for (let i = k; i < N; i += WORKERS) {
        await shoot(p, i / FPS, path.join(dir, `f${String(i).padStart(5, '0')}.jpg`));
        if (++done % 300 === 0) console.log(`${done}/${N}`);
      }
    }));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'),
      '-i', path.join(__dirname, 'assets', 'voiceover.mp3'), '-af', 'apad', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', '160k', path.join(__dirname, 'hannibal_alps_9x16_master.mp4')], { stdio: 'inherit' });
    fs.rmSync(dir, { recursive: true, force: true });
    // delivery copy: 2-pass ~6.8 Mbps (film grain makes the CRF master ~390 MB)
    const M = path.join(__dirname, 'hannibal_alps_9x16_master.mp4'), V = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', '6800k', '-maxrate', '9000k', '-bufsize', '14000k'];
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', M, ...V, '-pass', '1', '-an', '-f', 'mp4', '/dev/null'], { stdio: 'inherit', cwd: require('os').tmpdir() });
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', M, ...V, '-pass', '2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'copy', path.join(__dirname, 'hannibal_alps_9x16.mp4')], { stdio: 'inherit', cwd: require('os').tmpdir() });
    console.log('wrote hannibal_alps_9x16_master.mp4 + hannibal_alps_9x16.mp4');
  }
  await browser.close();
})();
