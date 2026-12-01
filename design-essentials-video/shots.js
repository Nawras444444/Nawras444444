// node shots.js OUTDIR t1 t2 ... : stills at given seconds (render mode, 1080x1920)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', m => m.type()==='error' && console.error('CONSOLE', m.text())); pg.on('pageerror', e => console.error('ERR', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'index.html') + '?render=1');
  await pg.evaluate(() => window.ready);
  for (const t of ts) { await pg.evaluate(t => window.seek(+t), t); await pg.screenshot({ path: `${out}/s-${t}.jpg`, type: 'jpeg', quality: 70 }); }
  await b.close();
})();
