// Usage: node render.js stills OUTDIR t1 t2 ...   |   node render.js frames OUTDIR [workers]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const [, , mode, outDir, ...rest] = process.argv;
const root = __dirname, FPS = 30;
const types = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } });
});
(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://127.0.0.1:${srv.address().port}/scene.html?render`;
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.error('PAGE', e.message)); await p.goto(url); await p.waitForFunction('window.ready'); return p; };
  const grab = (p, t, q) => p.evaluate(([t, q]) => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', q); }, [t, q]);
  fs.mkdirSync(outDir, { recursive: true });
  if (mode === 'stills') {
    const p = await mk();
    for (const t of rest.map(Number)) fs.writeFileSync(`${outDir}/t${t.toFixed(2)}.jpg`, Buffer.from((await grab(p, t, 0.85)).split(',')[1], 'base64'));
  } else {
    const K = +(rest[0] || 4), dur = await (await mk()).evaluate('window.DUR'), N = Math.round(dur * FPS);
    let done = 0;
    await Promise.all([...Array(K).keys()].map(async k => {
      const p = await mk();
      for (let i = k; i < N; i += K) {
        fs.writeFileSync(`${outDir}/f${String(i).padStart(5, '0')}.jpg`, Buffer.from((await grab(p, i / FPS, 0.94)).split(',')[1], 'base64'));
        if (++done % 300 === 0) console.log(done, '/', N);
      }
    }));
  }
  await b.close(); srv.close();
})();
