// Usage: node render.js stills 3 15 ...   |   node render.js frames [fps]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , mode, ...rest] = process.argv;
const FILE = 'file://' + path.join(__dirname, 'choice_paralysis.html') + '?render';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const errs = [];
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto(FILE); await p.waitForFunction('window.ready === true', null, { timeout: 60000 }); return p; };
  if (mode === 'stills') {
    const out = process.env.OUT || 'stills'; fs.mkdirSync(out, { recursive: true }); const p = await mk();
    for (const t of rest.map(Number)) { await p.evaluate(t => seekTo(t), t); await p.screenshot({ path: `${out}/t${String(t).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
  } else {
    const FPS = +(rest[0] || 30), N = Math.round(await (await mk()).evaluate('DURATION') * FPS), K = 4;
    fs.mkdirSync('frames', { recursive: true });
    await Promise.all([...Array(K).keys()].map(async k => { const p = await mk(); for (let i = k; i < N; i += K) { await p.evaluate(t => seekTo(t), i / FPS); await p.screenshot({ path: `frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); if (k === 0 && i % 300 === 0) console.log('frame', i, '/', N); } }));
  }
  if (errs.length) console.log('PAGE ERRORS:', [...new Set(errs)].join('\n'));
  await b.close();
})();
