// Render still frames of a poster animation for visual checking.
// Usage: node frames.js /abs/path/index.html OUT_DIR [t1 t2 ...]
// The page must honour ?t=<seconds> (freeze at that time). Defaults: 0.5 1.2 2 3 6
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [file, out = '.', ...ts] = process.argv.slice(2);
  const times = ts.length ? ts : ['0.5', '1.2', '2', '3', '6'];
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 800, height: 1060 } });
  for (const t of times) {
    await pg.goto('file://' + path.resolve(file) + '?t=' + t);
    await pg.waitForTimeout(300);
    const p = path.join(out, `frame-${t}s.png`);
    await pg.screenshot({ path: p });
    console.log(p);
  }
  await b.close();
})();
