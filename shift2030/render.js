// node render.js stills 0.5 3 ...   -> stills/tX.jpg
// node render.js                    -> frames/fNNNNN.jpg (30fps, whole timeline)
const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('PAGE',e.message));await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const shot=async(p,t,q)=>{const d=await p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);return Buffer.from(d.split(',')[1],'base64')};
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});for(const t of rest.map(Number))fs.writeFileSync(`stills/t${t.toFixed(2)}.jpg`,await shot(p,t,.95));await b.close();return}
 const FPS=30,N=Math.round(await (await mk()).evaluate('TL.dur')*FPS),K=4;fs.mkdirSync('frames',{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K)fs.writeFileSync(`frames/f${String(i).padStart(5,'0')}.jpg`,await shot(p,i/FPS,.94))}));
 await b.close()})();
