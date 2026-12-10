// node render.js stills t1 t2 ...  |  node render.js  (all frames -> frames/)
const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});
   for(const t of rest.map(Number))fs.writeFileSync(`stills/t${t}.jpg`,Buffer.from((await grab(p,t,.85)).split(',')[1],'base64'));await b.close();return}
 const FPS=30,N=Math.round(95*FPS),K=4;fs.mkdirSync('frames',{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
   for(let i=k;i<N;i+=K)fs.writeFileSync(`frames/f${String(i).padStart(5,'0')}.jpg`,Buffer.from((await grab(p,i/FPS,.93)).split(',')[1],'base64'))}));
 await b.close()})();
