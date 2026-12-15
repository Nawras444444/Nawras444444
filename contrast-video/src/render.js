// node src/render.js stills 1.2 3.5 …   -> stills/t1.2.jpg …
// node src/render.js video out.mp4 [audio.wav] [bitrate]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),[,,mode,...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+ROOT+'/index.html');await p.waitForFunction('window.ready');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]).then(d=>Buffer.from(d.split(',')[1],'base64'));
 if(mode==='events'){const p=await mk();fs.writeFileSync(rest[0],JSON.stringify(await p.evaluate('EVENTS')));return b.close()}
 if(mode==='stills'){const p=await mk();fs.mkdirSync(ROOT+'/stills',{recursive:true});for(const t of rest)fs.writeFileSync(`${ROOT}/stills/t${t}.jpg`,await grab(p,+t,.88));return b.close()}
 const [out,audio,br='20M']=rest,FPS=30,K=4,pages=await Promise.all([...Array(K)].map(mk)),N=Math.round(await pages[0].evaluate('END')*FPS);
 const args=['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-',...(audio?['-i',audio]:[]),
  '-c:v','libx264','-preset','medium','-b:v',br,'-maxrate','25M','-bufsize','40M','-pix_fmt','yuv420p','-profile:v','high','-r',FPS,
  ...(audio?['-c:a','aac','-b:a','256k','-ar','48000','-shortest']:[]),'-movflags','+faststart',out].map(String);
 const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']}),done=new Promise(r=>ff.on('close',r));
 const buf=new Map();let next=0;const t0=Date.now();
 const flush=async()=>{while(buf.has(next)){const d=buf.get(next);buf.delete(next++);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));
  if(next%300===0)console.log(`frame ${next}/${N} ${((Date.now()-t0)/1000).toFixed(0)}s`)}};
 let writing=Promise.resolve();
 await Promise.all(pages.map(async(p,k)=>{for(let i=k;i<N;i+=K){while(i-next>48)await new Promise(r=>setTimeout(r,20));
  buf.set(i,await grab(p,i/FPS,.95));writing=writing.then(flush)}}));
 await writing;ff.stdin.end();await b.close();process.exit(await done)})();
