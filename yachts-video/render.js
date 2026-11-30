// node render.js OUT.mp4 [fps] : renders every frame via window.seek and pipes JPEGs to ffmpeg.
// Also writes sfx-events.json (whoosh/tick cues) next to the video for the audio mix.
const { chromium } = require('playwright'); const path = require('path');
const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || 'video-only.mp4', fps = +(process.argv[3] || 30);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('ERR', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'index.html') + '?render=1');
  await pg.evaluate(() => window.ready);
  const dur = await pg.evaluate(() => DURATION);
  fs.writeFileSync(path.join(path.dirname(out), 'sfx-events.json'), JSON.stringify(await pg.evaluate(() => window.sfxEvents())));
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(dur * fps);
  for (let i = 0; i < n; i++) {
    await pg.evaluate(t => window.seek(t), i / fps);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
