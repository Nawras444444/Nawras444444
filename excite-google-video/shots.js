// Per-shot motion design. Every cue is a spoken word of that shot's line (see data.js), so visuals follow the voice.
function buildShots(){
const OUT0=cue(31,'zinoulogic');window.OUT0=OUT0;
const capTop=sh=>sh.capEl&&!sh.capO.top?sh.capEl.getBoundingClientRect().top:subsTop(sh.i)-12;
const autoCap=(sh,words,o={})=>{const c=cap(sh,words,o);if(o.top!=null)c.style.top=o.top+'px';else c.style.bottom=(H-subsTop(sh.i)+10)+'px';return c};
const black={bg:'#111',fg:'#FAFAF7'},purple={bg:'#6B3FA0',fg:'#FAFAF7'},yellow={bg:'#F5C518',fg:'#111'};
const wh=(sh,t)=>t-sh.t0;
const fr=(type,x,y,w,h,o={})=>Object.assign({type,x,y,w,h},o);
const once=(t,a,d)=>Math.sin(Math.PI*P(t,a,d)); // 0->1->0 bump
const svgBox=(sh,o)=>{const s=$('div','el',sh.ui,{left:0,top:0,width:W+'px',height:H+'px',opacity:1});const g=sv('svg',{class:'abs',width:W,height:H},s);sh.items.push({el:s,upd:o.upd||(()=>{})});return g};
const drawPath=(g,d,attrs,at,dur,sh)=>{const p=sv('path',Object.assign({d,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},attrs),g);const Ln=p.getTotalLength();p.style.strokeDasharray=Ln;p.style.strokeDashoffset=Ln;sh.items.push({el:p,upd:t=>{p.style.strokeDashoffset=Ln*(1-eo(P(t,at,dur)))}});return p};
const whoosh=sh=>sfx(sh.t0,'whoosh');
let sh,ct,t;

// ===== S01 Google for sale, 1999 browser window =====
(()=>{let sh,ct,t;
sh=shot(0,{frame:fr('browser',65,240,950,760,{s:.92,cx:520,cy:560})});
autoCap(sh,[{w:'جوجل',c:'y',s:84},{w:'للبيع…',k:1,s:120,c:'w'},{w:'بأقل من',s:72,c:'k'},{w:'مليون',c:'r',k:1,s:112}]);
chip(sh,Object.assign({text:'1999',lz:1,size:64,x:540,y:205,at:cue(0,'عام')},black));
{const at=cue(0,'للبيع'),end=cueE(0,'مليون');sfx(at,'pop');
 const e=custom(sh,`<svg width="40" height="110" style="position:absolute;left:50%;top:-104px;margin-left:-20px;overflow:visible"><path d="M20,0 C24,40 16,70 20,104" stroke="#111" stroke-width="4" fill="none"/><circle cx="20" cy="0" r="7" fill="#111"/></svg>
  <div class="ink" style="background:#F5C518;padding:16px 34px 6px;text-align:center"><div style="font:700 38px 'IBM Plex Sans Arabic';direction:rtl">أقل من</div><div class="num" style="font-size:82px;line-height:1.05">$9,999,999</div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(310px,900px) translate(-50%,-50%) rotate(${-4+3*osc(t,1.6)}deg) scale(${s})`;e.style.transformOrigin='50% -100px';
  e.querySelector('.num').textContent=fmt(lerp(9999999,1000000,ui(P(t,at+.1,end-at-.1))))});
 for(let k=0;k<6;k++)sfx(lerp(at+.15,end,k/6),'tick',.6)}
move(sh,'tag',[880,546],t=>`rotate(${4*osc(wh(sh,t),1.6)*cl(wh(sh,t)/.4)}deg)`);
ov(sh,{x:476,y:428,w:7,h:42,css:{background:'#111'},upd:(t,e)=>{e.style.opacity=(Math.floor(t*2)%2)?0:1}});
})();

// ===== S02 the buyer refused =====
(()=>{let sh,ct,t;
sh=shot(1,{cx:600,cy:900});sh.grow=SHOTS[0].rect;
autoCap(sh,[{w:'والمشتري',s:76},{w:'رفض!',k:1,s:150,c:'y'}]);
stamp(sh,{text:'مرفوض',x:380,y:1010,at:cue(1,'رفض'),rot:-14,size:104});
move(sh,'palm',[630,880],t=>`rotate(${-3*once(t,cue(1,'رفض'),.45)}deg)`);
counter(sh,{x:290,y:320,at:cue(1,'أكثر'),end:cueE(1,'تريليونات'),from:0,to:3e12,suffix:'+',size:48});
arrow(sh,{from:[300,380],to:[520,1085],at:cueE(1,'تريليونات'),bend:.12});
})();

// ===== S03 who is he? chair with its back turned =====
(()=>{let sh,ct,t;
sh=shot(2,{frame:fr('white',97,330,886,830,{s:.86,cx:560,cy:820})});
custom(sh,'?',{font:'190px Lalezar',color:'#111',lineHeight:1},(t,e)=>{const[s,a]=pop(t,cue(2,'فمن'));e.style.opacity=a;e.style.transform=`translate(540px,222px) translate(-50%,-50%) scale(${s}) scaleX(-1)`});sfx(cue(2,'فمن'),'pop');
autoCap(sh,[{w:'لماذا',c:'k',s:96,cue:'ولماذا'},{w:'قال',c:'k',s:96},{w:'لا؟',c:'r',k:1,s:140,cue:'لا'}]);
{const a=sh.t0+.35;move(sh,'fing',[480,1180],t=>`translateY(${-6*(once(t,a,.22)+once(t,a+.55,.22)+once(t,a+1.1,.22))}px)`);[0,.55,1.1].forEach(d=>sfx(a+d,'tap',.5))}
ov(sh,{x:690,y:120,w:330,h:360,css:{background:'radial-gradient(circle at 50% 45%,rgba(0,0,0,.55),rgba(0,0,0,0) 70%)'},upd:(t,e)=>{e.style.opacity=once(t,sh.t0+1.6,1.2)}});
})();

