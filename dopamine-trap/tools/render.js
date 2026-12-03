// Frame-accurate renderer for index.html (GSAP timeline is seeked per frame).
// Usage:
//   node tools/render.js stills <outDir> t1 t2 ...      -> JPG stills at given seconds
//   node tools/render.js frames <outDir> [fps] [workers] -> every frame as JPG + cues.json
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [, , mode, outDir, ...rest] = process.argv;
const page_url = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?render';

async function openPage(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await p.goto(page_url);
  await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  return p;
}

async function shot(p, t, file, q = 92) {
  await p.evaluate(t => window.__seek(t), t);
  await p.screenshot({ path: file, type: 'jpeg', quality: q });
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu-vsync'] });
  if (mode === 'stills') {
    const p = await openPage(browser);
    for (const t of rest.map(Number)) await shot(p, t, path.join(outDir, `t${t.toFixed(2)}.jpg`), 85);
  } else if (mode === 'frames') {
    const fps = +(rest[0] || 30), K = +(rest[1] || 4);
    const probe = await openPage(browser);
    const dur = await probe.evaluate('window.DURATION');
    fs.writeFileSync(path.join(outDir, 'cues.json'), JSON.stringify(await probe.evaluate('window.SFX_CUES')));
    await probe.close();
    const N = Math.round(dur * fps);
    let done = 0; const t0 = Date.now();
    await Promise.all([...Array(K).keys()].map(async k => {
      const p = await openPage(browser);
      for (let i = k; i < N; i += K) {
        await shot(p, i / fps, path.join(outDir, `f${String(i).padStart(5, '0')}.jpg`));
        if (++done % 150 === 0) console.log(`${done}/${N} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
    }));
    console.log(`done ${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await browser.close();
})();
