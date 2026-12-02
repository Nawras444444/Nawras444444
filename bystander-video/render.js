// node render.js stills 1.2 5 9 ...   -> stills/t<sec>.jpg
// node render.js video                -> segments rendered in parallel, piped into ffmpeg, then concatenated
const {chromium}=require('playwright');const fs=require('fs');const {spawn,execFileSync}=require('child_process');
const [,,mode,...rest]=process.argv;const FPS=30;
const T=JSON.parse(fs.readFileSync(__dirname+'/timing.js','utf8').replace(/^window.TIMING=/,'').replace(/;\s*$/,''));
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
  await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});
  for(const t of rest.map(Number)){const d=await grab(p,t,.85);fs.writeFileSync(`${__dirname}/stills/t${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
  await b.close();return}
 const N=Math.round(T.dur*FPS),K=4,seg=Math.ceil(N/K);fs.mkdirSync(__dirname+'/build',{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();const a=k*seg,e=Math.min(N,a+seg);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r',String(FPS),`${__dirname}/build/seg${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=a;i<e;i++){const d=await grab(p,i/FPS,.94);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150===0)console.log('frame',i,'/',N)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
 await b.close();
 fs.writeFileSync(__dirname+'/build/list.txt',[...Array(K).keys()].map(k=>`file 'seg${k}.mp4'`).join('\n'));
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',__dirname+'/build/list.txt','-c','copy',__dirname+'/build/video.mp4']);
 console.log('done',N,'frames')})();
