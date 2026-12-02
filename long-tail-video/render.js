// Usage: node render.js stills 1 5.2 ...   -> stills/t<sec>.jpg
//        node render.js frames              -> frames/f00000.jpg ... (30 fps)
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [, , mode, ...rest] = process.argv;
const FPS = 30, K = 4;
const types = {'.html': 'text/html', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png'};
const srv = http.createServer((q, r) => {
  const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream'}); r.end(d); });
});
const grab = (p, t, q) => p.evaluate(([t, q]) => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', q); }, [t, q]);
const save = (f, d) => fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
srv.listen(0, async () => {
  const url = `http://127.0.0.1:${srv.address().port}/scene.html`;
  const b = await chromium.launch({args: ['--no-sandbox']});
  const mk = async () => { const p = await b.newPage({viewport: {width: 1080, height: 1920}});
    p.on('pageerror', e => console.error('pageerror', e.message));
    await p.goto(url); await p.waitForFunction('window.ready'); return p; };
  if (mode === 'stills') {
    const p = await mk(); fs.mkdirSync('stills', {recursive: true});
    for (const t of rest.map(Number)) save(`stills/t${t}.jpg`, await grab(p, t, 0.85));
  } else {
    const p0 = await mk(); const N = Math.round(await p0.evaluate('END') * FPS); await p0.close();
    fs.mkdirSync('frames', {recursive: true});
    await Promise.all([...Array(K).keys()].map(async k => { const p = await mk();
      for (let i = k; i < N; i += K) save(`frames/f${String(i).padStart(5, '0')}.jpg`, await grab(p, i / FPS, 0.93)); }));
    console.log('frames', N);
  }
  await b.close(); srv.close();
});