// ===== S04 back to the start: Stanford room =====
(()=>{let sh,ct,t;
sh=shot(3,{cx:540,cy:820});whoosh(sh);
autoCap(sh,[{w:'لنعد إلى',s:80},{w:'البداية…',k:1,s:136,c:'y',cue:'البداية'},{w:'غرفة طالبين',s:80,cue:'غرفة'}]);
{const at=cue(3,'البداية');sfx(at,'pop');
 custom(sh,`<div class="ink" style="background:#FAFAF7;width:700px;height:96px;position:relative;direction:ltr">
   <div style="position:absolute;left:40px;right:40px;top:44px;height:6px;background:#111;border-radius:3px"></div>
   ${[1996,1997,1998,1999].map((y,k)=>`<div style="position:absolute;left:${40+k*206.7-40}px;width:80px;top:56px;text-align:center;font:700 26px 'IBM Plex Sans Arabic'">${y}</div><div style="position:absolute;left:${40+k*206.7-3}px;top:34px;width:6px;height:26px;background:#111"></div>`).join('')}
   <div class="ptr" style="position:absolute;top:6px;left:0;width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:26px solid #D7263D;margin-left:-16px"></div></div>`,{},(t,e)=>{
   const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,300px) translate(-50%,-50%) scale(${s})`;e.querySelector('.ptr').style.left=(40+620*(1-eio(P(t,at+.2,.8))))+'px'})}
chip(sh,Object.assign({text:'ستانفورد · 1996',x:540,y:420,at:cue(3,'جامعة')},black));
ct=capTop(sh);arrow(sh,{from:[700,ct+10],to:[990,700],at:cue(3,'غرفة'),bend:-.25});
[[278,708,264,234],[588,748,134,192]].forEach(r=>ov(sh,{x:r[0],y:r[1],w:r[2],h:r[3],css:{background:'rgba(210,245,255,1)',mixBlendMode:'soft-light',borderRadius:'10px'},upd:(t,e)=>{e.style.opacity=.15+.55*(once(t,sh.t0+.3,1.6)+once(t,sh.t0+2.3,1.6))}}));
})();

// ===== S05 Larry & Sergey build BackRub =====
(()=>{let sh,ct,t;
sh=shot(4,{cx:520,cy:760});whoosh(sh);
custom(sh,'',{background:'#FFF',width:W+'px',height:H+'px'},(t,e)=>{e.style.opacity=t<sh.t0+2*F?1:0});
autoCap(sh,[{w:'صنعا',s:80,cue:'صنع'},{w:'محرّك بحث',k:1,s:124,c:'w',cue:'محرك'}]);
chip(sh,{text:'لاري بيج',x:330,y:300,at:cue(4,'بيج')});
arrow(sh,{from:[470,300],to:[735,505],at:cue(4,'بيج')+.1,bend:-.2,w:4,color:'#111'});
chip(sh,{text:'سيرجي برين',x:330,y:420,at:cue(4,'برين')});
arrow(sh,{from:[480,400],to:[650,330],at:cue(4,'برين')+.1,bend:.25,w:4,color:'#111'});
ct=capTop(sh);
{const at=cue(4,'باك'),txt='BackRub';sfx(at,'pop');
 custom(sh,`<div class="ink" style="background:#2b2b2b;display:flex;align-items:center;gap:22px;padding:10px 16px 10px 30px;direction:ltr"><span class="bt lz" style="font-size:84px;color:#FAFAF7;min-width:330px;line-height:1.1"></span><span style="background:#D9CFB8;border:3px solid #111;border-radius:14px;font:700 30px 'IBM Plex Sans Arabic';padding:6px 18px">Search</span></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,${ct-90}px) translate(-50%,-50%) scale(${s})`;e.querySelector('.bt').textContent=txt.slice(0,Math.ceil(txt.length*P(t,at+.1,.6)))+(Math.floor(t*3)%2?'|':'')})}
move(sh,'handR',[630,840],t=>`translateY(${3*Math.sin(t*2*Math.PI*6)}px)`);move(sh,'handL',[520,900],t=>`translateY(${3*Math.sin(t*2*Math.PI*6+2)}px)`);
for(let k=0;k<5;k++)ov(sh,{x:292,y:470+k*30,w:150-(k%2)*40,h:9,css:{background:'#F5C518',borderRadius:'4px'},upd:(t,e)=>{e.style.opacity=P(t,sh.t0+.6+k*.7,.15)*.9}});
for(let k=0;k<8;k++)sfx(sh.t0+.4+k*.55,'key',.35);
})();

// ===== S06 the page many pages point to =====
(()=>{let sh,ct,t;
sh=shot(5,{cx:505,cy:640});
autoCap(sh,[{w:'صفحات كثيرة',s:80,cue:'صفحات'},{w:'الأهم',k:1,s:150,c:'w'}]);
{const g=svgBox(sh,{}),at=cue(5,'تشير'),C=[505,600];
 [[170,400],[390,390],[560,390],[790,370],[286,524],[194,580],[690,520],[340,700],[470,780],[220,820],[610,810],[710,660]].forEach((p,k)=>drawPath(g,`M${p[0]},${p[1]} L${C[0]},${C[1]}`,{stroke:'#111','stroke-width':4},at+k*2*F,6*F,sh));
 const gl=sv('rect',{x:440,y:532,width:130,height:136,rx:10,fill:'none',stroke:'#F5C518','stroke-width':10},g);const ga=cue(5,'الأهم');sh.items.push({el:gl,upd:t=>{gl.style.opacity=P(t,ga,4*F)}});
 move(sh,'card',C,t=>`scale(${1+.06*once(t,ga,.5)})`);sfx(at,'swish',.5)}
ct=capTop(sh);arrow(sh,{from:[620,ct+20],to:[560,690],at:cue(5,'الأهم')+.1,bend:.3});
})();

// ===== S07 the network melts: makeshift servers =====
(()=>{let sh,ct,t;
sh=shot(6,{frame:fr('monitor',75,250,930,800,{s:.87,cx:540,cy:690})});
autoCap(sh,[{w:'طالبان',c:'k',s:84},{w:'بلا مال؟',c:'r',k:1,s:128,cue:'بلا'}]);
ct=capTop(sh);
{const at=cue(6,'استهلك'),full=cue(6,'كلها');sfx(at,'pop');
 custom(sh,`<div class="ink" style="background:#FAFAF7;padding:10px 24px 14px;width:640px"><div style="font:700 34px 'IBM Plex Sans Arabic';direction:rtl;display:flex;justify-content:space-between"><span>استهلاك الشبكة</span><span class="pc" style="direction:ltr">0%</span></div><div style="height:34px;border:3px solid #111;border-radius:17px;overflow:hidden;margin-top:6px;direction:ltr"><div class="bar" style="height:100%;width:0;background:#6B3FA0"></div></div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,${ct-85}px) translate(-50%,-50%) scale(${s})`;const p=eio(P(t,at+.1,full+.3-at));
  e.querySelector('.bar').style.width=(p*100)+'%';e.querySelector('.pc').textContent=Math.round(p*100)+'%';e.querySelector('.bar').style.opacity=p>=1?(Math.floor(t*6)%2?.45:1):1})}
['fan0','fan1','fan2','fan3'].forEach((n,k)=>{const c=[[410,403],[571,406],[410,938],[563,934]][k];move(sh,n,c,t=>`rotate(${(t-sh.t0)*720*(k%2?1:-1)}deg)`)});
sfx(sh.t0,'fan',.5);
})();

// ===== S08 broke founders count coins =====
(()=>{let sh,ct,t;
sh=shot(7,{cx:540,cy:900});
autoCap(sh,[{w:'من',c:'w',s:96},{w:'سيشتري؟',c:'r',k:1,s:136}]);
{const at=cue(7,'بيعه');custom(sh,`<div class="ink" style="background:#FAFAF7;width:300px;padding:12px 20px 10px;direction:rtl"><div style="font:700 28px 'IBM Plex Sans Arabic'">الرصيد</div><div class="num v" style="font-size:72px;line-height:1;text-align:left">$0</div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,sh.t0+.25);e.style.opacity=a;const sk=once(t,at,.35);e.style.transform=`translate(${850+10*Math.sin(t*60)*sk}px,430px) translate(-50%,-50%) scale(${s})`;
  e.firstChild.style.background=sk>.05?'#F3C6CB':'#FAFAF7';e.querySelector('.v').style.color=sk>.05?'#D7263D':'#111'});sfx(sh.t0+.25,'pop');sfx(at,'buzz',.6)}
{const a=cue(7,'لكن');move(sh,'coin',[445,1472],t=>{const p=P(t,a,40*F),e=eo(p),b=p>=1?Math.sin(P(t,a+40*F,.25)*Math.PI)*-4:0;return `translate(${140*e}px,${48*e+b}px) rotate(${(1-e)*12*Math.sin(p*20)+e*-8}deg)`});sfx(a,'coin')}
})();

