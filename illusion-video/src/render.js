// node src/render.js stills 1.5 4 ...   -> out/stills/t<sec>.jpg (quick checks)
// node src/render.js frames             -> out/frames/f00000.jpg ... + out/cues.json (for mix.py)
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), OUT = path.join(R, 'out');
const URL = 'file://' + path.join(R, 'dist/fractured-context-illusion.html') + '?render';
const [mode, ...rest] = process.argv.slice(2), FPS = 30, K = +(process.env.K || 4);

(async () => {
  const b = await chromium.launch();
  const page = async () => {
    const p = await b.newPage({viewport: {width: 1080, height: 1920}});
    p.on('pageerror', e => console.error('pageerror', e.message));
    await p.goto(URL);
    await p.waitForFunction('window.ready === true', null, {timeout: 30000});
    return p;
  };
  const shot = async (p, t, file, quality) => {
    await p.evaluate(t => window.seek(t), t);
    await p.screenshot({path: file, type: 'jpeg', quality});
  };
  if (mode === 'stills') {
    fs.mkdirSync(path.join(OUT, 'stills'), {recursive: true});
    const p = await page();
    for (const t of rest.map(Number)) await shot(p, t, path.join(OUT, 'stills', `t${t}.jpg`), 82);
  } else {
    fs.mkdirSync(path.join(OUT, 'frames'), {recursive: true});
    const p0 = await page();
    const {D, cues} = await p0.evaluate(() => ({D: window.DUR, cues: window.CUES}));
    fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(cues));
    const N = Math.round(D * FPS);
    const pages = [p0, ...(await Promise.all([...Array(K - 1)].map(page)))];
    let done = 0;
    await Promise.all(pages.map(async (p, k) => {
      for (let i = k; i < N; i += K) {
        await shot(p, i / FPS, path.join(OUT, 'frames', `f${String(i).padStart(5, '0')}.jpg`), 93);
        if (++done % 150 === 0) console.log(`${done}/${N}`);
      }
    }));
  }
  await b.close();
})();
