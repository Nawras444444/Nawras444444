// Render index.html to frames -> MP4 segments in parallel. node src/render.js [workers]
const {chromium}=require('playwright'); const {spawn}=require('child_process'); const path=require('path'); const fs=require('fs');
const FPS=30, W=+(process.argv[2]||4);
(async()=>{
  const b=await chromium.launch();
  const probe=await b.newPage(); await probe.goto('file://'+path.resolve('index.html')+'?render=1');
  const D=await probe.evaluate(()=>window.__D); const sfx=await probe.evaluate(()=>window.__SFX);
  fs.writeFileSync('build/sfx.json',JSON.stringify(sfx)); await probe.close();
  const N=Math.round(D*FPS), per=Math.ceil(N/W); fs.mkdirSync('build/seg',{recursive:true});
  const t0=Date.now();
  await Promise.all([...Array(W).keys()].map(async w=>{
    const a=w*per, z=Math.min(N,a+per);
    const p=await b.newPage({viewport:{width:1080,height:1920}});
    await p.goto('file://'+path.resolve('index.html')+'?render=1'); await p.evaluate(()=>window.__ready);
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',
      '-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',`build/seg/s${w}.mp4`]);
    for(let f=a;f<z;f++){
      await p.evaluate(t=>window.__seek(t),f/FPS);
      const buf=await p.screenshot({type:'jpeg',quality:94});
      if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
      if(w===0&&f%150===0) console.log(`w0 ${f-a}/${z-a} ${((Date.now()-t0)/1000)|0}s`);
    }
    ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await p.close();
  }));
  fs.writeFileSync('build/seg/list.txt',[...Array(W).keys()].map(w=>`file 's${w}.mp4'`).join('\n'));
  console.log('frames',N,'done in',((Date.now()-t0)/1000)|0,'s'); await b.close();
})();