// ===== S09 doors closed =====
(()=>{let sh,ct,t;
sh=shot(8,{cx:420,cy:800});whoosh(sh);
autoCap(sh,[{w:'طرقا',s:80},{w:'أبواب',s:80},{w:'فأُغلقت',k:1,s:136,c:'w',cue:'فأغلقت'}]);
ct=capTop(sh);
{const at=cue(8,'فأغلقت');[330,540,750].forEach((x,k)=>{const a=at+k*4*F;sfx(sh.t0+.3+k*.1,'pop',.6);sfx(a,'stamp',.7);
 custom(sh,`<div style="position:relative;width:170px;height:200px;transform-style:preserve-3d"><div class="ink" style="position:absolute;inset:0;background:#FAFAF7;backface-visibility:hidden"><div style="position:absolute;left:44px;top:26px;width:82px;height:148px;border:4px solid #111;border-radius:6px"></div><div style="position:absolute;left:106px;top:96px;width:12px;height:12px;border-radius:6px;background:#111"></div></div>
  <div class="ink lz" style="position:absolute;inset:0;background:#111;color:#FAFAF7;font-size:58px;display:flex;align-items:center;justify-content:center;transform:rotateY(180deg);backface-visibility:hidden">مغلق</div></div>`,{perspective:'800px'},(t,e)=>{
  const[s,o]=pop(t,sh.t0+.3+k*.1);e.style.opacity=o;e.style.transform=`translate(${x}px,${ct-125}px) translate(-50%,-50%) scale(${s})`;e.firstChild.style.transform=`rotateY(${180*eio(P(t,a,8*F))}deg)`})})}
{const a=cue(8,'طرقا');move(sh,'fist',[300,650],t=>`translateX(${-7*(once(t,a,.16)+once(t,a+.3,.16)+once(t,a+.6,.16))}px)`);[0,.3,.6].forEach(d=>sfx(a+d+.08,'knock'))}
ov(sh,{x:30,y:130,w:330,h:1500,css:{background:'linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.55) 60%,rgba(0,0,0,0))'},upd:(t,e)=>{const p=P(t,cue(8,'فأغلقت')-.1,.5);e.style.opacity=p*.9;e.style.transform=`translateX(${lerp(-200,40,eo(p))}px)`}});
})();

// ===== S10 Yahoo passed (1998) =====
(()=>{let sh,ct,t;
sh=shot(9,{cx:560,cy:1000});
autoCap(sh,[{w:'ياهو',k:1,c:'y',s:130},{w:'مليون دولار',s:80,cue:'مليون'},{w:'فاعتذرت',s:96,c:'w'}]);
{const at=cue(9,'ياهو'),no=cue(9,'فاعتذرت'),subj='الموضوع: تقنية البحث · $1,000,000';sfx(at,'pop');
 custom(sh,`<div class="ink" style="background:#FAFAF7;width:900px;overflow:hidden;direction:rtl"><div style="background:#D9CFB8;border-bottom:3px solid #111;padding:6px 22px;font:700 28px 'IBM Plex Sans Arabic';display:flex;gap:12px;align-items:center"><span>✉</span><span>رسالة جديدة · 1998</span></div>
  <div style="padding:12px 24px 16px;display:flex;align-items:center;justify-content:space-between;gap:20px"><div class="sj" style="font:600 34px 'IBM Plex Sans Arabic';white-space:nowrap;min-height:46px"></div><div class="bt" style="font:700 30px 'IBM Plex Sans Arabic';background:#C9C4BA;border:3px solid #111;border-radius:14px;padding:4px 18px;box-shadow:4px 4px 0 #111;white-space:nowrap">رفض بأدب</div></div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(520px,325px) translate(-50%,-50%) scale(${s})`;
  e.querySelector('.sj').textContent=subj.slice(0,Math.ceil(subj.length*P(t,at+.15,1.6)));const pr=once(t,no,.3),b=e.querySelector('.bt');b.style.transform=`translate(${4*pr}px,${4*pr}px)`;b.style.boxShadow=`${4-4*pr}px ${4-4*pr}px 0 #111`;b.style.background=t>=no?'#8E8A82':'#C9C4BA'});
 sfx(no,'click');for(let k=0;k<10;k++)sfx(at+.15+k*.16,'key',.3)}
{const a=cue(9,'فاعتذرت');move(sh,'pen',[730,1105],t=>{const p=eo(P(t,a,14*F));return `translate(${26*p}px,${12*p}px) rotate(${10*p}deg)`});sfx(a,'roll',.5)}
})();

// ===== S11 a check for a company that didn't exist =====
(()=>{let sh,ct,t;
sh=shot(10,{frame:fr('yellow',80,250,920,880,{s:.876,cx:560,cy:860})});
autoCap(sh,[{w:'شيكاً',k:1,c:'k',s:120},{w:'باسم شركة',c:'k',s:84,cue:'باسم'}]);
chip(sh,{text:'آندي بيكتولشايم · مستثمر',x:600,y:205,at:cue(10,'بيكتولشايم')});
counter(sh,{x:790,y:1050,at:cue(10,'بمئة'),end:cueE(10,'ألف'),from:0,to:100000,size:64,bg:'#111',fg:'#FAFAF7'});
stamp(sh,{text:'غير موجودة!',x:700,y:830,at:cue(10,'موجودة'),rot:-8,color:'#D7263D',size:84,bg:'#FAFAF7'});
{const a=cue(10,'شيكا');move(sh,'hand',[450,1160],t=>`translateX(${8*Math.sin(P(t,a,1.5)*Math.PI*6)}px)`);sfx(a,'pen')}
})();

