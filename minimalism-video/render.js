const {chromium}=require('playwright');const fs=require('fs');
const [,, mode, ...rest]=process.argv;
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/scene.html');await p.waitForFunction('window.ready');
  if(!await p.evaluate('window.fontsOk'))throw new Error('Tajawal failed to load');return p};
 const grab=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q)},[t,q]);
 const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 if(mode==='stills'){const p=await mk();fs.mkdirSync(__dirname+'/stills',{recursive:true});for(const t of rest.map(Number))save(`${__dirname}/stills/t${t}.jpg`,await grab(p,t,.85));await b.close();return}
 const FPS=30,K=4;const p0=await mk();const N=Math.round(await p0.evaluate('window.DUR')*FPS);fs.mkdirSync(__dirname+'/frames',{recursive:true});
 await Promise.all([...Array(K).keys()].map(async k=>{const p=k?await mk():p0;for(let i=k;i<N;i+=K)save(`${__dirname}/frames/f${String(i).padStart(5,'0')}.jpg`,await grab(p,i/FPS,.93))}));
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});
