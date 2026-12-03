// node src/stills.js t1 t2 ... -> build/stills/*.jpg + contact sheet
const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+path.resolve('index.html')+'?render=1'); await p.evaluate(()=>window.__ready);
  fs.mkdirSync('build/stills',{recursive:true});
  for(const t of process.argv.slice(2).map(Number)){
    await p.evaluate(t=>window.__seek(t),t); await p.waitForTimeout(30);
    await p.screenshot({path:`build/stills/${String(t).padStart(5,'0')}.jpg`,type:'jpeg',quality:80});
  }
  console.log(errs.length?errs.join('\n'):'no errors'); await b.close();
})();
