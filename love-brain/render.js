// Render index.html frame-by-frame to a silent MP4 + events.json: node render.js out.mp4
const {chromium} = require('playwright'); const {spawn} = require('child_process'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || 'video_silent.mp4', K = 4;
  const b = await chromium.launch();
  const pages = await Promise.all([...Array(K)].map(async () => {
    const p = await b.newPage({viewport: {width: 1080, height: 1920}});
    p.on('pageerror', e => { console.error('page error', e.message); process.exit(1); });
    await p.goto('file://' + __dirname + '/index.html?render'); await p.waitForFunction('window.ready', null, {timeout: 60000});
    return p;
  }));
  const N = await pages[0].evaluate('N');
  fs.writeFileSync(__dirname + '/events.json', JSON.stringify(await pages[0].evaluate('EVENTS')));
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const t0 = Date.now();
  for (let f = 0; f < N; f += K) {
    const shots = await Promise.all(pages.map((p, k) => f + k < N ? p.evaluate(i => renderFrame(i), f + k).then(() => p.screenshot({type: 'jpeg', quality: 92})) : null));
    for (const s of shots) if (s && !ff.stdin.write(s)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
