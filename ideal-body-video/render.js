// node render.js stills 1 5.5 ...  |  node render.js carousel  |  node render.js video
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const [,,mode,...rest]=process.argv;const FPS=30,N=70*FPS,K=4;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error(e));await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]).then(d=>Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});for(const t of rest)fs.writeFileSync(`stills/t${t}.jpg`,await grab(p,+t,.85));return b.close()}
 if(mode==='carousel'){const p=await mk();fs.mkdirSync('carousel',{recursive:true});for(let k=0;k<10;k++){const d=await p.evaluate(k=>slide(k),k);fs.writeFileSync(`carousel/slide-${String(k+1).padStart(2,'0')}.png`,Buffer.from(d.split(',')[1],'base64'))}return b.close()}
 // video: K pages render contiguous chunks, each piped straight into its own x264 segment
 const seg=Math.ceil(N/K);
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',`seg${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=k*seg;i<Math.min(N,(k+1)*seg);i++){if(!ff.stdin.write(await grab(p,i/FPS,.94)))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log('frame',i)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
 await b.close()})();