// ===== S12 "Google Inc." on the check =====
(()=>{let sh,ct,t;
sh=shot(11,{cx:540,cy:860});sh.grow=SHOTS[10].rect;
autoCap(sh,[{w:'يبحثان',c:'w',s:84},{w:'عن',c:'w',s:84},{w:'مشترٍ',c:'r',k:1,s:128}]);
{const at=cue(11,'اسمها'),txt='Google Inc.';sfx(at,'pen',.7);
 ov(sh,{x:330,y:560,w:520,h:110,css:{font:"italic 500 76px 'IBM Plex Sans Arabic'",color:'#1A1714',direction:'ltr',whiteSpace:'nowrap',transform:'rotate(-2deg) skewX(-10deg)'},upd:(t,e)=>{e.textContent=txt.slice(0,Math.ceil(txt.length*P(t,at+.05,1.1)))}});
 ov(sh,{x:120,y:470,w:840,h:420,css:{background:'linear-gradient(100deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.45) 50%,rgba(255,255,255,0) 60%)',backgroundSize:'250% 100%'},upd:(t,e)=>{e.style.backgroundPosition=`${lerp(140,-40,P(t,at,1))}% 0`;e.style.opacity=P(t,at,.1)*(1-P(t,at+1,.2))}})}
chip(sh,{text:'تأسست: سبتمبر 1998',x:560,y:235,at:cue(11,'فأسسا')});
{const a=cue(11,'ومع');move(sh,'drawer',[548,1400],t=>{const p=eo(P(t,a,16*F));return `translateY(${20*p}px) scale(${1+.015*p})`});sfx(a,'drawer',.6)}
})();

// ===== S13 reaching Excite =====
(()=>{let sh,ct,t;
sh=shot(12,{frame:fr('browser',65,250,950,880,{s:.9,cx:520,cy:860})});whoosh(sh);
autoCap(sh,[{w:'وصلا إلى',c:'k',s:84,cue:'وصلا'},{w:'إكسايت',k:1,c:'w',s:136}]);
{const url='excite.com';item(sh,sh.addr,t=>{sh.addr.textContent=url.slice(0,Math.ceil(url.length*P(t,sh.t0+.25,.9)))});for(let k=0;k<10;k++)sfx(sh.t0+.25+k*.09,'key',.3)}
chip(sh,Object.assign({text:'أوائل 1999',x:620,y:200,at:cue(12,'أوائل')},black));
ct=capTop(sh);chip(sh,Object.assign({text:'من أكبر بوابات الإنترنت',x:540,y:ct-60,at:cue(12,'بوابات')},purple));
{const R=[[270,420,180,130],[520,420,170,130],[760,420,180,130],[270,640,180,130],[520,640,170,130],[760,640,180,130]],C=['#EFE6D2','#F5C518','#6B3FA0'];
 R.forEach((r,k)=>ov(sh,{x:r[0],y:r[1],w:r[2],h:r[3],css:{borderRadius:'8px'},upd:(t,e)=>{const n=Math.floor((t-sh.t0)/.45+k*1.7);e.style.background=C[(n+k)%3];e.style.opacity=t-sh.t0>.4?.85:0}}))}
})();

// ===== S14 asking price: one million =====
(()=>{let sh,ct,t;
sh=shot(13,{cx:620,cy:900});sh.grow=SHOTS[12].rect;
autoCap(sh,[{w:'السعر المطلوب',c:'w',s:84,cue:'السعر'}]);
{const at=cue(13,'السعر'),f=cue(13,'فقط');sfx(at,'pop');
 custom(sh,`<div class="ink" style="background:#FAFAF7;padding:14px 46px 6px;text-align:center"><div class="num" style="font-size:118px;line-height:1;color:#111">$1,000,000</div><div class="lz fq" style="font-size:80px;color:#C9A100;line-height:1.15;opacity:0">فقط</div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(640px,600px) translate(-50%,-50%) scale(${s})`;const q=e.querySelector('.fq');q.style.opacity=eo(P(t,f,6*F));q.style.transform=`translateX(${24*(1-eo(P(t,f,6*F)))}px)`});sfx(f,'pop')}
arrow(sh,{from:[560,740],to:[600,1040],at:cue(13,'المطلوب'),bend:-.2});
{const a=cue(13,'السعر')+.25;move(sh,'paper',[640,1085],t=>{const p=eo(P(t,a,14*F));return `translateY(${40*p}px) scale(${1+.05*p})`});sfx(a,'paper',.6)}
})();

// ===== S15 Khosla talks it down to 750K =====
(()=>{let sh,ct,t;
sh=shot(14,{cx:470,cy:900});
autoCap(sh,[{w:'فأنزل السعر',c:'w',s:88,cue:'فأنزل'}]);
chip(sh,Object.assign({text:'فينود خوسلا · مستثمر',x:560,y:230,at:cue(14,'خوسلا')},black));
ct=capTop(sh);
{const at=cue(14,'سبعمئة'),end=cueE(14,'ألفا');sfx(at,'pop');for(let k=0;k<6;k++)sfx(lerp(at,end,k/6),'tick',.6);
 custom(sh,`<div style="display:flex;align-items:center;gap:18px;direction:ltr"><div class="ink num v" style="background:#FAFAF7;color:#111;font-size:92px;padding:8px 34px 0;line-height:1.1;position:relative">$1,000,000</div><div class="ar lz" style="font-size:110px;color:#F5C518;text-shadow:4px 4px 0 #111;line-height:1">↓</div></div>
  <div class="ring" style="position:absolute;left:-14px;top:-14px;right:110px;bottom:-14px;border:6px solid #D7263D;border-radius:60px;opacity:0"></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at-.35);e.style.opacity=a;e.style.transform=`translate(540px,${ct-95}px) translate(-50%,-50%) scale(${s})`;
  const p=P(t,at,Math.max(end-at,18*F));e.querySelector('.v').textContent=fmt(lerp(1e6,750000,ui(p)));e.querySelector('.ar').style.transform=`translateY(${12*Math.sin(t*10)*(p<1?1:0)}px)`;
  const r=e.querySelector('.ring');const q=P(t,end,5*F);r.style.opacity=q>0?1:0;r.style.transform=`scale(${lerp(1.3,1,eo(q))}) rotate(-3deg)`});sfx(end,'stamp',.6)}
{const a=cue(14,'سبعمئة');move(sh,'panL',[344,985],t=>`scaleY(${1+.045*eio(P(t,a,14*F))})`);move(sh,'panR',[603,926],t=>`scaleY(${1-.04*eio(P(t,a,14*F))})`);sfx(a,'metal',.6)}
})();

// ===== S16 almost free... did Bell sign? No. =====
(()=>{let sh,ct,t;
sh=shot(15,{frame:fr('white',85,250,910,840,{s:.866,cx:560,cy:1000})});
autoCap(sh,[{w:'شبه مجانية',c:'k',s:84,cue:'شبه'},{w:'لا.',c:'r',k:1,s:140,cue:'لا'}]);
chip(sh,{text:'جورج بيل · رئيس إكسايت',x:560,y:205,at:cue(15,'بيل')});
ct=capTop(sh);
{const a=cue(15,'وقعها'),no=cue(15,'لا');sfx(a,'pop');
 const e=custom(sh,`<div style="position:relative;width:560px;height:120px;background:#FAFAF7;border:5px dashed #111;border-radius:28px"><div style="position:absolute;left:40px;right:40px;bottom:30px;height:3px;background:#111"></div>
   <svg width="560" height="120" style="position:absolute;left:0;top:0;overflow:visible"><path class="x1" d="M150,0 L410,120" stroke="#D7263D" stroke-width="12" stroke-linecap="round" fill="none"/><path class="x2" d="M410,0 L150,120" stroke="#D7263D" stroke-width="12" stroke-linecap="round" fill="none"/></svg></div>`,{},(t,e)=>{
   const[s,o]=pop(t,a);e.style.opacity=o*(t<no?(.55+.45*Math.abs(Math.sin(t*5))):1);e.style.transform=`translate(540px,${Math.min(ct-90,1180)}px) translate(-50%,-50%) scale(${s})`;
   const p1=P(t,no,4*F),p2=P(t,no+4*F,4*F);e.querySelector('.x1').style.strokeDashoffset=290*(1-p1);e.querySelector('.x2').style.strokeDashoffset=290*(1-p2)});
 e.querySelectorAll('path').forEach(p=>p.style.strokeDasharray=290);sfx(no,'marker')}
{const no=cue(15,'لا');move(sh,'arm',[200,1100],t=>{const l=eo(P(t,no,10*F));return `translate(${10*l}px,${5*Math.sin(t*2*Math.PI/1.1)*(1-l)-34*l}px)`})}
})();

// ===== S17 why? =====
(()=>{let sh,ct,t;
sh=shot(16,{cx:440,cy:760});sh.grow=SHOTS[15].rect;whoosh(sh);
autoCap(sh,[{w:'رفض',c:'w',s:96},{w:'بيل',c:'w',s:96},{w:'العرض',c:'w',s:96}]);
{const at=cue(16,'لماذا');[[160,770,250],[110,830,430],[70,860,560]].forEach(([fs,x,y],k)=>{const a=at+k*4*F;sfx(a,'pop',.5);
  custom(sh,'لماذا؟',{font:`${fs}px Lalezar`,color:'#FAFAF7',textShadow:'5px 5px 0 #111',whiteSpace:'nowrap',lineHeight:1},(t,e)=>{const[s,o]=pop(t,a);const fade=k<2?1-P(t,a+8*F+6*F,6*F):1;e.style.opacity=o*fade;e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`})})}
