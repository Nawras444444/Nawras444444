// usage: node render.js stills 3 12.5 ...   |   node render.js frames
const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});for(const t of rest.map(Number)){const d=await shot(p,t,.85);fs.writeFileSync(`${__dirname}/stills/t${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close();return}
 const FPS=30,END=await (await mk()).evaluate('END'),N=Math.ceil(END*FPS);fs.mkdirSync(__dirname+'/frames',{recursive:true});const K=4;
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K){const d=await shot(p,i/FPS,.92);fs.writeFileSync(`${__dirname}/frames/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}}));
 await b.close()})();
