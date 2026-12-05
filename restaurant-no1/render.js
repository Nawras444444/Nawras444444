// Offline render: node render.js [out.mp4] [fps] — frame-exact seek of index.html, piped to ffmpeg, voice muxed.
const {chromium}=require('playwright');const {spawn,execFileSync}=require('child_process');const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.argv[2]||'restaurant_no1_tiktok.mp4'),FPS=+(process.argv[3]||30),K=4,DIR=__dirname,TMP=OUT+'.parts';
(async()=>{
  fs.mkdirSync(TMP,{recursive:true});
  const b=await chromium.launch();
  const N=await (async()=>{const p=await b.newPage();await p.goto('file://'+DIR+'/index.html?clean=1');await p.waitForFunction('window.ready');const d=await p.evaluate('window.DUR');await p.close();return Math.round(d*FPS)})();
  const per=Math.ceil(N/K);
  await Promise.all([...Array(K).keys()].map(async k=>{
    const a=k*per,z=Math.min(N,a+per);if(a>=z)return;
    const p=await b.newPage({viewport:{width:1080,height:1920}});
    await p.goto('file://'+DIR+'/index.html?clean=1');await p.waitForFunction('window.ready');
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p',`${TMP}/p${k}.mp4`]);
    const done=new Promise(r=>ff.on('close',r));
    for(let i=a;i<z;i++){
      await p.evaluate(t=>window.seek(t),i/FPS);
      const buf=await p.screenshot({type:'jpeg',quality:95});
      if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
      if(i%150===0) console.log(`worker ${k}: frame ${i}/${N}`);
    }
    ff.stdin.end();await done;await p.close();
  }));
  await b.close();
  fs.writeFileSync(`${TMP}/list.txt`,[...Array(K).keys()].filter(k=>fs.existsSync(`${TMP}/p${k}.mp4`)).map(k=>`file 'p${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${TMP}/list.txt`,'-i',DIR+'/voice.mp3','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',OUT]);
  fs.rmSync(TMP,{recursive:true,force:true});
  console.log('done',OUT);
})();
