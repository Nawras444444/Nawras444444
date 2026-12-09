// node render.js stills 2 21 50   -> stills/t2.jpg ...
// node render.js frames            -> frames/f00000.jpg … (3600), then see ffmpeg line below
// ffmpeg -framerate 30 -i frames/f%05d.jpg -i assets/narration.mp3 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart mikaela_birthday.mp4
const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,...rest]=process.argv;const FPS=30,N=120*FPS,K=+(process.env.K||4);
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
 const errs=[];
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await p.goto('file://'+__dirname+'/index.html?render');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const shot=async(p,t,file,q)=>{await p.evaluate(t=>window.seekTo(t),t);await p.screenshot({path:file,type:'jpeg',quality:q,clip:{x:0,y:0,width:1080,height:1920}})};
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});
  for(const t of rest.map(Number))await shot(p,t,`${__dirname}/stills/t${t}.jpg`,80);
  console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no errors');await b.close();return}
 const OUT=process.env.OUT||__dirname+'/frames';fs.mkdirSync(OUT,{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
  for(let i=k;i<N;i+=K)await shot(p,i/FPS,`${OUT}/f${String(i).padStart(5,'0')}.jpg`,92)}));
 console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no errors');await b.close()})();