ov(sh,{x:60,y:40,w:400,h:940,css:{background:'linear-gradient(100deg,rgba(255,170,60,0) 30%,rgba(255,170,60,.38) 50%,rgba(255,170,60,0) 70%)',backgroundSize:'260% 100%',mixBlendMode:'screen'},upd:(t,e)=>{e.style.backgroundPosition=`${lerp(120,-20,P(t,sh.t0,sh.t1-sh.t0))}% 0`}});
})();

// ===== S18 account #1: "too good" =====
(()=>{let sh,ct,t;
sh=shot(17,{frame:fr('book',70,300,940,800,{s:.97,cx:600,cy:760})});
autoCap(sh,[{w:'جيدة',k:1,c:'y',s:136},{w:'أكثر من اللازم',c:'w',s:84,cue:'أكثر'}]);
chip(sh,{html:'<span dir="ltr">In The Plex</span> · ستيفن ليفي',x:540,y:225,at:cue(17,'كتاب'),size:40});
chip(sh,Object.assign({text:'رواية',x:870,y:340,at:cue(17,'رواية'),size:38},purple));
{const a=cue(17,'تقول');move(sh,'arrow',[560,690],t=>{const p=eo(P(t,a-.2,.45)),w=p>=1?Math.sin(P(t,a+.25,.4)*Math.PI*3)*(1-P(t,a+.25,.4))*2:0;return `translate(${-150*(1-p)}px,${60*(1-p)}px) rotate(${w}deg)`});sfx(a-.2,'swish');sfx(a+.22,'thud',.6)}
})();

