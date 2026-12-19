// node render.js stills 1.5,4,10   -> stills/t*.jpg
// node render.js video [workers]   -> schedule.json + video_silent.mp4 (parallel segments, then lossless concat)
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs');
const [, , mode = 'video', arg] = process.argv, FPS = 30;
(async () => {
  const b = await chromium.launch();
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
    await p.goto('file://' + __dirname + '/scene.html'); await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 }); return p };
  const p0 = await open();
  const info = await p0.evaluate(() => ({ dur: window.DUR, schedule: NORO.schedule }));
  fs.writeFileSync(__dirname + '/schedule.json', JSON.stringify(info, null, 1));
  if (mode === 'stills') {
    fs.mkdirSync(__dirname + '/stills', { recursive: true });
    for (const t of arg.split(',')) { await p0.evaluate(t => render(+t), t); await p0.screenshot({ path: `${__dirname}/stills/t${(+t).toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }) }
    await b.close(); return;
  }
  const N = Math.round(FPS * info.dur), K = +(arg || 4), per = Math.ceil(N / K), segs = [];
  await Promise.all([...Array(K).keys()].map(async k => {
    const p = k ? await open() : p0, a = k * per, z = Math.min(N, a + per), out = `${__dirname}/seg${k}.mp4`; segs[k] = out;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < z; i++) { await p.evaluate(t => render(t), i / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 94 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((i - a) % 150 === 0) console.log(`w${k} ${i - a}/${z - a}`) }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  await b.close();
  fs.writeFileSync(__dirname + '/segs.txt', segs.map(s => `file '${s}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', __dirname + '/segs.txt', '-c', 'copy', __dirname + '/video_silent.mp4']);
  segs.forEach(s => fs.unlinkSync(s)); fs.unlinkSync(__dirname + '/segs.txt'); console.log('video_silent.mp4 done');
})();
