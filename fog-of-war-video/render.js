// node render.js PAGE stills OUTDIR t1 t2 ...   -> JPEG stills at given seconds
// node render.js PAGE sfx OUT.json              -> sound-event list the page logged
// node render.js PAGE video OUT.mp4 AUDIO [workers] -> MP4, 30 fps, audio muxed
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , page, mode, out, ...rest] = process.argv;
const FPS = 30;
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async () => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file://' + path.resolve(page) + '?render=1');
    await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
    return p;
  };
  if (mode === 'sfx') {
    const p = await open();
    fs.writeFileSync(out, JSON.stringify(await p.evaluate(() => ({ dur: TIMELINE.dur, sfx: SFX }))));
  } else if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    const p = await open();
    for (const t of rest.map(Number)) {
      await p.evaluate(f => renderFrame(f, 30), Math.round(t * FPS));
      await p.screenshot({ path: `${out}/t${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 80 });
    }
  } else if (mode === 'video') {   // node render.js PAGE video OUT.mp4 AUDIO [workers]
    const { spawn, execFileSync } = require('child_process');
    const [audio, K = 4] = [rest[0], +(rest[1] || 4)];
    const pages = await Promise.all([...Array(K)].map(open));
    const N = Math.round(await pages[0].evaluate(() => TIMELINE.dur) * FPS), per = Math.ceil(N / K), segs = [];
    let done = 0;
    await Promise.all(pages.map(async (p, k) => {   // each worker renders one contiguous range, seeking only forward
      const seg = `${out}.seg${k}.mp4`; segs[k] = seg;
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg]);
      const closed = new Promise(r => ff.on('close', r));
      for (let f = k * per; f < Math.min(N, (k + 1) * per); f++) {
        await p.evaluate(([f, fps]) => renderFrame(f, fps), [f, FPS]);
        const buf = await p.screenshot({ type: 'jpeg', quality: 94 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (++done % 300 === 0) console.log(done, '/', N);
      }
      ff.stdin.end(); await closed;
    }));
    fs.writeFileSync(`${out}.txt`, segs.map(s => `file '${path.resolve(s)}'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${out}.txt`, '-i', audio,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
    segs.forEach(s => fs.unlinkSync(s)); fs.unlinkSync(`${out}.txt`);
    console.log('video', out, N, 'frames');
  }
  console.log('page errors:', errs.length ? errs : 'none');
  await b.close();
})();