// ===== S19 users find it fast and leave =====
(()=>{let sh,ct,t;
sh=shot(18,{frame:fr('pc',110,250,860,760,{s:.8,cx:560,cy:860})});
autoCap(sh,[{w:'بسرعة',c:'w',s:88},{w:'ويغادر',k:1,c:'w',s:132}]);
{const at=cue(18,'بسرعة');sfx(sh.t0+.3,'pop');for(let k=0;k<6;k++)sfx(lerp(at,at+.8,k/6),'tick',.6);
 custom(sh,`<div class="ink" style="background:#111;color:#FAFAF7;padding:8px 26px 4px;text-align:center"><div style="font:600 28px 'IBM Plex Sans Arabic';direction:rtl">مدة البقاء</div><div class="num v" style="font-size:72px;line-height:1.05">10:00</div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,sh.t0+.3);e.style.opacity=a;e.style.transform=`translate(800px,215px) translate(-50%,-50%) scale(${s})`;const v=Math.round(lerp(600,5,ui(P(t,at,.9))));e.querySelector('.v').textContent=`${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`})}
ct=capTop(sh);chip(sh,Object.assign({text:'إكسايت تريده أن يبقى',x:540,y:ct-60,at:cue(18,'يبقى')},purple));
{const d=sp(sh,1000,720);arrow(sh,{from:[560,ct+20],to:[d[0]-10,d[1]],at:cue(18,'ويغادر')+.1,bend:.3})}
{const a=cue(18,'ويغادر')-.25,L_=sh.layers.woman;move(sh,'woman',[860,900],t=>{const p=sine(P(t,a,1.3)),dx=80*p;L_.el.style.clipPath=`inset(0 ${Math.max(0,L_.box[0]+L_.box[2]+dx-1006)}px 0 0)`;return `translate(${dx}px,${-2*Math.abs(Math.sin(p*Math.PI*4))}px)`});sfx(a+.9,'door',.5)}
ov(sh,{x:466,y:608,w:90,h:110,html:'<svg viewBox="0 0 100 100" width="90" height="110"><path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" fill="#F5C518" stroke="#111" stroke-width="4"/></svg>',upd:(t,e)=>{const b=once(t,cue(18,'بسرعة'),.5);e.style.opacity=b;e.style.transform=`scale(${.6+.7*b}) rotate(${40*b}deg)`}});
})();

// ===== S20 Bell denies: one condition =====
(()=>{let sh,ct,t;
sh=shot(19,{cx:600,cy:900});
autoCap(sh,[{w:'شرطاً واحداً',c:'w',s:88,cue:'شرطا'},{w:'فما هو؟',c:'r',k:1,s:130,cue:'فما'}]);
chip(sh,Object.assign({text:'بيل: هذا غير صحيح',x:650,y:225,at:cue(19,'ينفي')},black));
move(sh,'env',[550,1236],t=>`translateY(${-6*once(t,cue(19,'شرطا')-.1,1.2)}px)`);
ov(sh,{x:460,y:1150,w:180,h:180,css:{background:'radial-gradient(circle,rgba(255,255,255,.85),rgba(255,255,255,0) 60%)',mixBlendMode:'screen'},upd:(t,e)=>{e.style.opacity=once(t,cue(19,'شرطا'),.5)}});
})();

// ===== S21 rip out Excite's engine =====
(()=>{let sh,ct,t;
sh=shot(20,{frame:fr('black',75,250,930,880,{s:.82,cx:540,cy:900})});whoosh(sh);
custom(sh,`<svg width="420" height="280" viewBox="0 0 420 280" style="overflow:visible"><rect x="3" y="3" width="414" height="274" rx="20" fill="#FAFAF7" stroke="#111" stroke-width="6"/><path class="fl" d="M3,8 L210,150 L417,8" fill="#FAFAF7" stroke="#111" stroke-width="6" stroke-linejoin="round"/><circle class="seal" cx="210" cy="150" r="34" fill="#6B3FA0" stroke="#111" stroke-width="5"/></svg>`,{},(t,e)=>{
 const p=P(t,sh.t0,6*F);e.style.opacity=1-P(t,sh.t0+8*F,4*F);e.style.transform=`translate(540px,700px) translate(-50%,-50%)`;e.querySelector('.fl').setAttribute('d',`M3,8 L210,${lerp(150,-120,eo(p))} L417,8`);e.querySelector('.seal').style.opacity=1-p});
autoCap(sh,[{w:'فاقتلعوا',k:1,c:'w',s:128},{w:'محرّكهم كله',c:'w',s:80,cue:'كله'}]);
chip(sh,{text:'لاري بيج',x:560,y:205,at:cue(20,'بيج')});
ct=capTop(sh);
chip(sh,{text:'محرك إكسايت ✕',x:320,y:ct-60,at:cue(20,'مكانه')});
chip(sh,Object.assign({text:'جوجل ✓',x:760,y:ct-60,at:cue(20,'مكانه')+3*F},yellow));
{const d=sp(sh,330,1080);arrow(sh,{from:[720,ct+10],to:d,at:cue(20,'فاقتلعوا')+.05,bend:.35})}
{const a=cue(20,'فاقتلعوا');move(sh,'board',[350,1100],t=>`translateY(${-14*eo(P(t,a,12*F))}px)`);sfx(a,'pull',.6)}
ov(sh,{x:440,y:1290,w:470,h:220,css:{background:'radial-gradient(ellipse,rgba(245,197,24,.75),rgba(245,197,24,0) 65%)',mixBlendMode:'screen'},upd:(t,e)=>{e.style.opacity=.3+.5*(.5+.5*Math.sin((t-sh.t0)*4))}});
})();

// ===== S22 a whole team's work in the trash =====
(()=>{let sh,ct,t;
sh=shot(21,{cx:540,cy:900});sh.grow=SHOTS[20].rect;
autoCap(sh,[{w:'في سلة',c:'w',s:96,cue:'سلة'},{w:'المهملات',k:1,c:'w',s:124}]);
ct=capTop(sh);
chip(sh,{text:'عمل فريق كامل',x:380,y:ct-60,at:cue(21,'فريق')});
{const at=cue(21,'سلة');sfx(at,'paper',.7);
 custom(sh,`<svg width="170" height="200" viewBox="0 0 170 200"><rect x="20" y="40" width="130" height="150" rx="10" fill="#FAFAF7" stroke="#111" stroke-width="6"/><rect x="8" y="22" width="154" height="22" rx="6" fill="#FAFAF7" stroke="#111" stroke-width="6"/><rect x="62" y="6" width="46" height="20" rx="5" fill="none" stroke="#111" stroke-width="6"/>
  ${[0,1,2,3,4].map(k=>`<rect class="pp" x="${34+(k%3)*36}" y="${150-Math.floor(k/3)*36}" width="30" height="34" fill="#EFE6D2" stroke="#111" stroke-width="3"/>`).join('')}<line x1="58" y1="70" x2="58" y2="170" stroke="#111" stroke-width="5"/><line x1="112" y1="70" x2="112" y2="170" stroke="#111" stroke-width="5"/></svg>`,{},(t,e)=>{
  const[s,a]=pop(t,cue(21,'فريق'));e.style.opacity=a;e.style.transform=`translate(800px,${ct-110}px) translate(-50%,-50%) scale(${s})`;e.querySelectorAll('.pp').forEach((p,k)=>{const q=eo(P(t,at+k*3*F,6*F));p.style.opacity=q;p.style.transform=`translateY(${-80*(1-q)}px)`})})}
move(sh,'paperA',[600,110],t=>{const p=sine(P(t,sh.t0,sh.t1-sh.t0));return `translateY(${34*p}px) rotate(${3*p}deg)`});
move(sh,'paperB',[420,440],t=>{const p=sine(P(t,sh.t0,sh.t1-sh.t0));return `translateY(${28*p}px) rotate(${-4*p}deg)`});
})();

// ===== S23 "I chose culture over opportunity" =====
(()=>{let sh,ct,t;
sh=shot(22,{frame:fr('polaroid',110,262,860,760,{rot:3,s:.81,cx:560,cy:860})});
autoCap(sh,[{w:'«اخترت',c:'w',s:84,cue:'اخترت'},{w:'الثقافة',k:1,c:'y',s:128},{w:'على الفرصة»',c:'w',s:84,cue:'على'}]);
{const at=cue(22,'كيف');sfx(cue(22,'انتهت'),'pop',.6);
 custom(sh,`<span class="lz q" style="font-size:62px;color:#111">كيف</span> <span class="lz q" style="font-size:62px;color:#D7263D;border:3px solid #111;border-radius:28px;padding:0 16px">انتهت</span> <span class="lz q" style="font-size:62px;color:#111">كل شركة؟</span>`,{direction:'rtl',whiteSpace:'nowrap'},(t,e)=>{
  e.style.opacity=1;e.style.transform=`translate(540px,955px) rotate(3deg) translate(-50%,-50%)`;[cue(22,'كيف'),cue(22,'انتهت'),cue(22,'كل',0)].forEach((a,k)=>{const q=e.querySelectorAll('.q')[k],p=eo(P(t,a,6*F));q.style.opacity=p;q.style.display='inline-block';q.style.transform=`translateX(${24*(1-p)}px)`})})}
[[150,590,110,150],[350,1180,110,140]].forEach(([x,y,w,h],k)=>ov(sh,{x,y,w,h,html:`<svg width="${w}" height="${h}" viewBox="0 0 110 150"><path d="M55 150 C30 110 80 90 55 55 C35 28 70 15 60 0" stroke="#FAFAF7" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/></svg>`,upd:(t,e)=>{const p=((t-sh.t0)/1.6+k*.5)%1;e.style.opacity=Math.sin(p*Math.PI)*.8;e.style.transform=`translateY(${-30*p}px) skewX(${8*Math.sin(p*6)}deg)`}}));
})();

// ===== S24 Excite's $6.7B merger =====
(()=>{let sh,ct,t;
sh=shot(23,{cx:560,cy:900});sh.grow=SHOTS[22].rect;
autoCap(sh,[{w:'اندمجت',c:'w',s:96},{w:'للتو',c:'w',s:96}]);
chip(sh,Object.assign({text:'يناير 1999',x:540,y:220,at:cue(23,'تلك')},black));
{const at=cue(23,'قيمتها'),end=cueE(23,'مليون');counter(sh,{x:540,y:360,at,end,from:0,to:6.7e9,size:80,fg:'#F5C518'});
 custom(sh,`<span class="num" style="font-size:46px;color:#FAFAF7;text-shadow:3px 3px 0 #111;position:relative">$750,000<i class="st" style="position:absolute;left:-6px;right:-6px;top:46%;height:7px;background:#D7263D;transform-origin:0 50%"></i></span>`,{},(t,e)=>{
  const[s,a]=pop(t,end);e.style.opacity=a;e.style.transform=`translate(540px,480px) translate(-50%,-50%) scale(${s})`;e.querySelector('.st').style.transform=`scaleX(${eo(P(t,end+6*F,8*F))})`})}
{const a=cue(23,'اندمجت');move(sh,'cork',[510,830],t=>{const p=eo(P(t,a,14*F));return `translate(${10*p}px,${-62*p}px) rotate(${28*p}deg)`});sfx(a,'cork',.45);
 for(let k=0;k<9;k++)ov(sh,{x:700+(k*23)%60,y:1300,w:14,h:14,css:{borderRadius:'50%',border:'3px solid #FAFAF7'},upd:(t,e)=>{const p=((t-a)/1.2+k/9)%1;e.style.opacity=t<a?0:Math.sin(p*Math.PI)*.9;e.style.transform=`translate(${10*Math.sin(p*9+k)}px,${-260*p}px)`}})}
})();

// ===== S25 bankrupt, October 2001 =====
(()=>{let sh,ct,t;
sh=shot(24,{frame:fr('news',70,250,940,900,{s:.8,cx:520,cy:700})});whoosh(sh);
autoCap(sh,[{w:'أقل من',c:'k',s:84,cue:'أقل'},{w:'ثلاث سنوات',k:1,c:'w',s:120,cue:'ثلاث'}]);
{const at=cue(24,'أكتوبر'),Y=['1999','2000','2001','أكتوبر 2001'];sfx(at-.6,'pop');
 custom(sh,`<div class="ink" style="background:#FAFAF7;width:300px;overflow:hidden;text-align:center"><div style="height:34px;background:#D7263D;border-bottom:3px solid #111"></div><div class="v lz" style="font-size:66px;line-height:1.35;color:#111"></div></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at-.6);e.style.opacity=a;e.style.transform=`translate(800px,470px) translate(-50%,-50%) scale(${s}) rotate(4deg)`;const k=Math.min(3,Math.floor(P(t,at-.5,.5)*3.999));e.querySelector('.v').textContent=Y[k];e.querySelector('.v').style.fontSize=k===3?'52px':'66px'});
 [0,1,2].forEach(k=>sfx(at-.5+k*.17,'flip',.5))}
stamp(sh,{text:'إفلاس',x:420,y:930,at:cue(24,'إفلاسها'),rot:-10,size:120});
ov(sh,{x:0,y:0,w:1080,h:1920,css:{background:'#000'},upd:(t,e)=>{e.style.opacity=.08+.3*P(t,cue(24,'أعلنت'),3*F)}});
ov(sh,{x:250,y:180,w:460,h:420,css:{background:'radial-gradient(ellipse at 50% 20%,rgba(255,230,160,.65),rgba(255,230,160,0) 65%)',mixBlendMode:'screen'},upd:(t,e)=>{e.style.opacity=t<cue(24,'أعلنت')?1:0}});
sfx(cue(24,'أعلنت'),'switch');
move(sh,'man',[620,1000],t=>{const p=P(t,sh.t0,sh.t1-sh.t0);return `translate(${30*p}px,${-2*Math.abs(Math.sin(p*Math.PI*6))}px)`});
})();

