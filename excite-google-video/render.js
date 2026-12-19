// Frame-exact renderer: seek(t) per frame in headless Chromium, JPEG frames piped to ffmpeg.
//   node render.js stills t1 t2 ...   -> out/stills/*.jpg
//   node render.js video [workers] [segs]  -> out/seg*.mp4 + out/sfx.json (clean picture, no subtitles); segs e.g. 3 or 0,2 re-renders only those
//   node render.js subs               -> out/subs/{both,en,es}_NN.png (transparent subtitle strips)
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
const [,,mode,...rest]=process.argv;
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox']});
  const mk=async q=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('[page]',m.text())});
    p.on('pageerror',e=>console.log('[pageerror]',e.message));await p.goto('file://'+__dirname+'/scene.html?'+(q||'subs=none'));await p.waitForFunction('window.ready',null,{timeout:180000});return p};
  if(mode==='stills'){const p=await mk(rest[0]==='subs'?'subs=both':'');fs.mkdirSync('out/stills',{recursive:true});
    for(const t of rest.filter(x=>x!=='subs')){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`out/stills/t${t}.jpg`,type:'jpeg',quality:80})}}
  if(mode==='video'){const p0=await mk();const total=await p0.evaluate(()=>TOTAL),N=Math.round(total*30);
    fs.writeFileSync('out/sfx.json',JSON.stringify(await p0.evaluate(()=>SFX)));await p0.close();
    const K=+rest[0]||3,per=Math.ceil(N/K);console.log('frames',N);
    const only=rest[1]!=null?rest[1].split(',').map(Number):null; // re-render just these segments
    await Promise.all([...Array(K).keys()].filter(k=>!only||only.includes(k)).map(async k=>{const p=await mk(),a=k*per,z=Math.min(N,a+per);
      const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-r','30',`out/seg${k}.mp4`],{stdio:['pipe','inherit','inherit']});
      for(let i=a;i<z;i++){await p.evaluate(t=>seek(t),i/30);const buf=await p.screenshot({type:'jpeg',quality:94});
        if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%300===0)console.log('w',k,i)}
      ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
    fs.writeFileSync('out/segs.txt',[...Array(K).keys()].map(k=>`file 'seg${k}.mp4'`).join('\n'))}
  if(mode==='subs'){fs.mkdirSync('out/subs',{recursive:true});const p=await mk('subs=both');await p.evaluate(()=>document.body.classList.add('subsonly'));
    const n=await p.evaluate(()=>L.length);
    for(const v of ['both','en','es'])for(let i=0;i<n;i++){await p.evaluate(([v,i])=>{window.SUBMODE=v;seek(L[i].start+.5)},[v,i]);
      await p.screenshot({path:`out/subs/${v}_${String(i).padStart(2,'0')}.png`,omitBackground:true,clip:{x:0,y:1280,width:1080,height:260}})}}
  await b.close()})();
