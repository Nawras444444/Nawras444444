/* The Fog of War & the 60% Rule — 1080x1920 motion graphics, one paused GSAP timeline.
   Player mode: timeline follows <audio>. Render mode (?render=1): renderFrame(f,fps) seeks exactly. */
const D = TIMELINE;                       // {dur, words[{w,s,e}], chunks[{a,b,keys,panel}], panels[{id,s,e,tr}]}
const RENDER = new URLSearchParams(location.search).has('render');
if (RENDER) document.body.classList.add('render');
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(60);
const tl = gsap.timeline({ paused: true });
// every tween is a fromTo that only renders inside its own window, so seeking to any frame is exact
// rewinding past a tween restores what the element held when the tween first rendered,
// so each element starts in the from-state of its first tween (keeps scrubbing/replay exact)
const seen = new WeakSet();
const F = (t, from, to, at) => {
  gsap.utils.toArray(t).forEach(e => { if (!seen.has(e)) { seen.add(e); gsap.set(e, from); } });
  return tl.fromTo(t, from, Object.assign({ immediateRender: false }, to), at);
};
const S = (t, vars, at) => tl.set(t, vars, at);
const P = (at, dur, fn, ease = 'none') => { const o = { p: 0 }; tl.fromTo(o, { p: 0 }, { p: 1, duration: dur, ease, immediateRender: false, onUpdate: () => fn(o.p) }, at); };
const FINAL_T = 73.35;
const SFX = window.SFX = [];  // sound events, read by audio.py so sound stays locked to picture
const sfx = (t, k, a = 1) => SFX.push({ t: +t.toFixed(3), k, a });

