// node render.js stills 3 23.6 ...   -> stills/t<sec>.jpg
// node render.js                     -> video.mp4 (60 fps, silent; mux.sh adds audio)
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const TL=JSON.parse(fs.readFileSync(__dirname+'/timeline.json','utf8'));const FPS=60,K=4;
const [,,mode,...rest]=process.argv;
(async()=>{
  const b=await chromium.launch({args:['--allow-file-access-from-files']});
  const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
    await p.addInitScript(`window.TL=${JSON.stringify(TL)}`);
    await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
  const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
  if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});
    for(const t of rest)fs.writeFileSync(`${__dirname}/stills/t${t}.jpg`,Buffer.from((await grab(p,+t,.85)).split(',')[1],'base64'));
    return b.close()}
  const N=Math.round(TL.end*FPS);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-',
    '-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-r',FPS,__dirname+'/video.mp4'],{stdio:['pipe','inherit','inherit']});
  const done=new Map();let next=0;
  const flush=async()=>{while(done.has(next)){const buf=done.get(next);done.delete(next);next++;
    if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(next%600===0)console.log(`${next}/${N}`)}};
  await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
    for(let i=k;i<N;i+=K){while(i-next>240)await new Promise(r=>setTimeout(r,20));   // bound memory
      done.set(i,Buffer.from((await grab(p,i/FPS,.94)).split(',')[1],'base64'));await flush()}}));
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
})();
