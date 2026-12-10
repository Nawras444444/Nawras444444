// node render.js stills 3 16 40   -> stills/t3.jpg ...
// node render.js video <outdir>   -> <outdir>/chunk0..3.mp4 + tb.txt (A->B switch times for the click track)
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const [,,mode,...rest]=process.argv;const FPS=30,END=219.5,N=Math.round(END*FPS),K=4;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]).then(d=>Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});for(const t of rest)fs.writeFileSync(`${__dirname}/stills/t${t}.jpg`,await shot(p,+t,.85));return b.close()}
 const out=rest[0];
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();if(!k)fs.writeFileSync(out+'/tb.txt',(await p.evaluate('TB')).join('\n')+'\n');
  const a=Math.floor(N*k/K),z=Math.floor(N*(k+1)/K);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',`${out}/chunk${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((r,j)=>ff.on('close',c=>c?j(new Error('ffmpeg '+c)):r()));
  for(let i=a;i<z;i++){if(!ff.stdin.write(await shot(p,i/FPS,.92)))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await done}));
 await b.close()})();
