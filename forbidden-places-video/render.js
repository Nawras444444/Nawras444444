// node render.js stills t1 t2 ...  -> stills/t*.jpg
// node render.js frames            -> frames/f00000.jpg ... + cues.json
const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error('PAGE',e);process.exit(1)});
  // serve over a fake http origin so drawn images don't taint the canvas
  await p.route('http://scene.local/**',r=>r.fulfill({path:__dirname+decodeURIComponent(new URL(r.request().url()).pathname)}));await p.goto('http://scene.local/scene.html');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});for(const t of rest.map(Number)){const d=await shot(p,t,.85);fs.writeFileSync(`stills/t${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close();return}
 const p0=await mk();const dur=await p0.evaluate('window.DUR');fs.writeFileSync('cues.json',JSON.stringify(await p0.evaluate('window.CUES'),null,1));
 const FPS=30,N=Math.round(dur*FPS),K=4;fs.mkdirSync('frames',{recursive:true});let done=0;
 await Promise.all([...Array(K).keys()].map(async k=>{const p=k?await mk():p0;for(let i=k;i<N;i+=K){const f=`frames/f${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f)){done++;continue}
  const d=await shot(p,i/FPS,.93);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));if(++done%300===0)console.log(done,'/',N)}}));
 await b.close()})();