/* ---------------- icons (48x48 stroke set) ---------------- */
const gearPath = (() => { let d = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); d += `M${24 + c * 12} ${24 + s * 12}L${24 + c * 19} ${24 + s * 19}`; } return d; })();
const ICON = {
  radar: '<circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="11"/><circle class="f" cx="24" cy="24" r="3.5"/><path class="spin" d="M24 24L38 10"/>',
  compass: '<circle cx="24" cy="24" r="20"/><g class="spin"><path class="f" d="M24 7L29.5 24H18.5Z"/><path d="M18.5 24H29.5L24 41Z"/></g>',
  warn: '<path d="M24 5L44 41H4Z"/><path d="M24 18V29"/><circle class="f" cx="24" cy="35" r="2.6"/>',
  watch: '<circle cx="24" cy="27" r="17"/><path d="M19 4H29M24 4V10M38 12l3-3"/><path class="spin" d="M24 27V15"/>',
  files: '<path d="M8 14H30V44H8Z"/><path d="M15 8H37V38"/><path d="M14 24H24M14 31H24"/>',
  x: '<path d="M9 9L39 39M39 9L9 39"/>',
  target: '<circle cx="24" cy="24" r="15"/><path d="M24 2V13M24 35V46M2 24H13M35 24H46"/><circle class="f" cx="24" cy="24" r="3"/>',
  gear: `<circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="5"/><path class="spin" d="${gearPath}"/>`,
  fast: '<path d="M10 24H42M31 13L43 24L31 35M4 15H17M4 33H17"/>',
  hourglass: '<path d="M11 4H37M11 44H37M14 4C14 17 24 20 24 24C24 28 14 31 14 44M34 4C34 17 24 20 24 24C24 28 34 31 34 44"/><path class="f" d="M18 41L24 33L30 41Z"/>',
  flare: '<path d="M21 44L23 24H25L27 44Z"/><path class="f" d="M24 22C17 17 21 9 24 3C27 9 31 17 24 22Z"/><path d="M11 11l4 4M37 11l-4 4"/>',
  shield: '<path d="M24 4L40 10V23C40 33 33 40 24 44C15 40 8 33 8 23V10Z"/><path d="M16 24L22 30L33 18"/>',
  gauge: '<path d="M7 35A18 18 0 1 1 41 35"/><path class="spin" d="M24 31L34 19"/><circle class="f" cx="24" cy="31" r="3.5"/>',
  knight: '<path d="M13 44H35M16 44C16 36 19 32 22 28C17 28 12 27 11 23L19 12L21 5L25 9C33 11 37 20 35 44"/><circle class="f" cx="21" cy="16" r="2"/>',
  lantern: '<path d="M18 10H30M20 10V5H28V10M15 14H33V37H15ZM13 41H35"/><path class="f" d="M24 19C21 23 21 27 24 30C27 27 27 23 24 19Z"/>',
  beam: '<path d="M26 9A15 15 0 0 0 26 39Z"/><path d="M32 14L46 9M32 24H47M32 34L46 39"/>',
  inf: '<path d="M24 24C18 14 5 14 5 24S18 34 24 24 37 14 43 24 30 34 24 24Z"/>',
  wheel: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="5"/><path class="spin" d="M24 19V5M19.7 26.5L8 33M28.3 26.5L40 33"/>',
  plane: '<path d="M4 25L44 7L31 43L24 30Z"/><path d="M24 30L44 7"/>',
  anchor: '<circle cx="24" cy="8" r="4"/><path d="M24 12V43M15 19H33M7 29C8 39 16 43 24 43S40 39 41 29"/>',
  flag: '<path d="M12 45V4"/><path class="f" d="M12 6H37L31 14L37 22H12Z"/>',
  sun: '<circle cx="24" cy="24" r="9"/><path class="spin" d="M24 3V9M24 39V45M3 24H9M39 24H45M9 9L13 13M35 35L39 39M39 9L35 13M13 35L9 39"/>',
  crown: '<path d="M6 36L9 13L18 24L24 9L30 24L39 13L42 36Z"/><path d="M8 42H40"/>',
  gate: '<path d="M8 44V20C8 7 40 7 40 20V44"/><path d="M17 44V24C17 17 31 17 31 24V44"/>',
  star: '<path class="f" d="M24 4L29.5 17.5L44 18.5L33 28L36.5 42.5L24 34.5L11.5 42.5L15 28L4 18.5L18.5 17.5Z"/>',
};
const svg = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------------- per-panel direction (index = play order) ---------------- */
// kb: [scale from, scale to, x from, x to, y from, y to]; cap: 'top'|'mid'|'bottom'|{top|bottom:px}
const CFG = [
  /* 0 p11 hero in fog */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 8%', cap: 'bottom', fog: .38,
    cards: [{ t: 'radar', r: 40, y: 400, d: .55 }], fx: [['rings', { x: 540, y: 760, r: 300 }]] },
  /* 1 p12 compass */ { kb: [1.04, 1.12, 0, -20, 0, 30], org: '50% 30%', cap: { top: 150 }, dark: 1, fog: .34,
    cards: [], fx: [['sparks', { x: 540, y: 1330, t: .35, n: 14, rad: 420 }], ['spin', { x: 540, y: 690, r: 260 }]] },
  /* 2 p13 boot */ { kb: [1.06, 1.14, 0, 0, -20, 20], org: '45% 55%', cap: 'top', fog: .34,
    cards: [{ t: 'badge', ic: 'warn', icA: 'blink', txt: 'DATA INCOMPLETE', sub: 'SIGNAL // CONFLICT', l: 50, y: 1440 }], fx: [['grid', {}]] },
  /* 3 p31 question marks */ { kb: [1.05, 1.13, 0, 0, 0, -20], org: '40% 55%', cap: 'bottom', dark: 1, fog: .3,
    cards: [{ t: 'badge', ic: 'target', icA: 'spin', txt: 'CERTAINTY: 0%', l: 50, y: 110 }], fx: [['scanner', {}]] },
  /* 4 p24 maze */ { kb: [1.04, 1.24, 0, 0, 0, -60], org: '50% 92%', cap: 'mid', fog: .34,
    cards: [{ t: 'badge', ic: 'target', icA: 'spin', txt: 'TARGET: UNKNOWN', sub: 'BEYOND THE NEXT HILL', l: 50, y: 1400, d: .9 }], fx: [['reticle', { x: 540, y: 1780, t: .5 }]] },
  /* 5 p14 waiting */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 55%', cap: 'bottom', fog: .3,
    cards: [{ t: 'counter', l: 50, y: 52 }], fx: [['tick', { x: 540, y: 1085 }]] },
  /* 6 p21 war table */ { kb: [1.05, 1.13, 0, 10, 0, 0], org: '60% 45%', cap: { top: 140 }, fog: .28,
    cards: [{ t: 'badge', ic: 'files', icA: 'shake', txt: 'PROJECT: ON HOLD', sub: 'DECISION DEFERRED', l: 50, y: 1460 }], fx: [['frame', {}]] },
  /* 7 p22 100% clarity */ { kb: [1.04, 1.10, 0, 0, 0, 0], org: '40% 30%', cap: { top: 320 }, dark: 1, fog: .22,
    cards: [{ t: 'badge', ic: 'x', icA: 'draw', txt: '100% CLARITY = MYTH', r: 46, y: 70 }], fx: [['strike', { t: 2.7 }]] },
  /* 8 p23 stuck 99% */ { kb: [1.03, 1.08, 0, 0, 0, 0], org: '55% 30%', cap: 'top', fog: .22,
    cards: [{ t: 'bar', l: 40, y: 620 }], fx: [['jitter', {}]] },
  /* 9 p32 paralysis */ { kb: [1.05, 1.12, 0, 0, 0, 20], org: '55% 50%', cap: 'bottom', dark: 1, fog: .22,
    cards: [{ t: 'badge', ic: 'gear', icA: 'jam', txt: 'STATUS: FROZEN', l: 40, y: 1150, d: .9 }], fx: [['warn', {}]] },
  /* 10 p33 others move */ { kb: [1.04, 1.12, 0, -30, 0, 0], org: '40% 60%', cap: 'top', fog: .2,
    cards: [{ t: 'alert', l: 60, y: 560, d: .3 }, { t: 'badge', ic: 'fast', icA: 'dash', txt: 'OPPORTUNITY MISSED', sub: 'OTHERS MOVING ->', r: 46, y: 1480, at: 32.1 }],
    fx: [['speed', { y: 900 }]] },
  /* 11 p41 flare */ { kb: [1.12, 1.04, 0, 0, 30, 0], org: '45% 40%', cap: 'bottom', fog: .14,
    cards: [{ t: 'badge', ic: 'flare', icA: 'blink', txt: 'COMMANDER MINDSET', l: 50, y: 250, d: .6 }], fx: [['glow', { x: 780, y: 330 }]] },
  /* 12 p43 gauge */ { kb: [1.04, 1.10, 0, 0, 0, 0], org: '60% 50%', cap: 'top', fog: .1,
    cards: [{ t: 'gauge', l: 40, y: 1300, d: .2 }], fx: [] },
  /* 13 p42 60% */ { kb: [1.16, 1.05, 0, 0, 0, 0], org: '50% 48%', cap: 'bottom', fog: .08,
    cards: [{ t: 'dossier', l: 40, y: 60, d: .25 }], fx: [['sparks', { x: 540, y: 960, t: .9, n: 18, rad: 560 }], ['shake', { t: .9, a: 26 }], ['shake', { t: 1.6, a: 14 }]] },
  /* 14 p34 too late */ { kb: [1.04, 1.12, 0, 0, 0, 30], org: '70% 80%', cap: { bottom: 450 }, dark: 1, fog: .12,
    cards: [{ t: 'badge', ic: 'hourglass', icA: 'flip', txt: 'TOO LATE', sub: 'OPPORTUNITY MISSED', l: 40, y: 110, at: 45.72, red: 1 }], fx: [['shake', { at: 45.72, a: 22 }], ['flashK', { at: 45.72 }]] },
  /* 15 p44 knight */ { kb: [1.05, 1.13, 10, -30, 0, 0], org: '40% 60%', cap: 'bottom', fog: .1,
    cards: [{ t: 'engage', r: 30, y: 1120, on: 48.34 }], fx: [['arrow', { t: 1.4 }]] },
  /* 16 p52 move first */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 45%', cap: 'bottom', fog: .06,
    cards: [{ t: 'badge', ic: 'beam', icA: 'blink', txt: 'VISIBILITY: 60% -> GO', r: 40, y: 610, d: .5 }], fx: [['beams', {}]] },
  /* 17 p51 lantern */ { kb: [1.04, 1.16, 0, 0, 0, 0], org: '60% 50%', cap: 'top', dark: 1, fog: .05,
    cards: [{ t: 'badge', ic: 'lantern', icA: 'blink', txt: 'FOG CLEARING...', r: 40, y: 1470, d: .5 }], fx: [['waves', { x: 790, y: 900 }]] },
  /* 18 p64 flag */ { kb: [1.06, 1.14, 0, 0, 0, 0], org: '42% 65%', cap: 'top', dark: 1, fog: .03,
    cards: [{ t: 'badge', ic: 'flag', icA: 'pulse', txt: 'TERRITORY CLAIMED', l: 40, y: 1460, d: .5 }], fx: [['ripple', { x: 425, y: 1300, t: .25 }]] },
  /* 19 p53 radar */ { kb: [1.03, 1.10, 0, 0, 0, 0], org: '50% 52%', cap: 'top', fog: 0,
    cards: [{ t: 'badge', ic: 'radar', icA: 'spin', txt: '+40% REVEALED', sub: 'IN MOTION', l: 40, y: 1520, d: .9 }], fx: [['sweep', { x: 527, y: 1025, r: 455 }]] },
  /* 20 p63 ship */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 50%', cap: 'bottom', fog: 0,
    cards: [{ t: 'toggle', l: 40, y: 150, on: 63.3, d: .4 }], fx: [] },
  /* 21 p61 vehicle */ { kb: [1.04, 1.14, 0, -40, 0, 0], org: '40% 55%', cap: 'top', dark: 1, fog: 0,
    cards: [{ t: 'badge', ic: 'wheel', icA: 'spin', txt: 'COURSE: ENGAGED', l: 40, y: 420, d: .35 }], fx: [['path', {}]] },
  /* 22 p62 adjust */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 40%', cap: 'mid', fog: 0,
    cards: [{ t: 'badge', ic: 'plane', icA: 'lift', txt: 'COURSE CORRECTION', sub: 'ADJUST IN MOTION', l: 40, y: 1520, d: .35 }], fx: [['gloss', { t: .3 }]] },
  /* 23 p54 loop */ { kb: [1.04, 1.12, 0, 0, 0, 0], org: '50% 50%', cap: 'mid', dark: 1, fog: 0,
    cards: [{ t: 'badge', ic: 'inf', icA: 'pulse', txt: 'ITERATE & ADAPT', l: 40, y: 120, d: .3 }], fx: [['loop', { x: 540, y: 960, r: 360 }]] },
  /* 24 p71 ridge */ { kb: [1.12, 1.03, 0, 0, 0, 0], org: '60% 30%', cap: 'top', dark: 1, fog: 0,
    cards: [{ t: 'badge', ic: 'sun', icA: 'spin', txt: 'COURAGE FIRST', l: 40, y: 1500, d: .3 }], fx: [['halo', { x: 720, y: 430, r: 250 }]] },
  /* 25 p72 act now */ { kb: [1.16, 1.06, 0, 0, 0, 0], org: '50% 70%', cap: { top: 935 }, dark: 1, fog: 0,
    cards: [{ t: 'badge', ic: 'crown', icA: 'pulse', txt: 'EXECUTE NOW', l: 40, y: 110, d: .15 }], fx: [['sparks', { x: 540, y: 1350, t: .1, n: 16, rad: 520 }], ['shake', { t: .1, a: 20 }]] },
  /* 26 p73 arch */ { kb: [1.03, 1.16, 0, 0, 0, 0], org: '58% 62%', cap: 'top', fog: 0,
    cards: [{ t: 'badge', ic: 'gate', icA: 'pulse', txt: 'PATH UNLOCKED', l: 40, y: 1500, d: .25 }], fx: [['waves', { x: 620, y: 1100 }]] },
  /* 27 p74 hero portrait */ { kb: [1.22, 1.04, 0, 0, 0, 0], org: '72% 42%', cap: 'top', fog: 0,
    cards: [{ t: 'archive', l: 40, y: 1250, at: 73.95, u: 99 }], fx: [['halo', { x: 790, y: 720, r: 380 }]] },
];

