// node render.js stills 3 20 50   -> stills/t3.jpg ...
// node render.js video            -> frames piped to ffmpeg -> video_noaudio.mp4
const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]).then(d=>Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});for(const t of rest.map(Number))fs.writeFileSync(`${__dirname}/stills/t${t}.jpg`,await grab(p,t,.85));await b.close();return}
 const FPS=30,dur=await (await mk()).evaluate('window.DUR'),N=Math.ceil(dur*FPS),K=6;
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',__dirname+'/video_noaudio.mp4'],{stdio:['pipe','inherit','inherit']});
 const pages=await Promise.all([...Array(K)].map(mk));
 for(let i=0;i<N;i+=K){const bufs=await Promise.all(pages.map((p,k)=>i+k<N?grab(p,(i+k)/FPS,.94):null));
  for(const x of bufs)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r));
  if(i%300<K)console.log(`frame ${i}/${N}`)}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})();
