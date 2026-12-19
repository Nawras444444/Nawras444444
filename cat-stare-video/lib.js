/* Core helpers, sprites, text images and the flat-editorial illustration library. */
const W = 1080, H = 1920, stage = { W, H };
const C = { cream: '#F5ECDC', paper: '#FFF8EC', ink: '#1E2246', mari: '#F4A63A', mariD: '#D9822B', teal: '#2F8F89',
  coral: '#EF6B5B', tealM: '#86C3BC', mariT: '#F8D9A8', tealT: '#C3DEDA', coralT: '#F7C6BE', inkT: '#DAD7E2', night: '#2A2F5C' };
const FONT = { title: '"Bricolage Grotesque"', sans: '"DM Sans"', mono: '"DM Mono"' };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = { out: p => 1 - Math.pow(1 - p, 3), io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => { const k = 1.2, c = k + 1; return 1 + c * Math.pow(p - 1, 3) + k * Math.pow(p - 1, 2) } };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
const norm = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');

/* ---------- timeline cues */
const SC = {}; TL.scenes.forEach((s, i) => { s.i = i; SC[s.id] = s });
TL.scenes.forEach((s, i) => { const n = TL.scenes[i + 1]; s.tEnd = n ? n.T + 0.62 : TL.dur + 1 });
function cw(sid, word, nth = 0) { let n = 0; for (const w of SC[sid].words) if (norm(w.w) === norm(word) && n++ === nth) return w.s;
  throw new Error('no cue ' + sid + ':' + word) }
const cl = (sid, i) => SC[sid].clauses[i].s;