/* ---------------- stage ---------------- */
const stage = $('#stage'), cam = $('#cam'), panelsEl = $('#panels'), fxEl = $('#fx'), capsEl = $('#caps'), cardsEl = $('#cards');

// fog: two soft tileless cloud sheets drifting in opposite directions
function makeFog(cv, seed, tint) {
  const c = cv.getContext('2d'), r = rng(seed); c.filter = 'blur(28px)';
  for (let i = 0; i < 90; i++) {
    const x = r() * 2160, y = 200 + r() * 1800, rad = 140 + r() * 420, a = .05 + r() * .11;
    const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(${tint},${a})`); g.addColorStop(1, `rgba(${tint},0)`);
    c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}
const fogWrap = el('div'); fogWrap.style.cssText = 'position:absolute;inset:0;pointer-events:none';
const fogA = el('canvas', 'fog'), fogB = el('canvas', 'fog');
[fogA, fogB].forEach(c => { c.width = 2160; c.height = 1920; fogWrap.append(c); });
makeFog(fogA, 7, '200,204,212'); makeFog(fogB, 19, '141,153,174');
panelsEl.after(fogWrap);
F(fogA, { x: 0 }, { x: -1080, ease: 'none', duration: D.dur }, 0);
F(fogB, { x: -1080, y: 40 }, { x: -300, y: -40, ease: 'none', duration: D.dur }, 0);

// grain: one noise tile, offset per frame
(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = x.createImageData(256, 256), r = rng(3);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`; })();
const grainAt = f => { $('#grain').style.backgroundPosition = `${(f * 97) % 256}px ${(f * 61) % 256}px`; };

/* ---------------- panels + transitions ---------------- */
const tearEdge = $('#tearEdge'), diagBar = $('#diagBar');
function jagPoly(x, seed) { // jagged vertical edge at x px, region to the right is visible
  const r = rng(seed); let pts = [`${x + 30}px -40px`];
  for (let y = 0; y <= 1960; y += 60) pts.push(`${x + (r() * 2 - 1) * 26}px ${y}px`);
  return `polygon(${pts.join(',')},1200px 1960px,1200px -40px)`;
}
D.panels.forEach((p, n) => {
  const c = CFG[n], pn = el('div', 'pn'), pz = el('div', 'pz'), img = new Image();
  img.src = IMG[p.id]; img.alt = ''; img.style.transformOrigin = c.org;
  pz.append(img); pn.append(pz); panelsEl.append(pn); p.el = pn; p.img = img;
  const next = D.panels[n + 1], hide = next ? next.s + 0.75 : D.dur + 1;
  S(pn, { visibility: 'visible' }, p.s); if (next) S(pn, { visibility: 'hidden' }, hide);
  const [s0, s1, x0, x1, y0, y1] = c.kb;
  F(img, { scale: s0, x: x0, y: y0 }, { scale: s1, x: x1, y: y1, ease: 'none', duration: hide - p.s }, p.s);
  const t = p.s;
  sfx(t, { open: 'impact', cut: 'whoosh', flare: 'flare', slide: 'whooshBig', tear: 'tear', diag: 'whooshBig' }[p.tr], p.tr === 'open' ? .6 : 1);
  switch (p.tr) {
    case 'open': F(pz, { scale: 1.3 }, { scale: 1, duration: 1.3, ease: 'expo.out' }, 0); F('#flashW', { opacity: .55 }, { opacity: 0, duration: .5 }, 0); break;
    case 'cut': F(pz, { scale: 1.16, rotation: n % 2 ? .8 : -.8 }, { scale: 1, rotation: 0, duration: .55, ease: 'expo.out' }, t);
      F('#flashW', { opacity: .32 }, { opacity: 0, duration: .2 }, t); break;
    case 'flare': F(pz, { scale: 1.24 }, { scale: 1, duration: .8, ease: 'expo.out' }, t);
      F('#flashO', { opacity: 0 }, { opacity: 1, duration: .1 }, t - .1); F('#flashO', { opacity: 1 }, { opacity: 0, duration: .6, ease: 'power2.out' }, t); break;
    case 'slide': F(pn, { yPercent: 104, rotation: 3.5 }, { yPercent: 0, rotation: 0, duration: .6, ease: 'expo.out' }, t);
      F(pz, { scale: 1.08 }, { scale: 1, duration: .9, ease: 'power2.out' }, t); break;
    case 'tear': {
      const seed = n * 13 + 1; S(tearEdge, { visibility: 'visible' }, t); S(tearEdge, { visibility: 'hidden' }, t + .56);
      P(t, .55, q => { const x = 1140 - q * 1260; pn.style.clipPath = q >= 1 ? 'none' : jagPoly(x, seed);
        tearEdge.style.transform = `translateX(${x - 46}px) rotate(${(1 - q) * 2}deg)`; tearEdge.style.clipPath = jagPoly(36, seed + 5); }, 'power3.out');
      F(pz, { scale: 1.1 }, { scale: 1, duration: .8, ease: 'power3.out' }, t); break; }
    case 'diag': {
      S(diagBar, { visibility: 'visible' }, t); S(diagBar, { visibility: 'hidden' }, t + .52);
      P(t, .5, q => { const c2 = q * 3200 - 60; // reveal x' + y < c2, x' measured from the right edge
        pn.style.clipPath = q >= 1 ? 'none' : `polygon(1080px -10px, ${1080 - c2}px -10px, 1080px ${c2 - 10}px)`;
        diagBar.style.transform = `translate(${1080 - c2 - 40}px,-23px) rotate(45deg)`; }, 'power2.out');
      F(pz, { scale: 1.1 }, { scale: 1, duration: .8, ease: 'power3.out' }, t); break; }
  }
  // fog density per panel
  const prev = n ? CFG[n - 1].fog : c.fog;
  F(fogWrap, { opacity: prev }, { opacity: c.fog, duration: .9, ease: 'sine.inOut' }, t);
});

