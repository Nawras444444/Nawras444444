// usage: node render.js stills 1.5 9 ...   |   node render.js   (all frames -> frames/)
const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error(e));await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});for(const t of rest.map(Number))save(`stills/t${t}.jpg`,await grab(p,t,.85));await b.close();return}
 const p0=await mk();const FPS=30,N=Math.round(await p0.evaluate('TL.dur')*FPS);await p0.close();
 fs.mkdirSync('frames',{recursive:true});const K=4;
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K)save(`frames/f${String(i).padStart(5,'0')}.jpg`,await grab(p,i/FPS,.93))}));
 await b.close()})();
