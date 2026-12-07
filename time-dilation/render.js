// node render.js stills 1.5 9 20   -> stills/t*.jpg
// node render.js video             -> time-dilation.mp4 (30fps, voiceover muxed)
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path'), {spawn} = require('child_process');
const [, , mode = 'video', ...rest] = process.argv;
const FPS = 30, DUR = 70, N = DUR * FPS, K = 4;
(async () => {
  const b = await chromium.launch();
  const mk = async () => {
    const p = await b.newPage({viewport: {width: 1080, height: 1920}});
    await p.goto('file://' + path.join(__dirname, 'index.html') + '?render');
    await p.waitForFunction('window.ready === true');
    return p;
  };
  const shot = async (p, t) => { await p.evaluate(t => renderAt(t), t); return p.screenshot({type: 'jpeg', quality: 92}); };
  if (mode === 'stills') {
    const p = await mk(); fs.mkdirSync(path.join(__dirname, 'stills'), {recursive: true});
    for (const t of rest.map(Number)) fs.writeFileSync(path.join(__dirname, `stills/t${t}.jpg`), await shot(p, t));
    return b.close();
  }
  const dir = path.join(__dirname, 'frames'); fs.mkdirSync(dir, {recursive: true});
  await Promise.all([...Array(K).keys()].map(async k => {
    const p = await mk();
    for (let i = k; i < N; i += K) fs.writeFileSync(`${dir}/f${String(i).padStart(5, '0')}.jpg`, await shot(p, i / FPS));
  }));
  await b.close();
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/f%05d.jpg`, '-i', path.join(__dirname, 'assets/vo.mp3'),
    '-af', 'apad', '-t', String(DUR), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
    path.join(__dirname, 'time-dilation.mp4')], {stdio: 'inherit'});
  ff.on('close', c => { if (c === 0) fs.rmSync(dir, {recursive: true}); process.exit(c); });
})();