/* ---------- sprites + norostyle entrances */
const items = [], lives = [];
const CANVAS_T = ['mosaic', 'pixel', 'slices', 'mosaicT', 'slicesT'], BANNED = ['glow', 'tumble'];
const POOL = {
  bg: ['slide', 'arc', 'stretch', 'zoom', 'stop', 'flip', 'spin'],
  card: ['slide', 'arc', 'slam', 'flip', 'zoom', 'stretch', 'stop', 'pendulum', 'unfold', 'rubber', 'iris', 'wipe'],
  char: ['slide', 'arc', 'slam', 'zoom', 'stretch', 'pop', 'rubber', 'iris', 'blur', 'flip', 'unfold', 'grow', 'spin'],
  sym: ['pop', 'stamp', 'draw', 'iris', 'flicker', 'shutter', 'torn', 'wipe', 'blur', 'flipX', 'grow', 'rubber', 'unfold', 'stretchF', 'spin', 'arc', 'mosaic', 'pixel'],
  hl: ['draw', 'stretchF', 'wipe', 'torn'],
  text: NORO.TECH.text
};
function mkSprite(s, o) {
  let el;
  if (o.src) { el = new Image(); el.src = o.src; el.width = o.w; el.height = o.h; s.imgs.push(el) }
  else { el = document.createElement('div'); el.innerHTML = o.html || '' }
  el.className = 'sp ' + (o.cls || '');
  Object.assign(el.style, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px', opacity: 0, zIndex: o.z || 1 });
  s.el.appendChild(el);
  return { el, img: o.src ? el : null, x: o.x, y: o.y, w: o.w, h: o.h, pad: 200, name: o.name || '' };
}
let lastT0 = 0;
function add(s, sp, pool, t0, dur, opts = {}) {
  let techs = (opts.techs || POOL[pool]).filter(t => !BANNED.includes(t) && (sp.img || !CANVAS_T.includes(t)));
  const cls = pool === 'text' ? 'text' : pool === 'bg' || pool === 'card' ? 'outside' : pool === 'char' ? 'outside' : 'reveal';
  const ease = opts.ease || ['cubic', 'quint', 'back'][Math.floor(hash(t0 * 7.13 + sp.x) * 3)];
  let spec = opts.spec || NORO.pick(cls, { techs, dir: opts.dir, ease });
  if (!techs.includes(spec.tech)) spec.tech = techs[Math.floor(hash(t0 * 3.1 + sp.y) * techs.length)];
  if (CANVAS_T.includes(spec.tech)) {
    const c = document.createElement('canvas'); c.width = sp.w + 2 * sp.pad; c.height = sp.h + 2 * sp.pad; c.className = 'sp';
    Object.assign(c.style, { left: (sp.x - sp.pad) + 'px', top: (sp.y - sp.pad) + 'px', display: 'none', zIndex: sp.el.style.zIndex });
    s.el.appendChild(c); sp.canvas = c;
  }
  items.push({ sp, spec, t0, dur, s });
  if (!opts.silent) NORO.schedule.push({ t: t0, dur, sound: NORO.SOUND[spec.tech], size: Math.sqrt(sp.w * sp.h), gain: opts.gain ?? 1, name: sp.name, tech: spec.tech, dir: spec.dir, ease: spec.ease });
  return spec;
}
function live(s, o, svg, anim) {
  const sp = mkSprite(s, { ...o, html: svg });
  if (anim) { const r = {}; sp.el.querySelectorAll('[data-k]').forEach(e => r[e.dataset.k] = e); lives.push({ s, fn: T => anim(r, T, sp) }) }
  return sp;
}
const svg = (vb, inner, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%" overflow="visible" ${extra}>${inner}</svg>`;
const svgSrc = (w, h, inner, vb) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}">${inner}</svg>`);
const img = (s, o, inner, vb) => mkSprite(s, { ...o, src: svgSrc(o.w, o.h, inner, vb) });
const set = (el, k, v) => el && el.setAttribute(k, v);
const rot = (a, x, y) => `rotate(${a.toFixed(2)} ${x} ${y})`;

/* ---------- text as images (all norostyle text techniques work on them) */
function textImg(lines, o) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), size = o.size, font = `${o.weight || 800} ${size}px ${o.family || FONT.title}`;
  x.font = font; if (o.ls) x.letterSpacing = o.ls + 'px';
  const pad = o.pad ?? 18, lh = o.lh ?? size * 1.08, ws = lines.map(l => x.measureText(l).width);
  const w = Math.ceil(Math.max(...ws) + pad * 2), h = Math.ceil(lh * (lines.length - 1) + size * 1.25 + pad * 2);
  c.width = w; c.height = h; x.font = font; if (o.ls) x.letterSpacing = o.ls + 'px'; x.fillStyle = o.color || C.ink;
  const words = [];
  lines.forEach((l, i) => {
    const lx = o.align === 'center' ? (w - ws[i]) / 2 : pad, by = pad + lh * i + size * 0.95;
    let cx = lx; for (const part of l.split(/(\s+)/)) { const pw = x.measureText(part).width;
      if (part.trim()) { const m = part.match(/^([¿¡"(]*)(.*?)([?!.,:;")]*)$/), lw = x.measureText(m[1]).width;
        words.push({ t: m[2], x: cx + lw, y: by - size * 0.78, w: x.measureText(m[2]).width, h: size * 0.98 }) } cx += pw }
    x.fillText(l, lx, by);
  });
  return { src: c.toDataURL(), w, h, words, pad };
}
function chipImg(text, bg, fg = C.paper, size = 24) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `500 ${size}px ${FONT.mono}`;
  x.font = font; x.letterSpacing = '3px'; const tw = x.measureText(text).width, w = Math.ceil(tw + 40), h = Math.ceil(size + 26);
  c.width = w; c.height = h; x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, 12); x.fill();
  x.font = font; x.letterSpacing = '3px'; x.fillStyle = fg; x.textBaseline = 'middle'; x.fillText(text, 20, h / 2 + 1);
  return { src: c.toDataURL(), w, h };
}
const hlSVG = (w, h, color, seed) => `<path d="M6,${h * .18} Q${w * .5},${h * .02 + seed * 4} ${w - 4},${h * .12} L${w - 8},${h * .9} Q${w * .5},${h - seed * 5} 4,${h * .94} Z" fill="${color}"/>`;

