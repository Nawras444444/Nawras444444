// Render stills at given seconds for visual QA: node shots.js out_dir t1 t2 ...
const {chromium} = require('playwright');
(async () => {
  const [, , out, ...ts] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html?render');
  await p.waitForFunction('window.ready', null, {timeout: 60000});
  for (const t of ts) { await p.evaluate(f => renderFrame(f), Math.round(t * 30)); await p.screenshot({path: `${out}/t${t}.jpg`, type: 'jpeg', quality: 70}); }
  await b.close();
})();
