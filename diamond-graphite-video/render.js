// usage: node render.js stills 1 3.5 ...   |   node render.js frames
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [,,mode,...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('ERR',e.message));
  await p.goto('file://'+path.join(__dirname,'scene.html'));await p.waitForFunction('window.ready',null,{timeout:120000});return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});
  for(const t of rest.map(Number)){const d=await grab(p,t,.85);fs.writeFileSync(`stills/t${t.toFixed(2)}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close();return}
 const p0=await mk();const [D,FPS]=await p0.evaluate(()=>[window.D,window.FPS]);await p0.close();
 const N=Math.round(D*FPS),K=4;fs.mkdirSync('frames',{recursive:true});let done=0;
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K){if(fs.existsSync(`frames/f${String(i).padStart(5,'0')}.jpg`))continue;const d=await grab(p,i/FPS,.93);
  fs.writeFileSync(`frames/f${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(++done%150===0)console.log(done,'/',N)}}));
 await b.close()})();