/* ---------------- kinetic Arabic captions ---------------- */
function jagChip(seed) {
  const r = rng(seed), p = [];
  for (let i = 0; i <= 8; i++) p.push(`${i * 12.5}% ${r() * 7}%`);
  p.push(`${98 + r() * 2}% 50%`);
  for (let i = 8; i >= 0; i--) p.push(`${i * 12.5}% ${93 + r() * 7}%`);
  p.push(`${r() * 2}% 50%`);
  return `polygon(${p.join(',')})`;
}
function placeCap(c, pos) {
  if (pos === 'top') c.style.top = '215px';
  else if (pos === 'bottom') c.style.bottom = '330px';
  else if (pos === 'mid') { c.style.top = '960px'; gsap.set(c, { yPercent: -50 }); }
  else Object.entries(pos).forEach(([k, v]) => c.style[k] = v + 'px');
}
function buildCap(words, keys, times, cfg, extra = '') {
  const c = el('div', 'cap' + (cfg.dark ? ' dark' : '') + extra); placeCap(c, cfg.cap); capsEl.append(c);
  words.forEach((w, i) => {
    const k = keys.includes(i), chip = el('span', 'w' + (k ? ' k' : '')), hl = k ? el('i', 'hl') : null;
    if (hl) chip.append(hl); chip.append(el('b', null, w)); chip.style.clipPath = jagChip(Math.floor(R() * 1e6)); c.append(chip);
    const rot = (R() * 2 - 1) * 3.2, t = times[i] - .06;
    gsap.set(chip, { rotation: rot });
    F(chip, { autoAlpha: 0, scale: .35, y: 60, rotation: rot * 4 }, { autoAlpha: 1, scale: 1, y: 0, rotation: rot, duration: .34, ease: 'back.out(2.3)' }, t);
    if (hl) { gsap.set(hl, { scaleX: 0 }); F(hl, { scaleX: 0 }, { scaleX: 1, duration: .3, ease: 'power3.out' }, t + .1); }
  });
  return c;
}
D.chunks.forEach((ch, n) => {
  const W = D.words, idx = []; for (let i = ch.a; i <= ch.b; i++) idx.push(i);
  const c = buildCap(idx.map(i => W[i].w), ch.keys.map(k => k - ch.a), idx.map(i => W[i].s), CFG[ch.panel]);
  const nx = D.chunks[n + 1];
  const end = nx ? Math.min(W[nx.a].s - .1, nx.panel !== ch.panel ? D.panels[nx.panel].s - .05 : 1e9) : FINAL_T - .05;
  F(c, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, duration: .16, ease: 'power2.in' }, end - .16);
});
// closing hero quote
const FIN = ['الوضوح', 'لا', 'يسبق', 'الشجاعة...', 'بل', 'يأتي', 'دائماً', 'بعدها!'];
buildCap(FIN, [0, 3, 7], FIN.map((_, i) => FINAL_T + .1 + i * .085), { cap: { top: 150 } }, ' fin');

