// node render.js stills [t ...]   -> stills/t<sec>.jpg (default: middle of every panel)
// node render.js frames <outdir>   -> <outdir>/f00000.jpg ... at 30 fps (then mux with ffmpeg, see README)
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
const [,, mode, ...rest] = process.argv;
const url = 'file://' + path.join(__dirname, 'index.html') + '?render';
(async () => {
  const b = await chromium.launch();
  const mk = async () => { const p = await b.newPage({viewport:{width:1080, height:1920}}); p.on('pageerror', e => console.error('pageerror:', e.message)); await p.goto(url); await p.waitForFunction('window.ready', null, {timeout:90000}); return p; };
  const shot = async (p, t, file) => { await p.evaluate(t => seek(t), t); await p.screenshot({path:file, type:'jpeg', quality:92}); };
  if (mode === 'stills') {
    const p = await mk(), dir = path.join(__dirname, 'stills'); fs.mkdirSync(dir, {recursive:true});
    const ts = rest.length ? rest.map(Number) : await p.evaluate(() => SC.flatMap(s => s.ps.map((t,j) => +((t + s.pe[j]) / 2).toFixed(2))));
    for (const t of ts) await shot(p, t, path.join(dir, `t${t}.jpg`));
  } else if (mode === 'frames') {
    const out = rest[0]; fs.mkdirSync(out, {recursive:true});
    const K = 4, pages = await Promise.all([...Array(K)].map(mk));
    const N = Math.round(await pages[0].evaluate('DUR') * 30);
    fs.writeFileSync(path.join(out, 'pops.json'), JSON.stringify(await pages[0].evaluate('POPS')));
    await Promise.all(pages.map(async (p,k) => { for (let i = k; i < N; i += K) await shot(p, i / 30, path.join(out, `f${String(i).padStart(5,'0')}.jpg`)); }));
  }
  await b.close();
})();
