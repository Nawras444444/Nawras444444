// Frame capture for index.html.
//   node render.js stills OUTDIR t1 t2 ...   -> OUTDIR/t<sec>.jpg
//   node render.js video FRAMEDIR [fps] [workers] -> FRAMEDIR/f00000.jpg ...
// Expects index.html served at http://127.0.0.1:8765/ (python3 -m http.server 8765).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = 'http://127.0.0.1:8765/index.html?raw=1&loop=0&t=0';
const [, , mode, out, ...rest] = process.argv;

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--force-color-profile=srgb'] });
  const mk = async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(URL);
    await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
    return page;
  };
  fs.mkdirSync(out, { recursive: true });
  const shot = async (page, t, file) => {
    await page.evaluate(t => window.seek(t), t);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: file, type: 'jpeg', quality: 93 });
  };
  if (mode === 'stills') {
    const page = await mk();
    for (const t of rest.map(Number)) await shot(page, t, path.join(out, `t${t.toFixed(2)}.jpg`));
  } else {
    const fps = Number(rest[0] || 30), K = Number(rest[1] || 4);
    const N = Math.round(66.0 * fps);
    let done = 0;
    await Promise.all([...Array(K).keys()].map(async k => {
      const page = await mk();
      for (let i = k; i < N; i += K) {
        await shot(page, i / fps, path.join(out, `f${String(i).padStart(5, '0')}.jpg`));
        if (++done % 150 === 0) console.log(`${done}/${N}`);
      }
    }));
  }
  await browser.close();
})();