// ===== S26 Google says no to Yahoo's $3B =====
(()=>{let sh,ct,t;
sh=shot(25,{cx:640,cy:900});sh.grow=SHOTS[24].rect;
autoCap(sh,[{w:'جوجل',c:'y',s:100},{w:'رفضت',k:1,c:'w',s:128}]);
ct=capTop(sh);
{const at=cue(25,'رفضت');sfx(at,'pop');sfx(at+.35,'click');
 custom(sh,`<div class="lz" style="background:#D7263D;color:#FAFAF7;font-size:72px;border:4px solid #111;border-radius:28px;padding:4px 50px 0;box-shadow:8px 8px 0 #111">رفض</div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);const pr=once(t,at+.35,.25);e.style.opacity=a;e.style.transform=`translate(${300+6*pr}px,${ct-95+6*pr}px) translate(-50%,-50%) scale(${s})`;e.firstChild.style.boxShadow=`${8-8*pr}px ${8-8*pr}px 0 #111`})}
arrow(sh,{from:[420,ct-110],to:[820,950],at:cue(25,'رفضت')+.45,bend:-.25});
chip(sh,{html:'ياهو · 2002 · <span dir="ltr">$3,000,000,000</span>',x:560,y:300,at:cue(25,'ياهو'),size:46});
{const a=cue(25,'عرض');move(sh,'env',[480,920],t=>`translateX(${20*once(t,a,1.1)}px)`)}
})();

// ===== S27 they wanted five billion =====
(()=>{let sh,ct,t;
sh=shot(26,{frame:fr('yellow',80,250,920,820,{s:.876,cx:560,cy:640})});
{const st=subsTop(26)-12,at=cue(26,'خمسة');sfx(at,'pop');
 custom(sh,`<div style="display:flex;align-items:center;gap:26px;direction:rtl"><span class="lz" style="font-size:230px;line-height:.9;color:#111">5</span><span style="font:700 72px 'IBM Plex Sans Arabic';color:#111">مليارات</span></div>`,{},(t,e)=>{const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(400px,${st-110}px) translate(-50%,-50%) scale(${s})`});
 chip(sh,Object.assign({text:'حسب الروايات',x:800,y:st-110,at:cue(26,'حسب'),size:40},purple))}
[[437,168],[460,291],[578,410],[456,526],[543,629]].forEach((c,k)=>move(sh,'coin'+k,c,t=>{const p=((t-sh.t0)/1.1+k*.2)%1,fall=Math.max(0,760-c[1]);return `translateY(${fall*p*p}px) rotate(${p*30}deg)`}));
sfx(sh.t0+.6,'coin',.6);sfx(cue(26,'خمسة'),'coin',.6);
})();

// ===== S28 today: over $3 trillion =====
(()=>{let sh,ct,t;
sh=shot(27,{cx:540,cy:900});sh.grow=SHOTS[26].rect;
autoCap(sh,[{w:'فكم',c:'w',s:100},{w:'ضعفاً؟',c:'r',k:1,s:136,cue:'ضعفا'}]);
counter(sh,{x:640,y:215,at:cue(27,'تتجاوز'),end:cueE(27,'تريليونات'),from:0,to:3e12,suffix:'+',size:58,bg:'#111',fg:'#FAFAF7'});
{const g=svgBox(sh,{}),at=cue(27,'تريليونات');drawPath(g,'M110,1180 C380,1120 560,900 880,430',{stroke:'#F5C518','stroke-width':16},at,20*F,sh);drawPath(g,'M820,420 L885,425 L870,490',{stroke:'#F5C518','stroke-width':16},at+18*F,4*F,sh);
 drawPath(g,'M110,1180 C380,1120 560,900 880,430',{stroke:'#111','stroke-width':4},at,20*F,sh)}
move(sh,'bike',[745,1390],t=>`translateX(${lerp(-70,70,P(t,sh.t0,sh.t1-sh.t0))}px)`);
})();

// ===== S29 750K vs 3T: four million times =====
(()=>{let sh,ct,t;
sh=shot(28,{cx:420,cy:820});whoosh(sh);window.HIDEBRAND=[sh.t0,sh.t1];
{const at=cue(28,'سبعمئة');sfx(at,'pop');
 custom(sh,`<div class="ink num" style="background:#111;color:#FAFAF7;font-size:50px;padding:10px 26px 2px;line-height:1.1"><span>$750,000</span> <span style="color:#F5C518">→</span> <span>$3,000,000,000,000+</span></div>`,{},(t,e)=>{const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,240px) translate(-50%,-50%) scale(${s})`})}
{const st=subsTop(28)-12,at=cue(28,'أربعة');sfx(at,'ting');
 custom(sh,'×4,000,000',{font:'150px Lalezar',color:'#F5C518',textShadow:'6px 6px 0 #111,-2px -2px 0 #111,2px -2px 0 #111,-2px 2px 0 #111',direction:'ltr',whiteSpace:'nowrap',lineHeight:1},(t,e)=>{const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,${st-90}px) translate(-50%,-50%) scale(${s})`})}
// the art's own white callout bubble points at the pan: fill it with the coin, magnified
{const at=cue(28,'سبعمئة');ov(sh,{x:317,y:552,w:244,h:244,css:{borderRadius:'50%',overflow:'hidden'},html:'<img src="layers/S29_coin.png" style="position:absolute;width:228px;left:8px;top:70px;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25))">',upd:(t,e)=>{const[s,a]=pop(t,at+3*F);e.firstChild.style.opacity=a;e.firstChild.style.transform=`scale(${s}) rotate(${1.5*Math.sin(t*37)}deg)`}});sfx(at+3*F,'swish',.5)}
move(sh,'coin',[245,900],t=>`translate(${1.5*Math.sin(t*47)}px,${1.2*Math.sin(t*61)}px) rotate(${1.5*Math.sin(t*37)}deg)`);
sfx(cue(28,'مقابل'),'metal',.6);
})();

// ===== S30 nobody sees the future =====
(()=>{let sh,ct,t;
sh=shot(29,{frame:fr('round',210,320,660,660,{s:.79,cx:600,cy:560})});
custom(sh,'انتبه',{font:'120px Lalezar',color:'#FAFAF7',textShadow:'5px 5px 0 #111',lineHeight:1},(t,e)=>{const[s,a]=pop(t,cue(29,'انتبه'));e.style.opacity=a;e.style.transform=`translate(540px,232px) translate(-50%,-50%) scale(${s})`});sfx(cue(29,'انتبه'),'pop',.5);
chip(sh,{text:'لا أحد يرى المستقبل',x:540,y:1045,at:cue(29,'أحد')});
autoCap(sh,[{w:'كان يحمي',c:'w',s:90,cue:'كان'},{w:'ما يملك',k:1,c:'y',s:124,cue:'ما',}]);
move(sh,'fog',[392,713],t=>`rotate(${20*P(t,sh.t0,sh.t1-sh.t0)}deg)`);
})();

// ===== S31 the riskiest decision =====
(()=>{let sh,ct,t;
sh=shot(30,{cx:540,cy:760});
autoCap(sh,[{w:'أخطر',k:1,c:'w',s:128},{w:'قرار',k:1,c:'w',s:128},{w:'أن ترفض',c:'w',s:84,cue:'ترفض'}]);
chip(sh,{text:'طريقتي',x:250,y:330,at:cue(30,'طريقتك')});
chip(sh,Object.assign({text:'جديد',x:800,y:330,at:cue(30,'طريقتك')+3*F},yellow));
ct=capTop(sh);arrow(sh,{from:[640,ct+15],to:[810,820],at:cue(30,'ترفض')+.1,bend:-.25});
ov(sh,{x:600,y:190,w:420,h:1080,css:{background:'linear-gradient(90deg,rgba(255,214,90,0),rgba(255,214,90,.9) 50%,rgba(255,214,90,0))',mixBlendMode:'soft-light'},upd:(t,e)=>{e.style.opacity=.2+.8*eio(P(t,cue(30,'طريقتك')-.4,.8))}});
move(sh,'key',[548,822],t=>`rotate(${3*Math.sin((t-sh.t0)*2*Math.PI/1.6)}deg)`);
})();

// ===== S32 would you have bought it? =====
(()=>{let sh,ct,t;
sh=shot(31,{frame:fr('phone',280,400,520,900,{s:.6,cx:540,cy:830})});sh.t1=OUT0;
autoCap(sh,[{w:'هل',c:'w',s:96},{w:'كنت',c:'w',s:96},{w:'ستشتري؟',k:1,c:'w',s:120}],{top:248});
{const a=cue(31,'هل')+.2;[['نعم','#F5C518',415],['لا','#FAFAF7',665]].forEach(([tx,bg,x],k)=>chip(sh,{text:tx,x,y:1085,at:a+k*3*F,bg,lz:1,size:60}))}
{const at=cue(31,'اكتب'),txt='لو كنت مكانه…';sfx(at,'pop');for(let k=0;k<12;k++)sfx(at+.1+k*.09,'key',.3);
 custom(sh,`<div class="ink" style="background:#FAFAF7;width:440px;padding:8px 22px;font:600 38px 'IBM Plex Sans Arabic';direction:rtl;border-radius:22px;min-height:66px"><span class="tx"></span><span class="cr">|</span></div>`,{},(t,e)=>{
  const[s,a]=pop(t,at);e.style.opacity=a;e.style.transform=`translate(540px,1200px) translate(-50%,-50%) scale(${s})`;e.querySelector('.tx').textContent=txt.slice(0,Math.ceil(txt.length*P(t,at+.1,1.1)));e.querySelector('.cr').style.opacity=Math.floor(t*3)%2})}
move(sh,'pen',[290,1035],t=>{const p=sine(P(t,sh.t0+.5,2.5));return `translate(${14*p}px,${26*p}px) rotate(${-6*p}deg)`});
move(sh,'chair',[520,580],t=>{const p=sine(P(t,sh.t0+.8,2.4));return `scaleX(${1-.05*p}) skewY(${1.2*p}deg)`});
})();

// frame shots: phone slides up instead of popping
{const s32=SHOTS[31];s32.items.push({el:s32.frame,upd:t=>{const p=eo(P(t,s32.t0,12*F));s32.frame.style.transform=`translateY(${700*(1-p)}px)`;s32.frame.style.opacity=1}})}
}
