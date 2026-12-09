// usage: node render.js stills <out> t1 t2 ...  |  node render.js frames <out>
const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,out,...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 fs.mkdirSync(out,{recursive:true});
 if(mode==='stills'){const p=await mk();for(const t of rest.map(Number)){const d=await shot(p,t,.85);fs.writeFileSync(`${out}/t${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close();return}
 const p0=await mk();const FPS=30,N=Math.round(await p0.evaluate('END')*FPS),K=4;await p0.close();
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K){const d=await shot(p,i/FPS,.93);fs.writeFileSync(`${out}/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}}));
 await b.close()})();