/* ---------- illustration library (flat editorial: dot eyes, rosy cheeks, rounded bodies) */
const EYES = {
  dot: `<circle cx="116" cy="120" r="10" fill="${C.ink}"/><circle cx="184" cy="120" r="10" fill="${C.ink}"/><circle cx="119.5" cy="116" r="3" fill="${C.paper}"/><circle cx="187.5" cy="116" r="3" fill="${C.paper}"/>`,
  wide: `<circle cx="116" cy="120" r="14" fill="${C.ink}"/><circle cx="184" cy="120" r="14" fill="${C.ink}"/><circle cx="121" cy="114" r="4.5" fill="${C.paper}"/><circle cx="189" cy="114" r="4.5" fill="${C.paper}"/>`,
  closed: `<path d="M103,121 q13,9 26,0 M171,121 q13,9 26,0" stroke="${C.ink}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
  squeeze: `<path d="M104,112 l20,8 l-20,8 M196,112 l-20,8 l20,8" stroke="${C.ink}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  swirl: `<path d="M116,120 m0,-3 a3,3 0 1 1 -3,3 a6,6 0 1 1 6,6 a9,9 0 1 1 -9,-9 a12,12 0 1 1 12,12" stroke="${C.ink}" stroke-width="3.5" fill="none"/><path d="M184,120 m0,-3 a3,3 0 1 0 3,3 a6,6 0 1 0 -6,6 a9,9 0 1 0 9,-9 a12,12 0 1 0 -12,12" stroke="${C.ink}" stroke-width="3.5" fill="none"/>`
};
const MOUTH = {
  w: `<path d="M150,149 q-7,10 -15,4 M150,149 q7,10 15,4" stroke="${C.ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  open: `<path d="M150,147 v5" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="150" cy="166" rx="13" ry="15" fill="${C.coral}" stroke="${C.ink}" stroke-width="3.4"/>`,
  flat: `<path d="M141,156 h18" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>`
};
function catFront(o = {}) {
  return `<g data-k="cat"><g data-k="body">
  <path d="M60,300 C60,222 100,178 150,178 C200,178 240,222 240,300 Z" fill="${C.mari}"/>
  <path d="M116,300 C116,246 132,210 150,210 C168,210 184,246 184,300 Z" fill="${C.paper}"/>
  <path d="M101,201 Q150,229 199,201" stroke="${C.teal}" stroke-width="13" fill="none" stroke-linecap="round"/>
  <circle cx="150" cy="223" r="9" fill="${C.coral}"/></g>
  <g data-k="head">
  <g data-k="earL"><path d="M64,106 L82,34 Q88,21 99,30 L136,74 Z" fill="${C.mari}"/><path d="M81,90 L92,47 L118,74 Z" fill="${C.coral}" opacity=".55"/></g>
  <g data-k="earR"><path d="M236,106 L218,34 Q212,21 201,30 L164,74 Z" fill="${C.mari}"/><path d="M219,90 L208,47 L182,74 Z" fill="${C.coral}" opacity=".55"/></g>
  <ellipse cx="150" cy="122" rx="95" ry="79" fill="${C.mari}"/>
  <path d="M150,49 v21 M131,54 v15 M169,54 v15" stroke="${C.mariD}" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="150" cy="155" rx="43" ry="29" fill="${C.paper}"/>
  <ellipse cx="96" cy="147" rx="15" ry="9" fill="${C.coral}" opacity=".5"/><ellipse cx="204" cy="147" rx="15" ry="9" fill="${C.coral}" opacity=".5"/>
  <g data-k="eyes">${EYES[o.eyes || 'dot']}</g>
  <path d="M143,141 h14 l-7,8 z" fill="${C.coral}"/>
  <g data-k="mouth">${MOUTH[o.mouth || 'w']}</g>
  <path d="M108,157 l-46,-7 M108,164 l-46,5 M192,157 l46,-7 M192,164 l46,5" stroke="${C.ink}" stroke-width="2.4" opacity=".38" stroke-linecap="round"/>
  </g></g>`;
}
function catBack() {
  return `<g data-k="tail"><path d="M200,340 C262,342 290,286 268,240" stroke="${C.mari}" stroke-width="24" fill="none" stroke-linecap="round"/>
  <path d="M272,258 C276,248 275,244 268,240" stroke="${C.paper}" stroke-width="24" fill="none" stroke-linecap="round"/></g>
  <path d="M76,356 C62,264 98,192 150,192 C202,192 238,264 224,356 Z" fill="${C.mari}"/>
  <path d="M106,252 q44,-18 88,0 M98,294 q52,-20 104,0" stroke="${C.mariD}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g data-k="bhead"><path d="M86,118 L96,50 Q100,38 110,46 L142,82 Z" fill="${C.mari}"/><path d="M214,118 L204,50 Q200,38 190,46 L158,82 Z" fill="${C.mari}"/>
  <path d="M99,96 L104,62 L124,84 Z M201,96 L196,62 L176,84 Z" fill="${C.mariD}" opacity=".45"/>
  <ellipse cx="150" cy="132" rx="76" ry="66" fill="${C.mari}"/>
  <path d="M150,74 v18 M133,78 v14 M167,78 v14" stroke="${C.mariD}" stroke-width="7" stroke-linecap="round"/></g>`;
}
function blink(r, T, times, cy = 120) { let k = 1; for (const b of times) { const d = Math.abs(T - b); if (d < .1) k = Math.min(k, .12 + d * 8.8) }
  set(r.eyes, 'transform', `translate(0 ${cy}) scale(1 ${k.toFixed(3)}) translate(0 ${-cy})`) }
function earsAnim(r, T, a = 0, b = 0) { set(r.earL, 'transform', rot(a, 100, 92)); set(r.earR, 'transform', rot(b, 200, 92)) }
function humanFront() {
  return `<path d="M58,300 C58,226 96,196 150,196 C204,196 242,226 242,300 Z" fill="${C.teal}"/>
  <path d="M122,198 Q150,226 178,198" fill="${C.paper}"/>
  <g data-k="hhead"><circle cx="150" cy="122" r="66" fill="${C.mariT}"/>
  <path d="M84,118 C82,62 128,44 162,52 C196,58 220,84 216,118 C200,96 170,84 138,92 C116,98 98,108 84,118 Z" fill="${C.ink}"/>
  <g data-k="eyes"><circle cx="128" cy="126" r="7.5" fill="${C.ink}"/><circle cx="174" cy="126" r="7.5" fill="${C.ink}"/></g>
  <ellipse cx="114" cy="146" rx="12" ry="7" fill="${C.coral}" opacity=".45"/><ellipse cx="188" cy="146" rx="12" ry="7" fill="${C.coral}" opacity=".45"/>
  <path d="M142,156 q9,5 18,0" stroke="${C.ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
}
const ghostSVG = `<path d="M80,170 C80,80 110,40 150,40 C190,40 220,80 220,170 L220,236 q-12,16 -24,0 q-12,16 -24,0 q-11,16 -22,0 q-12,16 -24,0 q-12,16 -24,0 q-11,16 -22,0 Z" fill="${C.tealT}"/>
  <circle cx="128" cy="128" r="9" fill="${C.ink}"/><circle cx="172" cy="128" r="9" fill="${C.ink}"/>
  <ellipse cx="112" cy="150" rx="13" ry="8" fill="${C.coral}" opacity=".5"/><ellipse cx="188" cy="150" rx="13" ry="8" fill="${C.coral}" opacity=".5"/>
  <ellipse cx="150" cy="160" rx="9" ry="11" fill="${C.ink}"/>`;