/* ---------------- tactical cards ---------------- */
function scramble(node, txt, at, dur = .55) {
  const glyph = '#/<>_01X%=+';
  node.textContent = '';
  P(at, dur, q => { const n = Math.floor(q * txt.length), r = rng(Math.floor(q * 30) + 1);
    node.textContent = txt.slice(0, n) + (q < 1 ? txt.slice(n, n + 4).replace(/\S/g, () => glyph[Math.floor(r() * glyph.length)]) : ''); });
}
function iconAnim(ic, kind, t0, t1) {
  const d = t1 - t0, spin = ic.querySelector('.spin');
  if (kind === 'spin' && spin) F(spin, { rotation: 0 }, { rotation: d * 220, svgOrigin: '24 24', ease: 'none', duration: d }, t0);
  if (kind === 'jam' && spin) F(spin, { rotation: 0 }, { rotation: 18, svgOrigin: '24 24', duration: .07, repeat: Math.floor(d / .07), yoyo: true, ease: 'steps(1)' }, t0);
  if (kind === 'blink') F(ic, { opacity: 1 }, { opacity: .25, duration: .16, ease: 'steps(1)', repeat: Math.floor(d / .16), yoyo: true }, t0);
  if (kind === 'pulse') F(ic, { scale: 1 }, { scale: 1.22, duration: .3, ease: 'sine.inOut', repeat: Math.floor(d / .3), yoyo: true, transformOrigin: '50% 50%' }, t0);
  if (kind === 'shake') F(ic, { rotation: -8 }, { rotation: 8, duration: .08, repeat: Math.floor(d / .08), yoyo: true, transformOrigin: '50% 50%' }, t0);
  if (kind === 'dash' || kind === 'lift') F(ic, { x: -14, y: kind === 'lift' ? 10 : 0 }, { x: 10, y: kind === 'lift' ? -10 : 0, duration: .35, repeat: Math.floor(d / .35), yoyo: true, ease: 'sine.inOut' }, t0);
  if (kind === 'flip') F(ic, { rotation: 0 }, { rotation: 180, duration: .6, ease: 'back.inOut(2)', transformOrigin: '50% 50%' }, t0 + .1);
  if (kind === 'draw') ic.querySelectorAll('path').forEach((p, i) => { F(p, { strokeDasharray: 50, strokeDashoffset: 50 }, { strokeDashoffset: 0, duration: .25 }, t0 + .15 + i * .18); });
}
const CARD = {
  badge(c) { const e = el('div', 'badge', `${svg(c.ic)}<div><span class="scr"></span>${c.sub ? `<small>${c.sub}</small>` : ''}</div>`);
    if (c.red) { e.style.borderLeftColor = '#ff3d0d'; e.style.background = 'rgba(30,8,4,.95)'; }
    return [e, (t0, t1) => { scramble(e.querySelector('.scr'), c.txt, t0 + .1); iconAnim(e.querySelector('.ic'), c.icA, t0, t1); }]; },
  capsule(c) { const e = el('div', 'capsule', `<span class="dot"></span>${svg(c.ic)}<span class="scr"></span>`);
    return [e, (t0, t1) => { scramble(e.querySelector('.scr'), `[ ${c.txt} ]`, t0 + .1, .7); iconAnim(e.querySelector('.ic'), 'spin', t0, t1);
      F(e.querySelector('.dot'), { opacity: 1 }, { opacity: .2, duration: .4, repeat: Math.floor((t1 - t0) / .4), yoyo: true }, t0); }]; },
  radar(c) {
    const e = el('div', 'radarCard', `<svg class="rad" viewBox="0 0 150 150"><g fill="none" stroke="#8D99AE" stroke-width="2" opacity=".7">
      <circle cx="75" cy="75" r="70"/><circle cx="75" cy="75" r="46"/><circle cx="75" cy="75" r="22"/><path d="M75 5V145M5 75H145"/></g>
      <path class="swp" d="M75 75L75 5A70 70 0 0 1 135 40Z" fill="rgba(255,84,0,.55)"/><circle class="blip" cx="104" cy="52" r="7" fill="#FF5400"/></svg>
      <div class="t1">FOG OF WAR</div><div class="t2">// VISIBILITY</div><div style="display:flex;gap:18px;align-items:flex-end"><span class="num">0%</span></div><div class="meter"><i></i></div>`);
    return [e, (t0, t1) => { const d = t1 - t0, num = e.querySelector('.num');
      F(e.querySelector('.swp'), { rotation: 0 }, { rotation: d * 300, svgOrigin: '75 75', ease: 'none', duration: d }, t0);
      F(e.querySelector('.blip'), { opacity: 0 }, { opacity: 1, duration: .3, repeat: Math.floor(d / .3), yoyo: true }, t0);
      F(e.querySelector('.meter i'), { scaleX: 0 }, { scaleX: .4, duration: 1.1, ease: 'power3.out' }, t0 + .3);
      P(t0 + .3, 1.1, q => num.textContent = Math.round(q * 40) + '%', 'power3.out'); }]; },
  alert(c) { const e = el('div', 'alert', `<div class="in">${svg('warn')}<div><span class="scr"></span><small>DECISION LOOP: LOCKED</small></div></div>`);
    return [e, (t0, t1) => { scramble(e.querySelector('.scr'), 'ANALYSIS PARALYSIS ALERT', t0 + .05, .6);
      F(e.querySelector('.in'), { backgroundColor: '#ff3d0d' }, { backgroundColor: '#ffb08a', duration: .2, ease: 'steps(1)', repeat: Math.floor((t1 - t0) / .2), yoyo: true }, t0); }]; },
  dossier(c) { const e = el('div', 'dossier', `<div class="tag">CLASSIFIED // FILE 060</div><div class="t">THE 60% RULE</div><div class="tag">// DOSSIER</div><div class="ln"></div><div class="ln"></div><div class="stamp">GO</div>`);
    return [e, (t0) => F(e.querySelector('.stamp'), { scale: 3, autoAlpha: 0, rotation: -30 }, { scale: 1, autoAlpha: 1, rotation: -9, duration: .3, ease: 'back.out(2)' }, t0 + .75)]; },
  engage(c) { const e = el('div', 'engage', `${svg('knight')}<span>TACTICAL MOVE:</span><span class="st">STANDBY</span>`), st = e.querySelector('.st');
    return [e, () => { F(e, { backgroundColor: '#2B2D42', color: '#8D99AE', borderColor: '#8D99AE' }, { backgroundColor: '#FF5400', color: '#111315', borderColor: '#FF5400', duration: .25 }, c.on);
      P(c.on, .01, q => st.textContent = q >= 1 ? 'ENGAGED ✓' : 'STANDBY');
      F(e, { scale: 1 }, { scale: 1.12, duration: .14, yoyo: true, repeat: 1 }, c.on); }]; },
  archive(c) { const e = el('div', 'archive', `<div class="t">${svg('star')}<span class="scr"></span></div><small>CLARITY FOLLOWS COURAGE</small><div class="sheen"></div>`);
    e.querySelector('.ic').style.color = '#FF5400';
    return [e, (t0) => { scramble(e.querySelector('.scr'), '[ ◉ COMMANDER ARCHIVE // MOVE ]', t0 + .1, .7);
      F(e.querySelector('.sheen'), { x: -260 }, { x: 900, duration: .9, ease: 'power2.inOut' }, t0 + .5); F(e.querySelector('.sheen'), { x: -260 }, { x: 900, duration: .9, ease: 'power2.inOut' }, t0 + 1.3 + .2); }]; },
  bar(c) { const e = el('div', 'barCard', `<div class="row"><span class="scr"></span><b>0%</b></div><div class="meter"><i></i></div>`), b = e.querySelector('b'), i = e.querySelector('.meter i');
    return [e, (t0, t1) => { scramble(e.querySelector('.scr'), 'LOADING... STUCK', t0 + .05);
      P(t0, t1 - t0, q => { const d = (t1 - t0) * q, v = d < .5 ? d / .5 * 99 : 99 - (Math.floor(d * 14) % 3) * .3; b.textContent = v.toFixed(d < .5 ? 0 : 1) + '%'; i.style.transform = `scaleX(${v / 100})`; }); }]; },
  counter(c) { const e = el('div', 'counter', `<div class="l">TIME WASTED</div><div class="d">00:00:00</div>`), dg = e.querySelector('.d');
    return [e, (t0, t1) => P(t0, t1 - t0, q => { const s = Math.floor(q * (t1 - t0) * 4211); dg.textContent = [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); })]; },
  toggle(c) { const e = el('div', 'toggle', `${svg('anchor')}<span class="off">PARKED</span><div class="sw"><i></i></div><span class="on">MOVING</span>`);
    e.querySelector('.ic').style.color = '#8D99AE';
    return [e, () => { F(e.querySelector('.sw i'), { x: 0, backgroundColor: '#8D99AE' }, { x: 62, backgroundColor: '#111315', duration: .3, ease: 'back.out(2)' }, c.on);
      F(e.querySelector('.sw'), { backgroundColor: '#2B2D42', borderColor: '#8D99AE' }, { backgroundColor: '#FF5400', borderColor: '#FF5400', duration: .3 }, c.on);
      F(e.querySelector('.off'), { color: '#8D99AE' }, { color: '#555a66', duration: .3 }, c.on); F(e.querySelector('.on'), { color: '#555a66' }, { color: '#FF5400', duration: .3 }, c.on);
      F(e.querySelector('.ic'), { color: '#8D99AE', y: 0 }, { color: '#FF5400', y: -8, duration: .3 }, c.on); }]; },
  gauge(c) { const e = el('div', 'gaugeCard', `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="none" stroke="#2B2D42" stroke-width="14"/>
      <circle class="arc" cx="60" cy="60" r="48" fill="none" stroke="#FF5400" stroke-width="14" stroke-linecap="butt" transform="rotate(-90 60 60)" stroke-dasharray="301.6" stroke-dashoffset="301.6"/></svg>
      <div><div class="n">0%</div><small>60% DATA = GO ✓</small></div>`), n = e.querySelector('.n');
    return [e, (t0) => { F(e.querySelector('.arc'), { strokeDashoffset: 301.6 }, { strokeDashoffset: 301.6 * .4, duration: 1.6, ease: 'power2.inOut' }, t0 + .2);
      P(t0 + .2, 1.6, q => n.textContent = Math.round(q * 60) + '%', 'power2.inOut'); }]; },
};
D.panels.forEach((p, n) => (CFG[n].cards || []).forEach(c => {
  const [e, anim] = CARD[c.t](c); e.classList.add('card');
  if (c.l != null) e.style.left = c.l + 'px'; if (c.r != null) e.style.right = c.r + 'px'; e.style.top = c.y + 'px';
  cardsEl.append(e);
  const t0 = c.at ?? p.s + (c.d ?? .35), t1 = Math.min(c.u ?? p.e - .1, D.dur);
  sfx(t0, 'blip');
  F(e, { autoAlpha: 0, x: c.r != null ? 60 : -60, scale: .9 }, { autoAlpha: 1, x: 0, scale: 1, duration: .38, ease: 'back.out(1.8)' }, t0);
  if (t1 < D.dur) F(e, { autoAlpha: 1 }, { autoAlpha: 0, duration: .14 }, t1 - .14);
  anim(t0, t1);
}));

