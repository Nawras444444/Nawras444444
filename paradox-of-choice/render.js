// Usage: node render.js stills 0 5.5 ...   |   node render.js frames <outDir>
// Renders index.html?render deterministically (window.seek(t)) at 1080x1920.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,mode,...rest]=process.argv;
(async()=>{
  const b=await chromium.launch();
  const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
    await p.goto('file://'+path.join(__dirname,'index.html')+'?render');await p.waitForFunction('window.ready===true',null,{timeout:60000});return p};
  if(mode==='stills'){const p=await mk();const out=process.env.OUT||'stills';fs.mkdirSync(out,{recursive:true});
    for(const t of rest.map(Number)){await p.evaluate(t=>window.seek(t),t);await p.screenshot({path:`${out}/t${t}.jpg`,type:'jpeg',quality:85})}
    if(process.env.EVENTS)fs.writeFileSync(process.env.EVENTS,JSON.stringify(await p.evaluate('window.EVENTS')));
    return b.close()}
  const out=rest[0]||'frames',FPS=30,N=Math.round((await (await mk()).evaluate('window.DUR'))*FPS),K=4;fs.mkdirSync(out,{recursive:true});
  await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
    for(let i=k;i<N;i+=K){await p.evaluate(t=>window.seek(t),i/FPS);await p.screenshot({path:`${out}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});if(k===0&&i%300===0)console.log('frame',i,'/',N)}}));
  await b.close();
})();