function eyeAlmond(cx, cy, s, irisColor, slit) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-100,0 Q0,-78 100,0 Q0,78 -100,0 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
  <circle r="50" fill="${irisColor}"/><g stroke="${C.mariD}" stroke-width="3" opacity=".55">${[...Array(16)].map((_, i) => { const a = i / 16 * 6.283; return `<path d="M${(22 * Math.cos(a)).toFixed(1)},${(22 * Math.sin(a)).toFixed(1)} L${(46 * Math.cos(a)).toFixed(1)},${(46 * Math.sin(a)).toFixed(1)}"/>` }).join('')}</g>
  ${slit ? `<ellipse data-k="pupil" rx="10" ry="44" fill="${C.ink}"/>` : `<circle data-k="pupil" r="20" fill="${C.ink}"/>`}<circle cx="16" cy="-20" r="9" fill="${C.paper}"/></g>`;
}
function bulb(x, y, s, on) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-8" r="22" fill="${on ? C.mari : C.inkT}" data-k="${on || ''}"/><rect x="-11" y="12" width="22" height="16" rx="4" fill="${C.ink}" opacity=".7"/></g>`;
}
const pawSVG = (x, y, s, c = C.mari) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="22" rx="44" ry="36" fill="${c}"/>
  <ellipse cx="-44" cy="-22" rx="17" ry="21" fill="${c}"/><ellipse cx="-15" cy="-44" rx="17" ry="21" fill="${c}"/><ellipse cx="15" cy="-44" rx="17" ry="21" fill="${c}"/><ellipse cx="44" cy="-22" rx="17" ry="21" fill="${c}"/>
  <ellipse cx="0" cy="26" rx="22" ry="17" fill="${C.coral}" opacity=".7"/><ellipse cx="-44" cy="-20" rx="7" ry="9" fill="${C.coral}" opacity=".7"/><ellipse cx="-15" cy="-42" rx="7" ry="9" fill="${C.coral}" opacity=".7"/><ellipse cx="15" cy="-42" rx="7" ry="9" fill="${C.coral}" opacity=".7"/><ellipse cx="44" cy="-20" rx="7" ry="9" fill="${C.coral}" opacity=".7"/></g>`;
const bricks = (x0, y0, w, h, c = C.mariT) => { let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${C.paper}"/>`; const bh = 30, bw = 64;
  for (let r = 0; r * bh < h; r++) for (let k = -1; k * bw < w; k++) { const bx = x0 + k * bw + (r % 2 ? bw / 2 : 0), by = y0 + r * bh; const xa = Math.max(bx + 3, x0), xb = Math.min(bx + bw - 3, x0 + w);
    if (xb > xa) s += `<rect x="${xa}" y="${by + 3}" width="${xb - xa}" height="${Math.min(bh - 6, y0 + h - by - 3)}" rx="4" fill="${c}"/>` } return s };