/* ---------------- shapes / fx ---------------- */
const NS = 'http://www.w3.org/2000/svg';
const svgLayer = (g, inner) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 1080 1920'); s.setAttribute('width', 1080); s.setAttribute('height', 1920);
  s.style.cssText = 'position:absolute;inset:0;overflow:visible'; s.innerHTML = inner; g.append(s); return s; };
function shakeAt(t, a, dur = .5) { sfx(t, 'impact', Math.min(1, a / 24)); P(t, dur, q => { const d = (1 - q) * a; cam.style.transform = q <= 0 || q >= 1 ? '' : `translate(${Math.sin(q * 70) * d}px,${Math.cos(q * 53) * d}px) rotate(${Math.sin(q * 41) * d * .02}deg)`; }); }
const FX = {
  rings(g, p, o) { const s = svgLayer(g, [1, 1.35, 1.75].map((k, i) => `<circle cx="${o.x}" cy="${o.y}" r="${o.r * k}" fill="none" stroke="${i == 1 ? '#FF5400' : '#F2EDE4'}" stroke-width="${i == 1 ? 5 : 3}" stroke-dasharray="${i == 1 ? '40 26' : '10 18'}" opacity=".55"/>`).join('') +
      `<path d="M${o.x} ${o.y}L${o.x} ${o.y - o.r * 1.75}" stroke="#FF5400" stroke-width="4" opacity=".7"/>`);
    [...s.children].forEach((c, i) => { F(c, { rotation: 0 }, { rotation: (i % 2 ? -1 : 1) * 70 * (i + 1), svgOrigin: `${o.x} ${o.y}`, ease: 'none', duration: p.e - p.s }, p.s);
      F(c, { scale: .6, opacity: 0 }, { scale: 1, opacity: i == 3 ? .7 : .55, duration: .9, ease: 'expo.out', svgOrigin: `${o.x} ${o.y}` }, p.s + .1 * i); }); },
  spin(g, p, o) { const s = svgLayer(g, `<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="none" stroke="#FF5400" stroke-width="5" stroke-dasharray="6 22" opacity=".8"/>`);
    F(s.firstChild, { rotation: 0, opacity: 0 }, { rotation: 140, opacity: .8, svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: 'none' }, p.s); },
  sparks(g, p, o) { const r = rng(o.x + o.y), t = p.s + o.t; let h = '';
    for (let i = 0; i < o.n; i++) { const a = i / o.n * Math.PI * 2 + r() * .3, r0 = o.rad * (.55 + r() * .15), r1 = o.rad * (.8 + r() * .25);
      h += `<path d="M${o.x + Math.cos(a) * r0} ${o.y + Math.sin(a) * r0}L${o.x + Math.cos(a) * r1} ${o.y + Math.sin(a) * r1}" stroke="${i % 3 ? '#FF5400' : '#111315'}" stroke-width="${8 + r() * 6}" stroke-linecap="round"/>`; }
    const s = svgLayer(g, h);
    [...s.children].forEach((c, i) => { const L = c.getTotalLength ? 400 : 400;
      F(c, { strokeDasharray: L, strokeDashoffset: L, opacity: 1 }, { strokeDashoffset: 0, duration: .22, ease: 'power3.out' }, t + i * .012);
      F(c, { opacity: 1 }, { opacity: 0, duration: .35 }, t + .55 + i * .01); }); },
  grid(g, p) { let h = ''; for (let x = 60; x < 1080; x += 160) h += `<path d="M${x} -200V2200"/>`; for (let y = -160; y < 2100; y += 160) h += `<path d="M-100 ${y}H1200"/>`;
    const s = svgLayer(g, `<g stroke="#F2EDE4" stroke-width="1.6" opacity=".22">${h}</g><g font-family="JetBrains Mono" font-size="20" fill="#FF5400" opacity=".8">${[0, 1, 2, 3].map(i => `<text x="${80 + i * 240}" y="${1700 - i * 90}">${(31.2 + i * .37).toFixed(2)}N</text>`).join('')}</g>`);
    F(s.firstChild, { y: 0, opacity: 0 }, { y: 160, opacity: .22, duration: p.e - p.s, ease: 'none' }, p.s);
    F(s.lastChild, { opacity: 0 }, { opacity: .8, duration: .3, repeat: 5, yoyo: true, ease: 'steps(1)' }, p.s + .3); },
  scanner(g, p) { sfx(p.s + .15, 'scan'); const ln = el('div'); ln.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:8px;background:#FF5400;box-shadow:0 0 30px 12px rgba(255,84,0,.55)'; g.append(ln);
    F(ln, { y: 260, opacity: .9 }, { y: 1700, duration: 1.05, ease: 'sine.inOut', repeat: 1, yoyo: true }, p.s + .15); },
  reticle(g, p, o) { const k = 70, b = (sx, sy) => `<path d="M${o.x + sx * k} ${o.y + sy * k - sy * 38}V${o.y + sy * k}H${o.x + sx * k - sx * 38}"/>`;
    const s = svgLayer(g, `<g fill="none" stroke="#FF5400" stroke-width="7">${b(1, 1)}${b(-1, 1)}${b(1, -1)}${b(-1, -1)}</g><g stroke="#FF5400" stroke-width="3"><path d="M${o.x} ${o.y - 40}V${o.y - 14}M${o.x} ${o.y + 14}V${o.y + 40}M${o.x - 40} ${o.y}H${o.x - 14}M${o.x + 14} ${o.y}H${o.x + 40}"/></g>`);
    F(s.firstChild, { scale: 3.2, opacity: 0, rotation: 45 }, { scale: 1, opacity: 1, rotation: 0, svgOrigin: `${o.x} ${o.y}`, duration: .8, ease: 'expo.out' }, p.s + o.t);
    F(s.lastChild, { opacity: 0 }, { opacity: 1, duration: .14, repeat: 9, yoyo: true, ease: 'steps(1)' }, p.s + o.t + .7); },
  tick(g, p, o) { for (let t = p.s + .25; t < p.e - .1; t += .5) sfx(t, 'tick'); const s = svgLayer(g, `<circle cx="${o.x}" cy="${o.y}" r="360" fill="none" stroke="#FF5400" stroke-width="10" stroke-dasharray="3 45" opacity=".9"/>`);
    F(s.firstChild, { rotation: 0 }, { rotation: 7.5 * Math.floor((p.e - p.s) * 2), svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: `steps(${Math.floor((p.e - p.s) * 2)})` }, p.s); },
  frame(g, p) { const m = 60, L = 120, s = svgLayer(g, `<g fill="none" stroke="#F2EDE4" stroke-width="6" opacity=".85">
      <path d="M${m} ${m + L}V${m}H${m + L}"/><path d="M${1080 - m - L} ${m}H${1080 - m}V${m + L}"/><path d="M${m} ${1920 - m - L}V${1920 - m}H${m + L}"/><path d="M${1080 - m - L} ${1920 - m}H${1080 - m}V${1920 - m - L}"/></g>`);
    F(s.firstChild, { scale: 1.25, opacity: 0 }, { scale: 1, opacity: .85, svgOrigin: '540 960', duration: 1.4, ease: 'power3.inOut' }, p.s + .1); },
  strike(g, p, o) { const s = svgLayer(g, `<path d="M120 1180L960 340" stroke="#FF5400" stroke-width="34" stroke-linecap="round" opacity=".95"/>`);
    F(s.firstChild, { strokeDasharray: 1200, strokeDashoffset: 1200 }, { strokeDashoffset: 0, duration: .25, ease: 'power4.out' }, p.s + o.t); shakeAt(p.s + o.t + .15, 10, .3); },
  jitter(g, p) { [0, .8, 1.4].forEach(d => shakeAt(p.s + .4 + d, 7, .22)); },
  warn(g, p) { const tri = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -46L50 40H-50Z" fill="#FF5400" stroke="#111315" stroke-width="6"/><path d="M0 -14V12" stroke="#111315" stroke-width="9" stroke-linecap="round"/><circle cy="26" r="5" fill="#111315"/></g>`;
    const s = svgLayer(g, tri(110, 140) + tri(970, 140) + tri(110, 1720) + tri(970, 1720));
    F(s.children, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, transformOrigin: '50% 50%', duration: .3, ease: 'back.out(3)', stagger: .06 }, p.s + .2);
    F(s.children, { opacity: 1 }, { opacity: .2, duration: .18, repeat: 12, yoyo: true, ease: 'steps(1)' }, p.s + .6); },
  speed(g, p, o) { const r = rng(5); let h = ''; for (let i = 0; i < 22; i++) { const y = o.y - 360 + r() * 720, L = 160 + r() * 380; h += `<path d="M1100 ${y}h${L}" stroke="${i % 4 ? '#F2EDE4' : '#FF5400'}" stroke-width="${3 + r() * 6}" opacity="${.35 + r() * .5}"/>`; }
    const s = svgLayer(g, h); [...s.children].forEach((c, i) => F(c, { x: 0 }, { x: -1800, duration: .55 + (i % 5) * .08, ease: 'none', repeat: 6, delay: 0 }, p.s + (i % 7) * .07)); },
  glow(g, p, o) { const d = el('div'); d.style.cssText = `position:absolute;left:${o.x - 300}px;top:${o.y - 300}px;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(255,170,90,.55),rgba(255,84,0,0) 70%);mix-blend-mode:screen`; g.append(d);
    F(d, { scale: .8, opacity: .6 }, { scale: 1.15, opacity: 1, duration: .25, repeat: Math.floor((p.e - p.s) / .25), yoyo: true, ease: 'sine.inOut' }, p.s); },
  shake(g, p, o) { shakeAt(o.at ?? p.s + o.t, o.a, .55); },
  flashK(g, p, o) { F('#flashO', { opacity: .9 }, { opacity: 0, duration: .45 }, o.at); F(p.el.firstChild, { scale: 1.12 }, { scale: 1, duration: .5, ease: 'expo.out' }, o.at); },
  arrow(g, p, o) { const s = svgLayer(g, `<path d="M760 1500C620 1380 420 1340 200 1170" fill="none" stroke="#FF5400" stroke-width="26" stroke-linecap="round"/><path d="M265 1135L180 1155L235 1225" fill="none" stroke="#FF5400" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`);
    F(s.children[0], { strokeDasharray: 800, strokeDashoffset: 800 }, { strokeDashoffset: 0, duration: .5, ease: 'power3.inOut' }, p.s + o.t);
    F(s.children[1], { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, svgOrigin: '200 1170', duration: .25, ease: 'back.out(3)' }, p.s + o.t + .45); },
  beams(g, p) { [0, 1, 2].forEach(i => { const b = el('div'); b.style.cssText = 'position:absolute;left:-600px;top:-400px;width:260px;height:3000px;transform-origin:50% 50%;background:linear-gradient(90deg,transparent,rgba(255,180,110,.32),transparent);mix-blend-mode:screen'; g.append(b);
      F(b, { x: -200 + i * 140, rotation: 45 }, { x: 1900 + i * 140, rotation: 45, duration: 1.6, ease: 'power1.inOut' }, p.s + .2 + i * .35); }); },
  waves(g, p, o) { const s = svgLayer(g, [0, 1, 2, 3].map(() => `<circle cx="${o.x}" cy="${o.y}" r="60" fill="none" stroke="#FFB070" stroke-width="6"/>`).join(''));
    [...s.children].forEach((c, i) => F(c, { attr: { r: 40 }, opacity: .9 }, { attr: { r: 820 }, opacity: 0, duration: 1.5, ease: 'power2.out', repeat: 1 }, p.s + i * .38)); },
  ripple(g, p, o) { const s = svgLayer(g, [0, 1, 2].map(i => `<circle cx="${o.x}" cy="${o.y}" r="20" fill="none" stroke="${i == 1 ? '#F2EDE4' : '#FF5400'}" stroke-width="8"/>`).join(''));
    [...s.children].forEach((c, i) => F(c, { attr: { r: 20 }, opacity: 1 }, { attr: { r: 420 }, opacity: 0, duration: 1, ease: 'power2.out' }, p.s + o.t + i * .2)); },
  sweep(g, p, o) { const s = svgLayer(g, `<defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#FF5400" stop-opacity="0"/><stop offset="1" stop-color="#FF5400" stop-opacity=".7"/></linearGradient></defs>
      <path d="M${o.x} ${o.y}L${o.x + o.r} ${o.y}A${o.r} ${o.r} 0 0 0 ${o.x + o.r * Math.cos(-.9)} ${o.y + o.r * Math.sin(-.9)}Z" fill="url(#sg)"/>
      ${[[300, 860], [690, 870], [430, 1210], [700, 1180]].map(([x, y]) => `<g opacity="0"><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#F2EDE4" stroke-width="5"/><path d="M${x - 52} ${y}H${x + 52}M${x} ${y - 52}V${y + 52}" stroke="#F2EDE4" stroke-width="3"/></g>`).join('')}`);
    F(s.children[1], { rotation: 0 }, { rotation: -360 * 2, svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: 'none' }, p.s);
    [...s.children].slice(2).forEach((c, i) => F(c, { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, transformOrigin: '50% 50%', duration: .3, ease: 'back.out(2)' }, p.s + .6 + i * .55)); },
  path(g, p) { const s = svgLayer(g, `<path d="M980 1700C760 1560 900 1300 620 1180S300 980 180 700" fill="none" stroke="#FF5400" stroke-width="12" stroke-dasharray="26 20" stroke-linecap="round"/>`);
    F(s.firstChild, { strokeDashoffset: 0, opacity: 0 }, { strokeDashoffset: -460, opacity: .95, duration: p.e - p.s, ease: 'none' }, p.s); },
  gloss(g, p, o) { const d = el('div'); d.style.cssText = 'position:absolute;top:-500px;left:0;width:240px;height:3000px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);mix-blend-mode:screen'; g.append(d);
    F(d, { x: -500, rotation: 30 }, { x: 1500, rotation: 30, duration: .8, ease: 'power2.inOut' }, p.s + o.t); },
  loop(g, p, o) { const arc = (a0, a1) => { const r = o.r, p0 = [o.x + r * Math.cos(a0), o.y + r * Math.sin(a0)], p1 = [o.x + r * Math.cos(a1), o.y + r * Math.sin(a1)]; return `M${p0}A${r} ${r} 0 0 1 ${p1}`; };
    const s = svgLayer(g, `<g fill="none" stroke="#FF5400" stroke-width="12" stroke-linecap="round"><path d="${arc(-.3, 1.8)}"/><path d="${arc(2.84, 4.94)}"/>
      <path d="M${o.x + o.r * Math.cos(1.8) - 30} ${o.y + o.r * Math.sin(1.8) - 10}l28 12l-4 32"/><path d="M${o.x + o.r * Math.cos(4.94) + 30} ${o.y + o.r * Math.sin(4.94) + 10}l-28 -12l4 -32"/></g>`);
    F(s.firstChild, { rotation: 0, opacity: 0 }, { rotation: 300, opacity: .9, svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: 'none' }, p.s); },
  halo(g, p, o) { let h = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r0 = o.r * 1.05, r1 = o.r * (i % 2 ? 1.25 : 1.45); h += `<path d="M${o.x + Math.cos(a) * r0} ${o.y + Math.sin(a) * r0}L${o.x + Math.cos(a) * r1} ${o.y + Math.sin(a) * r1}"/>`; }
    const s = svgLayer(g, `<g stroke="#FFB070" stroke-width="5" stroke-linecap="round" opacity=".8">${h}</g><polygon points="${[0, 1, 2, 3, 4, 5].map(i => [o.x + Math.cos(i * Math.PI / 3) * o.r * .95, o.y + Math.sin(i * Math.PI / 3) * o.r * .95]).join(' ')}" fill="none" stroke="#F2EDE4" stroke-width="3" opacity=".6"/>`);
    F(s.children[0], { rotation: 0, opacity: 0, scale: .8 }, { rotation: 40, opacity: .8, scale: 1, svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: 'power1.out' }, p.s);
    F(s.children[1], { rotation: 0, opacity: 0 }, { rotation: -60, opacity: .6, svgOrigin: `${o.x} ${o.y}`, duration: p.e - p.s, ease: 'none' }, p.s); },
};
D.panels.forEach((p, n) => {
  const list = CFG[n].fx || []; if (!list.length) return;
  const g = el('div', 'fxg'); g.style.visibility = 'hidden'; fxEl.append(g);
  S(g, { visibility: 'visible' }, p.s); S(g, { visibility: 'hidden' }, Math.min(p.e + .05, D.dur));
  list.forEach(([name, o]) => FX[name](g, p, o));
});

