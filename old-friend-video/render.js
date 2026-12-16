// pipeline: python3 prep.py && python3 timeline.py && python3 audio.py && node render.js video
// node render.js stills 3.5 8 20   -> stills/t*.jpg
// node render.js video             -> frames/*.jpg (60 fps), then old_friend_reel.mp4 with mix.wav
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {spawnSync}=require('child_process');
const [,,mode,...rest]=process.argv;const FPS=60;
(async()=>{const b=await chromium.launch();
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
  // serve the folder over a fake origin so the canvas is not tainted by file:// images
  await p.route('http://v/**',r=>r.fulfill({path:path.join(__dirname,decodeURIComponent(new URL(r.request().url()).pathname))}));
  p.on('pageerror',e=>console.error('page:',e.message));
  await p.goto('http://v/scene.html');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});
  for(const t of rest.map(Number))fs.writeFileSync(`stills/t${t}.jpg`,Buffer.from((await grab(p,t,.85)).split(',')[1],'base64'));await b.close();return}
 const dur=await (await mk()).evaluate('TL.dur'),N=Math.round(dur*FPS),K=4;fs.mkdirSync('frames',{recursive:true});
 let done=0;const t0=Date.now();
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K){const f=`frames/f${String(i).padStart(5,'0')}.jpg`;
  if(!fs.existsSync(f))fs.writeFileSync(f,Buffer.from((await grab(p,i/FPS,.94)).split(',')[1],'base64'));
  if(++done%600===0)console.log(`${done}/${N} frames, ${((Date.now()-t0)/1000).toFixed(0)}s`)}}));
 await b.close();
 const r=spawnSync('ffmpeg',['-y','-v','error','-framerate',String(FPS),'-i','frames/f%05d.jpg','-i','mix.wav','-map','0:v','-map','1:a',
  '-c:v','libx264','-preset','slow','-crf','18','-maxrate','25M','-bufsize','50M','-pix_fmt','yuv420p','-profile:v','high','-r',String(FPS),
  '-c:a','aac','-b:a','320k','-ar','48000','-movflags','+faststart','-shortest','old_friend_reel.mp4'],{stdio:'inherit'});
 process.exit(r.status)})();
