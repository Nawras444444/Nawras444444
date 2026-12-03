// Usage: node render.js stills 1.5 6 ...   |   node render.js video [fps]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,mode='video',...rest]=process.argv;
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
    p.on('pageerror',e=>console.error('PAGEERR',e.message));
    await p.goto('file://'+path.join(__dirname,'index.html')+'?render=1');await p.waitForFunction('window.ready===true',null,{timeout:60000});return p};
  if(mode==='stills'){const p=await mk();const out=rest.shift();fs.mkdirSync(out,{recursive:true});
    for(const t of rest.map(Number)){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`${out}/t${t.toFixed(2)}.jpg`,type:'jpeg',quality:80});}
    await b.close();return}
  const FPS=Number(rest[0]||30),N=Math.round(await (await mk()).evaluate('DURATION')*FPS),dir=path.join(__dirname,'.frames');
  fs.mkdirSync(dir,{recursive:true});const K=4;let done=0;
  await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
    for(let i=k;i<N;i+=K){await p.evaluate(t=>seek(t),i/FPS);
      await p.screenshot({path:`${dir}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});
      if(++done%150===0)console.log(done,'/',N);}}));
  await b.close();console.log('frames done',N);
})();