/* ---------------- player / render hooks ---------------- */
const au = $('#au'), seek = $('#seek'), tm = $('#tm'), btn = $('#play');
seek.max = D.dur;
const fmt = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function fit() {
  const s = RENDER ? 1 : Math.min(innerWidth / 1080, (innerHeight - 76) / 1920), wrap = $('#stageWrap');
  wrap.style.width = 1080 * s + 'px'; wrap.style.height = 1920 * s + 'px'; stage.style.transform = `scale(${s})`;
  $('#ctrl').style.width = Math.max(320, 1080 * s) + 'px';
}
addEventListener('resize', fit); fit();
let playing = false;
const show = t => { tl.time(Math.min(t, D.dur)); grainAt(Math.floor(t * 30)); seek.value = t; tm.textContent = `${fmt(t)} / ${fmt(D.dur)}`; };
function play() { $('#startBtn').style.display = 'none'; if (au.currentTime >= D.dur - .05) au.currentTime = 0; au.play(); playing = true; btn.textContent = '❚❚'; btn.setAttribute('aria-label', 'Pause'); }
function pause() { au.pause(); playing = false; btn.textContent = '▶'; btn.setAttribute('aria-label', 'Play'); }
btn.onclick = () => playing ? pause() : play();
$('#startBtn').onclick = play;
$('#replay').onclick = () => { au.currentTime = 0; show(0); play(); };
seek.oninput = () => { au.currentTime = +seek.value; show(+seek.value); };
au.onended = pause;
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); } });
(function loop() { if (playing) show(au.currentTime); requestAnimationFrame(loop); })();

window.renderFrame = (f, fps) => { tl.time(f / fps); grainAt(f); };
window.renderStart = () => {};
Promise.all([document.fonts.ready, ...D.panels.map(p => p.img.decode().catch(() => {}))]).then(() => { show(0); window.ready = true; });
