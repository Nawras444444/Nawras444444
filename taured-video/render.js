// Usage: node render.js stills t1 t2 ...   -> 06_exports/stills/t<t>.jpg (preview)
//        node render.js sfx                 -> sfx.json (sound cues from the page)
//        node render.js video [workers]     -> 06_exports/video_silent.mp4
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), {spawn, execFileSync} = require('child_process');
const D = __dirname, OUT = path.join(D, '06_exports');
const [, , mode, ...rest] = process.argv;
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--no-sandbox', '--allow-file-access-from-files']});
  const mk = async () => {
    const p = await b.newPage({viewport: {width: 1080, height: 1920}, deviceScaleFactor: 1});
    p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
    await p.goto('file://' + path.join(D, 'scene.html'));
    await p.waitForFunction('window.ready === true', null, {timeout: 120000});
    return p;
  };
  if (mode === 'sfx') {
    const p = await mk();
    fs.writeFileSync(path.join(D, 'sfx.json'), JSON.stringify(await p.evaluate(() => window.SFX), null, 0));
    console.log('sfx.json written');
  } else if (mode === 'stills') {
    const p = await mk(); fs.mkdirSync(path.join(OUT, 'stills'), {recursive: true});
    for (const t of rest.map(Number)) {
      await p.evaluate(t => render(t), t);
      await p.screenshot({path: path.join(OUT, 'stills', `t${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 85});
    }
  } else if (mode === 'video') {
    const end = await (await mk()).evaluate(() => TL.end);
    const N = Math.round(end * 30), K = +(rest[0] || 3), per = Math.ceil(N / K);
    await Promise.all([...Array(K).keys()].map(async k => {
      const p = await mk(); const a = k * per, z = Math.min(N, a + per);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', path.join(OUT, `seg${k}.mp4`)], {stdio: ['pipe', 'inherit', 'inherit']});
      for (let i = a; i < z; i++) {
        await p.evaluate(t => render(t), i / 30);
        const buf = await p.screenshot({type: 'jpeg', quality: 95});
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (i % 300 === 0) console.log(`worker ${k}: frame ${i}/${z}`);
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
    }));
    fs.writeFileSync(path.join(OUT, 'segs.txt'), [...Array(K).keys()].map(k => `file 'seg${k}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'segs.txt'), '-c', 'copy', path.join(OUT, 'video_silent.mp4')]);
    console.log('video_silent.mp4 frames', N);
  }
  await b.close();
})();
