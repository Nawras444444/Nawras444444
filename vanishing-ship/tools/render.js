// Render index.html to MP4 (frame-exact via window.__seek) or stills.
// MP4:    node tools/render.js out.mp4
// stills: node tools/render.js --stills DIR 1.5 20 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const FPS = 30, DUR = 70;
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'assert') errors.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '../index.html') + '?render=1');
  await page.evaluate(() => window.__ready);
  const stage = await page.$('#stage');
  if (args[0] === '--stills') {
    for (const t of args.slice(2)) {
      await page.evaluate(t => window.__seek(+t), t);
      await stage.screenshot({ path: `${args[1]}/t${String(t).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 });
    }
  } else {
    const out = args[0] || 'vanishing-ship.mp4';
    const audio = path.resolve(__dirname, '../assets/voiceover.mp3');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', audio,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
      '-movflags', '+faststart', '-t', String(DUR), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = FPS * DUR;
    for (let f = 0; f < N; f++) {
      await page.evaluate(t => window.__seek(t), f / FPS);
      const buf = await stage.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 300 === 0) console.log(`frame ${f}/${N}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('wrote', out);
  }
  if (errors.length) console.log('PAGE ERRORS:', errors);
  await browser.close();
})();
