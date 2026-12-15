// node render.js            -> frames/f00000.jpg ... (whole timeline, 4 pages in parallel)
// node render.js stills 1 7.9 -> stills/t1.jpg ...      node render.js boards -> carousel/board_1.jpg ...
// env Q=<dir> loads quadrants from another folder (preview with placeholder upscales)
const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,...rest]=process.argv;const Q=process.env.Q?'?q='+encodeURIComponent(process.env.Q):'';
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('pageerror',e.message));
  await p.goto('file://'+__dirname+'/scene.html'+Q);await p.waitForFunction('window.ready',null,{timeout:180000});return p};
 const grab=(p,fn,arg,q)=>p.evaluate(([fn,arg,q])=>{window[fn](arg);return document.getElementById('c').toDataURL('image/jpeg',q)},[fn,arg,q]);
 const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync('stills',{recursive:true});for(const t of rest)save(`stills/t${t}.jpg`,await grab(p,'draw',+t,.9));await b.close();return}
 if(mode==='boards'){const p=await mk();fs.mkdirSync('carousel',{recursive:true});for(let n=1;n<=8;n++)save(`carousel/board_${n}.jpg`,await grab(p,'board',n,.95));await b.close();return}
 const {dur,fps}=JSON.parse(fs.readFileSync(__dirname+'/edl.js','utf8').replace(/^EDL = /,'').replace(/;\s*$/,''));const N=Math.round(dur*fps),K=4;
 fs.mkdirSync('frames',{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=await mk();
  for(let i=k;i<N;i+=K){save(`frames/f${String(i).padStart(5,'0')}.jpg`,await grab(p,'draw',i/fps,.95));if(k===0&&i%300===0)console.log('frame',i,'/',N)}}));
 await b.close()})();
