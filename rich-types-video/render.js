// node render.js            -> frames + rich_types_tiktok.mp4 (voice only, no music)
// node render.js stills 3 20 -> stills/t3.jpg, stills/t20.jpg for checks
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const [,, mode, ...rest]=process.argv;const FPS=30;
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/player.html?render');await p.waitForFunction('window.ready',null,{timeout:60000});return p};
 const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});for(const t of rest.map(Number))save(`${__dirname}/stills/t${t}.jpg`,await shot(p,t,.85));await b.close();return}
 const N=Math.ceil((await (await mk()).evaluate('DUR'))*FPS),dir='/tmp/rich-frames',K=4;fs.mkdirSync(dir,{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();for(let i=k;i<N;i+=K){save(`${dir}/f${String(i).padStart(5,'0')}.jpg`,await shot(p,i/FPS,.94));if(k===0&&i%600===0)console.log('frame',i,'/',N)}}));
 await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',dir+'/f%05d.jpg','-i',__dirname+'/assets/narration.m4a','-map','0:v','-map','1:a','-c:v','libx264','-preset','slow','-crf','19','-pix_fmt','yuv420p','-profile:v','high','-r',String(FPS),'-c:a','copy','-movflags','+faststart',__dirname+'/rich_types_tiktok.mp4'],{stdio:'inherit'});
 console.log('done')})();
