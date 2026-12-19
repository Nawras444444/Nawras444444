/* Scene builders (VO-synced), persistent UI, render(T). */
const stageEl = document.getElementById('stage');
const G4 = [[50, 470], [565, 470], [50, 925], [565, 925]].map(([x, y]) => ({ x, y, w: 465, h: 365 }));
const G2 = [[50, 470], [50, 945]].map(([x, y]) => ({ x, y, w: 980, h: 380 }));
const area = P => ({ x: P.x + 14, y: P.y + 52, w: P.w - 28, h: P.h - 66 });
const mc = document.createElement('canvas').getContext('2d');
const tw = (t, font) => { mc.font = font; return mc.measureText(t).width };
const pill = (x, y, text, bg, fg, size = 20, anchor = 'start') => { const w = tw(text, `500 ${size}px ${FONT.mono}`) + text.length * 2 + 28, h = size + 18, x0 = anchor === 'middle' ? x - w / 2 : x;
  return `<rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"/><text x="${x0 + w / 2}" y="${y + h / 2 + size * .36}" text-anchor="middle" font-family="DM Mono" font-weight="500" font-size="${size}" letter-spacing="2" fill="${fg}">${text}</text>` };
const roomBack = (w, h, outlet) => `<rect width="${w}" height="${h}" fill="${C.cream}"/><rect y="${h - 84}" width="${w}" height="84" fill="${C.mariT}"/><rect y="${h - 92}" width="${w}" height="12" fill="${C.paper}"/>
  ${outlet ? `<g transform="translate(${w - 130} ${h - 160})"><rect width="34" height="48" rx="8" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".2" stroke-width="3"/><circle cx="17" cy="16" r="3.5" fill="${C.ink}" opacity=".45"/><circle cx="17" cy="32" r="3.5" fill="${C.ink}" opacity=".45"/></g>` : ''}`;
const cavity = (w, h) => bricks(0, 0, w, h) + `<rect x="${w * .17}" y="26" width="${w * .66}" height="${h - 52}" rx="22" fill="${C.ink}"/><rect x="${w * .17}" y="26" width="${w * .66}" height="${h - 52}" rx="22" fill="none" stroke="${C.teal}" stroke-width="4" stroke-dasharray="10 8"/>`;

function scene(id, build) { const s = SC[id]; s.el = document.createElement('div'); s.el.className = 'scene'; s.imgs = []; stageEl.appendChild(s.el); build(s);
  s.R = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - s.fx, y - s.fy))) + 40; }
function bgp(s, o, t) { const sp = mkSprite(s, { ...o, html: `<div style="width:100%;height:100%;border-radius:${o.r}px;background:${o.c}"></div>`, z: 0, name: 'bg' }); add(s, sp, 'bg', t, .62, { silent: true }) }
function card(s, P, label, t, o = {}) {
  const A = area(P), back = o.back ? `<div class="bk" style="width:${A.w}px;height:${A.h}px"><svg viewBox="0 0 ${A.w} ${A.h}" width="${A.w}" height="${A.h}">${o.back}</svg></div>` : '';
  const sp = mkSprite(s, { ...P, z: 2, name: 'card', html: `<div class="card${o.dark ? ' dark' : ''}"><div class="hd"><i style="background:${C.coral}"></i><i style="background:${C.mari}"></i><i style="background:${C.teal}"></i><span>${label}</span></div>${back}</div>` });
  add(s, sp, 'card', t, .62, { gain: .5 }); return A;
}
function hlBlock(s, x, y, ti, word, color, t, z = 5) {
  const wd = ti.words.find(w => w.t === word); if (!wd) throw new Error('hl ' + word); if (color === C.teal) color = C.tealM;
  const w = wd.w + 24, h = wd.h * .86, sp = img(s, { x: Math.round(x + wd.x - 12), y: Math.round(y + wd.y + wd.h * .14), w: Math.round(w), h: Math.round(h), z, name: 'hl' }, hlSVG(w, h, color, hash(t)));
  add(s, sp, 'hl', t, .5, { dir: 'W', gain: .3 });
}
function caption(s, P, text, hl, color, t) {
  const ti = textImg([text], { size: P.w > 600 ? 46 : 38, family: FONT.sans, weight: 800, align: 'center', pad: 12 });
  const x = Math.round(P.x + (P.w - ti.w) / 2), y = P.y + P.h + 4;
  hlBlock(s, x, y, ti, hl, color, t);
  add(s, mkSprite(s, { x, y, w: ti.w, h: ti.h, src: ti.src, z: 6, name: 'cap' }), 'text', t + .14, .6, { dir: 'W', gain: .45 });
}
function title(s, o, t) {
  const ci = chipImg(o.chip, o.chipColor || C.teal);
  add(s, mkSprite(s, { x: 50, y: 246, w: ci.w, h: ci.h, src: ci.src, z: 6, name: 'chip' }), 'sym', t, .5, { gain: .35, techs: ['pop', 'flipX', 'wipe', 'iris', 'unfold', 'stretchF', 'shutter'] });
  let size = o.size || 88, ti; do { ti = textImg([o.text], { size, pad: 12 }); size -= 4 } while (ti.w > 1000);
  const x = 38, y = 300;
  if (!o.late) hlBlock(s, x, y, ti, o.hl, o.hlColor, t + .12);
  add(s, mkSprite(s, { x, y, w: ti.w, h: ti.h, src: ti.src, z: 6, name: 'title' }), 'text', t + .24, .62, { dir: 'W', techs: o.techs, gain: .6 });
  if (o.late) hlBlock(s, x, y, ti, o.hl, o.hlColor, o.late);
}
function bubbleText(s, x, y, text, t, color = C.ink) {
  const ti = textImg([text], { size: 30, family: FONT.sans, weight: 800, pad: 16 });
  const sp = img(s, { x, y, w: ti.w + 8, h: ti.h + 18, z: 5, name: 'bubble' }, `<rect x="3" y="3" width="${ti.w + 2}" height="${ti.h - 2}" rx="20" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".16" stroke-width="3"/><path d="M26,${ti.h - 1} l2,16 l16,-16 z" fill="${C.paper}"/>`);
  add(s, sp, 'sym', t, .5, { gain: .35, techs: ['pop', 'unfold', 'rubber', 'grow', 'iris'] });
  add(s, mkSprite(s, { x: x + 4, y: y + 1, w: ti.w, h: ti.h, src: ti.src, z: 6, name: 'btxt' }), 'text', t + .16, .55, { dir: 'W', techs: ['type', 'blurT', 'flipT', 'glitch'], gain: .4 });
}
const wave = (T, a, f, ph) => Math.sin(T * f + ph) * a;
const showAt = (T, t, d = .35) => E.out(prog(T, t, t + d));

/* ================= INTRO ================= */
scene('intro', s => {
  s.fx = 540; s.fy = 900;
  bgp(s, { x: -300, y: 1040, w: 1680, h: 1680, r: 840, c: C.tealT }, -.3);
  bgp(s, { x: 700, y: -210, w: 600, h: 600, r: 300, c: C.mariT }, -.24);
  bgp(s, { x: -150, y: 690, w: 470, h: 120, r: 60, c: C.coralT }, -.18);
  const cat = live(s, { x: 160, y: 960, w: 760, h: 760, z: 3, name: 'cat' }, svg('0 0 300 300', catFront({ eyes: 'wide' })), (r, T) => {
    eyesT(r, T, [1.75], wave(T, 6, 1.3, 0), -5 + wave(T, 3, .9, 1)); earsAnim(r, T, wave(T, 6, 2.1, 0), wave(T, 6, 1.7, 1));
    set(r.head, 'transform', rot(wave(T, 3, 1.1, .4), 150, 160)) });
  add(s, cat, 'char', -.1, .7, { techs: ['slide', 'rubber', 'slam'], dir: 'S' });
  const star = (sz, c) => `<path d="M${sz / 2},0 C${sz * .56},${sz * .38} ${sz * .62},${sz * .44} ${sz},${sz / 2} C${sz * .62},${sz * .56} ${sz * .56},${sz * .62} ${sz / 2},${sz} C${sz * .44},${sz * .62} ${sz * .38},${sz * .56} 0,${sz / 2} C${sz * .38},${sz * .44} ${sz * .44},${sz * .38} ${sz / 2},0 Z" fill="${c}"/>`;
  [[170, 760, 70, C.mari], [860, 820, 54, C.coral], [760, 640, 40, C.teal], [270, 610, 34, C.teal], [930, 600, 30, C.mari]].forEach(([x, y, z, c], i) =>
    add(s, img(s, { x, y, w: z, h: z, z: 4, name: 'star' }, star(z, c)), 'sym', .3 + i * .1, .5, { gain: .25, silent: i > 1 }));
  const ci = chipImg('CIENCIA FELINA', C.teal); add(s, mkSprite(s, { x: (W - ci.w) / 2, y: 262, w: ci.w, h: ci.h, src: ci.src, z: 6 }), 'sym', .1, .5, { gain: .3, techs: ['flipX', 'pop', 'unfold'] });
  const l1 = textImg(['¿Por qué miran'], { size: 124, align: 'center', pad: 14 }), l2 = textImg(['al vacío?'], { size: 124, align: 'center', pad: 14 });
  const x1 = (W - l1.w) / 2, x2 = (W - l2.w) / 2;
  hlBlock(s, x2, 470, l2, 'vacío', C.mari, .42);
  add(s, mkSprite(s, { x: x1, y: 330, w: l1.w, h: l1.h, src: l1.src, z: 6 }), 'text', .2, .62, { dir: 'W', techs: ['blurT', 'slicesT', 'drop'] });
  add(s, mkSprite(s, { x: x2, y: 470, w: l2.w, h: l2.h, src: l2.src, z: 6 }), 'text', .5, .62, { dir: 'W', techs: ['stampT', 'mosaicT', 'spinT'] });
});
function eyesT(r, T, blinks, gx = 0, gy = 0, cy = 120) { let k = 1; for (const b of blinks) { const d = Math.abs(T - b); if (d < .1) k = Math.min(k, .12 + d * 8.8) }
  set(r.eyes, 'transform', `translate(${gx.toFixed(2)} ${(gy + cy).toFixed(2)}) scale(1 ${k.toFixed(3)}) translate(0 ${-cy})`) }

/* ================= HOOK ================= */
scene('hook', s => {
  const [P1, P2] = G2, t = s.T; s.fx = P1.x + P1.w / 2; s.fy = P1.y + P1.h / 2;
  bgp(s, { x: -120, y: 400, w: 760, h: 560, r: 90, c: C.mariT }, t + .02); bgp(s, { x: 720, y: 1160, w: 560, h: 560, r: 280, c: C.tealT }, t + .12);
  title(s, { chip: 'EL MISTERIO', text: 'La mirada fija', hl: 'fija', hlColor: C.coral }, s.F - .1);
  const c0 = cl('hook', 0), tLock = cw('hook', 'locked'), tWall = cw('hook', 'wall'), tYou = cw('hook', 'you'), tNo = cw('hook', 'nothing'), tQ = cl('hook', 3);
  let A = card(s, P1, 'CAM 01 · 03:12 AM', c0 + .1, { back: roomBack(952, 314, 1) });
  const cat = live(s, { x: A.x + 120, y: A.y + 104, w: 175, h: 210, z: 3, name: 'cat' }, svg('0 0 300 360', catBack()), (r, T) => {
    set(r.tail, 'transform', rot(T < tLock ? wave(T, 9, 2.4, 0) : wave(T, 2, 1, 0), 200, 340)); set(r.bhead, 'transform', rot(wave(T, 1.5, .8, 0), 150, 190)) });
  add(s, cat, 'char', c0 + .3, .62);
  add(s, live(s, { x: A.x + 230, y: A.y + 118, w: 300, h: 60, z: 4, name: 'sight' }, svg('0 0 300 60', `<path d="M4,52 L296,8" stroke="${C.teal}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round"/>`)), 'sym', tLock - .05, .55, { techs: ['draw'], dir: 'W', gain: .3 });
  const ret = live(s, { x: A.x + 500, y: A.y + 70, w: 120, h: 120, z: 4, name: 'reticle' }, svg('0 0 120 120', `<g data-k="j"><circle cx="60" cy="60" r="40" fill="none" stroke="${C.coral}" stroke-width="6"/>
    <path d="M60,6 v18 M60,96 v18 M6,60 h18 M96,60 h18" stroke="${C.coral}" stroke-width="6" stroke-linecap="round"/><text x="60" y="76" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="46" fill="${C.coral}">?</text></g>`),
    (r, T) => { const k = Math.floor(T * 14); set(r.j, 'transform', `translate(${(hash(k) - .5) * 5} ${(hash(k + 9) - .5) * 5})`) });
  add(s, ret, 'sym', tWall - .05, .5, { techs: ['pop', 'stamp', 'grow', 'rubber'], gain: .5 });
  add(s, live(s, { x: A.x + 880, y: A.y + 16, w: 40, h: 40, z: 4 }, svg('0 0 40 40', `<circle data-k="d" cx="20" cy="20" r="11" fill="${C.coral}"/>`), (r, T) => set(r.d, 'opacity', Math.floor(T * 2) % 2 ? .25 : 1)), 'sym', c0 + .5, .4, { silent: true, techs: ['pop', 'flicker'] });
  caption(s, P1, 'Ojos fijos en la pared', 'fijos', C.mari, tWall + .2);
  bubbleText(s, A.x + 600, A.y + 26, '¿Qué está mirando?', tQ);
  A = card(s, P2, 'TÚ · VISTA HUMANA', tYou - .35, { back: roomBack(952, 314, 0) });
  const hu = live(s, { x: A.x + 110, y: A.y + 34, w: 280, h: 280, z: 3, name: 'human' }, svg('0 0 300 300', humanFront()), (r, T) => {
    eyesT(r, T, [tNo + .7], 7, 0, 126); set(r.hhead, 'transform', rot(T > tNo ? 7 * E.out(prog(T, tNo, tNo + .5)) : 0, 150, 190)) });
  add(s, hu, 'char', tYou - .1, .62);
  const qm = live(s, { x: A.x + 360, y: A.y + 10, w: 190, h: 190, z: 4, name: 'qmarks' }, svg('0 0 190 190', [[40, 120, 64, C.ink], [110, 70, 84, C.coral], [160, 140, 50, C.teal]].map(([x, y, z, c], i) =>
    `<text data-k="q${i}" x="${x}" y="${y}" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="${z}" fill="${c}">?</text>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => set(r['q' + i], 'transform', `translate(0 ${wave(T, 6, 2.2, i * 2).toFixed(1)})`)));
  add(s, qm, 'sym', tNo - .1, .5, { techs: ['pop', 'rubber', 'grow', 'stamp'], gain: .4 });
  const noBox = live(s, { x: A.x + 600, y: A.y + 40, w: 280, h: 170, z: 4, name: 'nobox' }, svg('0 0 280 170', `<rect x="4" y="4" width="272" height="162" rx="18" fill="none" stroke="${C.ink}" stroke-opacity=".35" stroke-width="4" stroke-dasharray="14 10"/>
    <circle cx="140" cy="68" r="22" fill="none" stroke="${C.ink}" stroke-opacity=".45" stroke-width="5"/><path d="M124,84 L156,52" stroke="${C.ink}" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
    <text x="140" y="132" text-anchor="middle" font-family="DM Mono" font-weight="500" font-size="19" letter-spacing="2" fill="${C.ink}" opacity=".6">0 RESULTADOS</text>`));
  add(s, noBox, 'sym', tNo + .1, .5, { techs: ['draw', 'flicker', 'shutter', 'wipe'], gain: .3 });
  caption(s, P2, 'Tú no ves nada', 'nada', C.teal, tNo + .35);
});

/* ================= HIDDEN WORLD ================= */
scene('hidden', s => {
  const [P1, P2, P3, P4] = G4, t = s.T; s.fx = P1.x + P1.w / 2; s.fy = P1.y + P1.h / 2;
  bgp(s, { x: 770, y: 300, w: 440, h: 440, r: 220, c: C.coralT }, t + .02); bgp(s, { x: -110, y: 1180, w: 640, h: 300, r: 70, c: C.tealT }, t + .12);
  const tG = cw('hidden', 'ghost'), tH = cw('hidden', 'hearing'), tR = cw('hidden', 'radar'), tI = cw('hidden', 'instincts');
  let A = card(s, P1, 'ARCHIVO 01', s.F - .25);
  const gh = live(s, { x: A.x + 98, y: A.y + 10, w: 240, h: 264, z: 3, name: 'ghost' }, svg('0 0 300 330', `<ellipse cx="150" cy="300" rx="70" ry="12" fill="${C.ink}" opacity=".08"/><g data-k="g">${ghostSVG}</g>`),
    (r, T) => set(r.g, 'transform', `translate(0 ${wave(T, 9, 2.6, 0).toFixed(1)}) ${rot(wave(T, 4, 1.9, 1), 150, 140)}`));
  add(s, gh, 'char', s.F - .1, .6);
  add(s, img(s, { x: A.x + 60, y: A.y + 40, w: 320, h: 220, z: 4, name: 'strike' }, `<path d="M18,190 C90,140 190,80 300,22" stroke="${C.coral}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M30,40 C110,90 200,150 296,200" stroke="${C.coral}" stroke-width="18" fill="none" stroke-linecap="round"/>`), 'sym', tG + .22, .45, { techs: ['draw'], dir: 'W', gain: .7 });
  caption(s, P1, '¿Fantasma? No', 'No', C.coral, tG + .45);
  title(s, { chip: 'PISTAS', text: 'Un mundo oculto', hl: 'oculto', hlColor: C.teal }, cl('hidden', 1) - .1);
  A = card(s, P2, 'AUDIO', tH - .35);
  add(s, live(s, { x: A.x + 40, y: A.y + 40, w: 200, h: 220, z: 3, name: 'ear' }, svg('0 0 200 220', `<path d="M20,210 L70,20 Q78,2 94,14 L190,150 Z" fill="${C.mari}"/><path d="M60,172 L84,62 L148,148 Z" fill="${C.coral}" opacity=".55"/>`)), 'char', tH - .1, .6);
  add(s, live(s, { x: A.x + 230, y: A.y + 50, w: 180, h: 200, z: 4, name: 'arcs' }, svg('0 0 180 200', [0, 1, 2].map(i => `<path data-k="a${i}" d="M${20 + i * 45},40 Q${60 + i * 50},100 ${20 + i * 45},160" stroke="${C.teal}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => set(r['a' + i], 'opacity', (.25 + .75 * Math.max(0, Math.sin(T * 6 - i * 1.1))).toFixed(2)))), 'sym', tH + .15, .5, { gain: .3 });
  caption(s, P2, 'Súper oído', 'oído', C.mari, tH + .3);
  A = card(s, P3, 'VISIÓN', tR - .35);
  add(s, live(s, { x: A.x + 68, y: A.y + 50, w: 300, h: 200, z: 3, name: 'eye' }, svg('0 0 300 200', eyeAlmond(150, 100, 1.2, C.mari, 1)), (r, T) => set(r.pupil, 'rx', (10 + 8 * Math.max(0, Math.sin(T * 1.8))).toFixed(1))), 'char', tR - .1, .6);
  add(s, live(s, { x: A.x + 18, y: A.y + 0, w: 400, h: 300, z: 4, name: 'radar' }, svg('0 0 400 300', `<circle cx="200" cy="150" r="140" fill="none" stroke="${C.teal}" stroke-width="3" opacity=".35"/><circle cx="200" cy="150" r="104" fill="none" stroke="${C.teal}" stroke-width="3" opacity=".25" stroke-dasharray="8 8"/>
    <path data-k="sw" d="M200,150 L200,10 A140,140 0 0 1 299,51 Z" fill="${C.teal}" opacity=".18"/>`), (r, T) => set(r.sw, 'transform', rot((T * 140) % 360, 200, 150))), 'sym', tR + .15, .5, { gain: .3 });
  caption(s, P3, 'Radar visual', 'Radar', C.teal, tR + .3);
  A = card(s, P4, 'INSTINTO', tI - .35);
  add(s, live(s, { x: A.x + 118, y: A.y + 50, w: 200, h: 200, z: 3, name: 'paw' }, svg('0 0 200 200', `<g data-k="p">${pawSVG(100, 110, 1.05)}</g>`), (r, T) => set(r.p, 'transform', `translate(0 ${wave(T, 5, 3, 0).toFixed(1)})`)), 'char', tI - .1, .6);
  add(s, live(s, { x: A.x + 88, y: A.y + 20, w: 260, h: 260, z: 4, name: 'cross' }, svg('0 0 260 260', `<g data-k="c"><circle cx="130" cy="130" r="112" fill="none" stroke="${C.coral}" stroke-width="6" stroke-dasharray="40 18"/><path d="M130,0 v40 M130,220 v40 M0,130 h40 M220,130 h40" stroke="${C.coral}" stroke-width="6" stroke-linecap="round"/></g>`),
    (r, T) => set(r.c, 'transform', rot(T * 40 % 360, 130, 130))), 'sym', tI + .15, .5, { gain: .3 });
  caption(s, P4, 'Instinto cazador', 'cazador', C.coral, tI + .3);
});

/* ================= SUPER HEARING ================= */
scene('hearing', s => {
  const [P1, P2] = G2, t = s.T; s.fx = 260; s.fy = 330;
  bgp(s, { x: 600, y: 380, w: 620, h: 700, r: 90, c: C.tealT }, t + .02); bgp(s, { x: -160, y: 1120, w: 520, h: 520, r: 260, c: C.mariT }, t + .12);
  title(s, { chip: 'RAZÓN 01', text: 'Súper oído', hl: 'oído', hlColor: C.mari }, s.F - .1);
  const tS = cw('hearing', 'sounds'), tHi = cw('hearing', 'higher'), t3 = cw('hearing', 'three'), c2 = cl('hearing', 2), tSat = cw('hearing', 'satellite');
  const X0 = 262, KX = 8.4; // px per kHz
  let A = card(s, P1, 'FRECUENCIA · kHz', cl('hearing', 1) - .2, { back: [0, 20, 40, 60, 80].map(k => `<path d="M${X0 + k * KX},26 V256" stroke="${C.ink}" stroke-opacity=".08" stroke-width="3"/><text x="${X0 + k * KX}" y="290" text-anchor="middle" font-family="DM Mono" font-size="20" fill="${C.ink}" opacity=".5">${k}</text>`).join('') });
  add(s, live(s, { x: A.x + 20, y: A.y + 30, w: 170, h: 230, z: 3, name: 'heads' }, svg('0 0 170 230', `<g transform="translate(6 2) scale(.3)">${humanFront()}</g><text x="112" y="62" font-family="DM Sans" font-weight="800" font-size="24" fill="${C.ink}">Humano</text>
    <g transform="translate(6 120) scale(.3)">${catFront()}</g><text x="112" y="180" font-family="DM Sans" font-weight="800" font-size="24" fill="${C.ink}">Gato</text>`)), 'char', cl('hearing', 1) - .05, .6);
  const bars = live(s, { x: A.x, y: A.y, w: 952, h: 314, z: 4, name: 'bars' }, svg('0 0 952 314', `
    <rect data-k="hb" x="${X0}" y="44" width="0" height="40" rx="20" fill="${C.ink}"/><text data-k="ht" x="${X0}" y="74" font-family="DM Mono" font-weight="500" font-size="24" fill="${C.ink}">20 kHz</text>
    <rect data-k="cb" x="${X0}" y="162" width="0" height="40" rx="20" fill="${C.mari}"/><path data-k="sw" d="" stroke="${C.paper}" stroke-width="4" fill="none" stroke-linecap="round"/><text data-k="ct" x="${X0}" y="192" font-family="DM Mono" font-weight="500" font-size="24" fill="${C.ink}">64 kHz</text>`),
    (r, T) => { const hw = 20 * KX * E.out(prog(T, tS, tS + .6)), cbw = 64 * KX * E.out(prog(T, tHi - .2, tHi + .6));
      set(r.hb, 'width', hw); set(r.ht, 'x', X0 + hw + 14); set(r.ht, 'opacity', prog(T, tS + .3, tS + .6));
      set(r.cb, 'width', cbw); set(r.ct, 'x', X0 + cbw + 14); set(r.ct, 'opacity', prog(T, tHi + .3, tHi + .6));
      let d = ''; for (let x = 0; x < cbw - 30; x += 6) d += (x ? 'L' : 'M') + (X0 + 18 + x) + ',' + (182 + Math.sin(x * .09 - T * 9) * 9 * Math.min(1, x / 40)).toFixed(1); set(r.sw, 'd', d) });
  add(s, bars, 'sym', tS - .1, .5, { techs: ['wipe', 'draw'], dir: 'W', gain: .3 });
  const b3 = chipImg('×3  MÁS AGUDO', C.coral); add(s, mkSprite(s, { x: A.x + 610, y: A.y + 96, w: b3.w, h: b3.h, src: b3.src, z: 5, name: 'x3' }), 'sym', t3 - .05, .5, { techs: ['stamp', 'pop', 'rubber'], gain: .6 });
  caption(s, P1, 'Más de 3× más agudo', '3×', C.mari, t3 + .3);
  A = card(s, P2, 'OREJAS · 32 MÚSCULOS', c2 - .35, { back: [0, 1, 2, 3].map(i => `<circle cx="250" cy="200" r="${90 + i * 60}" fill="none" stroke="${C.teal}" stroke-opacity="${.16 - i * .03}" stroke-width="4"/>`).join('') });
  const swing = T => T < c2 ? 0 : Math.sin((T - c2) * 2.4) * 24;
  const cat = live(s, { x: A.x + 110, y: A.y + 14, w: 300, h: 300, z: 3, name: 'cat' }, svg('0 0 300 300', catFront({ eyes: 'dot' })), (r, T) => {
    earsAnim(r, T, swing(T), -swing(T + .35)); eyesT(r, T, [c2 + 1.6], swing(T) * .15, 0) });
  add(s, cat, 'char', c2 - .1, .62);
  add(s, live(s, { x: A.x + 420, y: A.y + 40, w: 230, h: 240, z: 4, name: 'signal' }, svg('0 0 230 240', [0, 1, 2, 3].map(i => `<path data-k="a${i}" d="M${190 - i * 50},40 Q${150 - i * 50},120 ${190 - i * 50},200" stroke="${C.teal}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')),
    (r, T) => [0, 1, 2, 3].forEach(i => set(r['a' + i], 'opacity', (.2 + .8 * Math.max(0, Math.sin(T * 5 + i * 1.2))).toFixed(2)))), 'sym', c2 + .2, .5, { gain: .25 });
  add(s, live(s, { x: A.x + 650, y: A.y + 20, w: 280, h: 290, z: 3, name: 'dish' }, svg('0 0 280 290', `<path d="M140,150 V196 M140,190 L100,284 M140,190 L180,284" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
    <g data-k="d"><path d="M40,60 C40,170 200,200 236,120 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M138,150 L80,70" stroke="${C.ink}" stroke-width="6"/><circle cx="76" cy="64" r="12" fill="${C.coral}"/><circle cx="140" cy="152" r="10" fill="${C.ink}"/></g>`),
    (r, T) => set(r.d, 'transform', rot(swing(T) * .9, 140, 150))), 'char', tSat - .15, .6);
  add(s, live(s, { x: A.x + 30, y: A.y + 20, w: 200, h: 70, z: 5, name: 'deg' }, svg('0 0 200 70', pill(0, 10, '≈180°', C.ink, C.paper, 24))), 'sym', c2 + .5, .45, { gain: .25, techs: ['pop', 'flipX', 'iris'] });
  caption(s, P2, 'Orejas como antenas', 'antenas', C.teal, tSat + .25);
});

/* ================= BEHIND THE WALL (example: zoom into a panel) ================= */
scene('wall', s => {
  const P = G4, t = s.T; s.fx = 540; s.fy = 340;
  bgp(s, { x: -140, y: 380, w: 620, h: 520, r: 80, c: C.mariT }, t + .02); bgp(s, { x: 700, y: 1100, w: 560, h: 560, r: 280, c: C.coralT }, t + .12);
  title(s, { chip: 'EJEMPLO', text: 'Detrás de la pared', hl: 'pared', hlColor: C.mari }, s.F - .1);
  const tM = cw('wall', 'mouse'), tI = cw('wall', 'insects'), tW = cw('wall', 'wires'), c4 = cl('wall', 4);
  [0, 1, 2, 3].forEach(i => add(s, img(s, { x: 0, y: 456 + i * 236, w: 1080, h: 236, z: 0, name: 'bricks' }, bricks(0, 0, 1080, 236, '#EEDFC6').replace(`fill="${C.paper}"`, `fill="${C.cream}"`)), 'bg', s.F + .05 + i * .16, .6, { silent: i > 0, gain: .3 }));
  s.cam = { t0: tM + .55, t1: tI - .15, cx: P[0].x + P[0].w / 2, cy: P[0].y + P[0].h / 2, k: 1.16 };
  const scan = (A, tt) => add(s, live(s, { x: A.x + 74, y: A.y + 26, w: 289, h: 247, z: 4, name: 'scan' }, svg('0 0 289 247', `<rect data-k="b" x="0" y="0" width="289" height="26" fill="${C.teal}" opacity=".35"/>`),
    (r, T) => set(r.b, 'y', (((T - tt) * 160) % 260 + 260) % 260 - 20)), 'sym', tt + .2, .4, { techs: ['flicker', 'shutter', 'wipe'], gain: .25 });
  let A = card(s, P[0], 'RAYOS X · 01', tM - .35, { back: cavity(437, 299) });
  add(s, live(s, { x: A.x + 110, y: A.y + 120, w: 220, h: 140, z: 3, name: 'mouse' }, svg('0 0 220 140', `<g data-k="m"><path d="M150,96 C190,96 214,70 206,40" stroke="${C.coral}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="92" rx="62" ry="38" fill="${C.paper}"/><circle cx="46" cy="72" r="30" fill="${C.paper}"/><circle cx="40" cy="44" r="16" fill="${C.paper}"/><circle cx="40" cy="44" r="8" fill="${C.coral}" opacity=".7"/>
    <circle cx="28" cy="72" r="4.5" fill="${C.ink}"/><circle cx="16" cy="80" r="5" fill="${C.coral}"/><ellipse cx="44" cy="86" rx="8" ry="5" fill="${C.coral}" opacity=".5"/></g>
    <g data-k="sc" stroke="${C.mari}" stroke-width="5" stroke-linecap="round"><path d="M4,118 l16,-14 M14,128 l16,-14 M24,136 l16,-14"/></g>`),
    (r, T) => { set(r.m, 'transform', `translate(${wave(T, 3, 18, 0).toFixed(1)} 0)`); set(r.sc, 'opacity', Math.floor(T * 8) % 2 ? .2 : 1) }), 'char', tM - .1, .55);
  scan(A, tM); caption(s, P[0], 'Un ratón', 'ratón', C.coral, tM + .3);
  A = card(s, P[1], 'RAYOS X · 02', tI - .35, { back: cavity(437, 299) });
  add(s, live(s, { x: A.x + 74, y: A.y + 26, w: 289, h: 247, z: 3, name: 'ants' }, svg('0 0 289 247', `<path d="M0,190 C80,170 200,210 289,180" stroke="${C.paper}" stroke-opacity=".15" stroke-width="6" fill="none"/>` + [0, 1, 2].map(i =>
    `<g data-k="a${i}"><ellipse cx="0" cy="0" rx="9" ry="7" fill="${C.mari}"/><ellipse cx="14" cy="0" rx="8" ry="6" fill="${C.mari}"/><circle cx="27" cy="-1" r="7" fill="${C.mari}"/><path d="M0,0 l-6,12 M8,0 l0,13 M16,0 l6,12 M0,0 l-6,-12 M8,0 l0,-13 M16,0 l6,-12 M30,-6 l8,-10" stroke="${C.mari}" stroke-width="3" stroke-linecap="round"/></g>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => { const x = ((T - tI) * 70 + i * 100) % 330 - 30, y = 120 + i * 30 + Math.sin(x * .03) * 10; set(r['a' + i], 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`) })), 'char', tI - .1, .55);
  scan(A, tI); caption(s, P[1], 'Insectos', 'Insectos', C.teal, tI + .3);
  A = card(s, P[2], 'RAYOS X · 03', tW - .35, { back: cavity(437, 299) });
  add(s, live(s, { x: A.x + 74, y: A.y + 26, w: 289, h: 247, z: 3, name: 'wires' }, svg('0 0 289 247', `<path d="M95,0 C95,90 150,120 150,247" stroke="${C.teal}" stroke-width="14" fill="none"/><path d="M190,0 C190,100 130,140 130,247" stroke="${C.coral}" stroke-width="14" fill="none"/>
    <g data-k="z" stroke="${C.mari}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M30,90 l14,-14 l14,14 l14,-14 l14,14"/><path d="M200,160 l14,-14 l14,14 l14,-14 l14,14"/><path d="M40,190 l12,-12 l12,12 l12,-12"/></g>`),
    (r, T) => set(r.z, 'opacity', (.35 + .65 * Math.abs(Math.sin(T * 9))).toFixed(2))), 'char', tW - .1, .55);
  scan(A, tW); caption(s, P[2], 'Cables zumbando', 'zumbando', C.mari, tW + .3);
  A = card(s, P[3], 'AUDIO', c4 - .35);
  add(s, live(s, { x: A.x + 150, y: A.y + 20, w: 270, h: 270, z: 3, name: 'cat' }, svg('0 0 300 300', catFront({ eyes: 'wide' })), (r, T) => { earsAnim(r, T, -22 + wave(T, 4, 5, 0), -14 + wave(T, 4, 4, 1)); eyesT(r, T, [], -9, 0) }), 'char', c4 - .1, .6);
  add(s, live(s, { x: A.x + 10, y: A.y + 50, w: 150, h: 200, z: 4, name: 'arcs' }, svg('0 0 150 200', [0, 1, 2].map(i => `<path data-k="a${i}" d="M${20 + i * 40},30 Q${60 + i * 42},100 ${20 + i * 40},170" stroke="${C.coral}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => set(r['a' + i], 'opacity', (.2 + .8 * Math.max(0, Math.sin(T * 6 - i))).toFixed(2)))), 'sym', c4 + .15, .45, { gain: .3 });
  caption(s, P[3], 'Lo oye todo', 'todo', C.coral, c4 + .3);
});

/* ================= MOTION RADAR ================= */
scene('motion', s => {
  const P = G4, t = s.T; s.fx = 540; s.fy = 340;
  bgp(s, { x: -160, y: 360, w: 560, h: 560, r: 280, c: C.tealT }, t + .02); bgp(s, { x: 640, y: 1150, w: 600, h: 330, r: 70, c: C.mariT }, t + .12);
  title(s, { chip: 'RAZÓN 02', text: 'Radar de movimiento', hl: 'Radar', hlColor: C.teal }, s.F - .1);
  const c1 = cl('motion', 1), tD = cw('motion', 'dust'), tF = cw('motion', 'flicker'), tB = cw('motion', 'bug');
  let A = card(s, P[0], 'RADAR', c1 - .35);
  add(s, live(s, { x: A.x + 68, y: A.y + 50, w: 300, h: 200, z: 3, name: 'eye' }, svg('0 0 300 200', eyeAlmond(150, 100, 1.2, C.mari, 1)), (r, T) => set(r.pupil, 'rx', (8 + 7 * Math.max(0, Math.sin(T * 2.2))).toFixed(1))), 'char', c1 - .1, .6);
  add(s, live(s, { x: A.x + 18, y: A.y, w: 400, h: 300, z: 4, name: 'radar' }, svg('0 0 400 300', `<circle cx="200" cy="150" r="140" fill="none" stroke="${C.teal}" stroke-width="3" opacity=".35"/>
    <path data-k="sw" d="M200,150 L200,10 A140,140 0 0 1 299,51 Z" fill="${C.teal}" opacity=".2"/><circle data-k="b1" cx="320" cy="90" r="9" fill="${C.coral}"/><circle data-k="b2" cx="90" cy="220" r="9" fill="${C.coral}"/>`),
    (r, T) => { const a = (T * 150) % 360; set(r.sw, 'transform', rot(a, 200, 150)); set(r.b1, 'opacity', a > 60 && a < 200 ? 1 : .15); set(r.b2, 'opacity', a > 230 && a < 330 ? 1 : .15) }), 'sym', c1 + .15, .5, { gain: .3 });
  caption(s, P[0], 'Detecta lo mínimo', 'mínimo', C.mari, c1 + .35);
  A = card(s, P[1], 'OBJETIVO 01', tD - .35, { back: `<path d="M0,0 L150,0 L437,299 L250,299 Z" fill="${C.mariT}" opacity=".75"/>` });
  const dust = [...Array(16)].map((_, i) => [hash(i) * 380 + 30, hash(i + 20) * 230 + 30, 4.5 + hash(i + 40) * 6]);
  const pos = (i, T) => [dust[i][0] + Math.sin(T * .7 + i) * 18, dust[i][1] + Math.cos(T * .5 + i * 2) * 14];
  add(s, live(s, { ...A, z: 3, name: 'dust' }, svg(`0 0 ${A.w} ${A.h}`, dust.map((d, i) => `<circle data-k="d${i}" r="${d[2].toFixed(1)}" fill="${i % 3 ? C.ink : C.mariD}" opacity=".7"/>`).join('')),
    (r, T) => dust.forEach((d, i) => { const [x, y] = pos(i, T); set(r['d' + i], 'cx', x.toFixed(1)); set(r['d' + i], 'cy', y.toFixed(1)) })), 'char', tD - .1, .5, { techs: ['pixel', 'blur', 'iris', 'wipe'] });
  const br = `<path d="M-30,-14 v-16 h16 M14,-30 h16 v16 M30,14 v16 h-16 M-14,30 h-16 v-16" stroke="${C.teal}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  add(s, live(s, { ...A, z: 4, name: 'track' }, svg(`0 0 ${A.w} ${A.h}`, `<g data-k="t1">${br}</g><g data-k="t2">${br}</g>`), (r, T) => { const a = pos(2, T), b = pos(7, T); set(r.t1, 'transform', `translate(${a[0].toFixed(1)} ${a[1].toFixed(1)})`); set(r.t2, 'transform', `translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})`) }), 'sym', tD + .2, .45, { techs: ['pop', 'stamp', 'flicker'], gain: .3 });
  caption(s, P[1], 'Polvo flotando', 'Polvo', C.mari, tD + .32);
  A = card(s, P[2], 'OBJETIVO 02', tF - .35);
  const on = T => { const k = Math.floor((T - tF) * 12); return T < tF + .1 || hash(k) > .35 };
  add(s, live(s, { ...A, z: 3, name: 'lamp' }, svg(`0 0 ${A.w} ${A.h}`, `<path data-k="cone" d="M178,118 L259,118 L370,299 L67,299 Z" fill="${C.mari}"/><path d="M218,0 V70" stroke="${C.ink}" stroke-width="6"/>
    <path d="M168,122 Q218,46 268,122 Z" fill="${C.mari}"/><circle data-k="bulb" cx="218" cy="124" r="16" fill="${C.paper}"/>`), (r, T) => { const o = on(T); set(r.cone, 'opacity', o ? .42 : .06); set(r.bulb, 'fill', o ? C.paper : C.inkT) }), 'char', tF - .1, .55);
  add(s, live(s, { ...A, z: 4, name: 'rays' }, svg(`0 0 ${A.w} ${A.h}`, `<g data-k="g" stroke="${C.mari}" stroke-width="6" stroke-linecap="round"><path d="M150,110 l-30,-8 M150,140 l-30,10 M286,110 l30,-8 M286,140 l30,10"/></g>`), (r, T) => set(r.g, 'opacity', on(T) ? 1 : 0)), 'sym', tF + .15, .4, { techs: ['flicker', 'pop'], gain: .3 });
  caption(s, P[2], 'Destellos de luz', 'luz', C.teal, tF + .3);
  A = card(s, P[3], 'OBJETIVO 03', tB - .35, { back: `<rect width="437" height="70" fill="${C.cream}"/><rect y="66" width="437" height="8" fill="${C.mariT}"/>` });
  const bx = T => 80 + ((T - tB) * 55) % 300;
  add(s, live(s, { ...A, z: 3, name: 'bug' }, svg(`0 0 ${A.w} ${A.h}`, `<g data-k="b"><ellipse cx="0" cy="88" rx="18" ry="12" fill="${C.ink}"/><circle cx="20" cy="86" r="8" fill="${C.ink}"/><path d="M-8,78 l-6,-10 M2,77 l0,-11 M12,78 l6,-10" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-4" cy="96" rx="14" ry="7" fill="${C.paper}" opacity=".85"/></g>`),
    (r, T) => set(r.b, 'transform', `translate(${bx(T).toFixed(1)} ${wave(T, 1.5, 20, 0).toFixed(1)})`)), 'char', tB - .1, .5);
  add(s, live(s, { ...A, z: 4, name: 'ret' }, svg(`0 0 ${A.w} ${A.h}`, `<g data-k="r"><circle r="34" fill="none" stroke="${C.coral}" stroke-width="5"/><path d="M0,-48 v16 M0,32 v16 M-48,0 h16 M32,0 h16" stroke="${C.coral}" stroke-width="5" stroke-linecap="round"/></g><path data-k="ln" d="" stroke="${C.coral}" stroke-width="3" stroke-dasharray="8 8"/>`),
    (r, T) => { const x = bx(T - .15) + 6; set(r.r, 'transform', `translate(${x.toFixed(1)} 90)`); set(r.ln, 'd', `M${x.toFixed(1)},124 L${(x * .5 + 60).toFixed(1)},299`) }), 'sym', tB + .2, .45, { techs: ['pop', 'stamp', 'iris', 'grow'], gain: .3 });
  caption(s, P[3], 'Bicho en el techo', 'Bicho', C.coral, tB + .3);
});

/* ================= NIGHT VISION ================= */
scene('night', s => {
  const [P1, P2] = G2, t = s.T; s.fx = 900; s.fy = 330;
  bgp(s, { x: 640, y: 300, w: 560, h: 560, r: 280, c: C.night }, t + .02); bgp(s, { x: -120, y: 1160, w: 600, h: 320, r: 70, c: C.tealT }, t + .12);
  add(s, img(s, { x: 880, y: 360, w: 120, h: 120, z: 1, name: 'moon' }, `<path d="M84,10 A52,52 0 1 0 110,92 A44,44 0 1 1 84,10 Z" fill="${C.paper}"/>`), 'sym', t + .3, .5, { silent: true });
  title(s, { chip: 'RAZÓN 02 · NOCHE', text: 'Visión nocturna', hl: 'nocturna', hlColor: C.teal }, s.F - .1);
  const c1 = cl('night', 1), t6 = cw('night', 'sixth'), c2 = cl('night', 2), tM = cw('night', 'mirror-like');
  let A = card(s, P1, 'LUZ NECESARIA', c1 - .35, { back: `<path d="M190,92 H900 M190,228 H900" stroke="${C.ink}" stroke-opacity=".07" stroke-width="3" stroke-dasharray="10 10"/>` });
  add(s, live(s, { x: A.x + 10, y: A.y + 10, w: 180, h: 300, z: 3, name: 'eyes' }, svg('0 0 180 300', `${eyeAlmond(90, 80, .62, C.teal, 0)}${eyeAlmond(90, 218, .62, C.mari, 1)}`)), 'char', c1 - .1, .55);
  const bulbs = live(s, { x: A.x + 200, y: A.y, w: 740, h: 314, z: 4, name: 'bulbs' }, svg('0 0 740 314', [...Array(6)].map((_, i) => `<g data-k="h${i}">${bulb(60 + i * 100, 90, 1.25, 0)}</g>`).join('') +
    `<g data-k="c0">${bulb(60, 226, 1.25, 0)}</g><text x="140" y="240" font-family="DM Sans" font-weight="800" font-size="30" fill="${C.ink}" data-k="ct">← suficiente</text>`),
    (r, T) => { for (let i = 0; i < 6; i++) set(r['h' + i].firstElementChild.firstElementChild, 'fill', T > c1 + .25 + i * .18 ? C.mari : C.inkT);
      set(r.c0.firstElementChild.firstElementChild, 'fill', T > t6 - .1 ? C.mari : C.inkT); set(r.ct, 'opacity', prog(T, t6, t6 + .3)) });
  add(s, bulbs, 'sym', c1 + .05, .5, { techs: ['wipe', 'shutter', 'draw'], dir: 'W', gain: .3 });
  const b6 = chipImg('SOLO 1/6', C.coral); add(s, mkSprite(s, { x: A.x + 700, y: A.y + 200, w: b6.w, h: b6.h, src: b6.src, z: 5, name: 'b6' }), 'sym', t6, .5, { techs: ['stamp', 'pop', 'rubber'], gain: .55 });
  caption(s, P1, 'Solo 1/6 de la luz', '1/6', C.mari, t6 + .3);
  A = card(s, P2, 'TAPETUM LUCIDUM', c2 - .35, { dark: 1 });
  add(s, live(s, { x: A.x + 40, y: A.y + 10, w: 460, h: 300, z: 3, name: 'diagram' }, svg('0 0 460 300', `<circle cx="230" cy="150" r="120" fill="${C.night}" stroke="${C.paper}" stroke-width="5"/>
    <ellipse cx="118" cy="150" rx="22" ry="54" fill="${C.tealT}" opacity=".9"/><path d="M300,60 A120,120 0 0 1 300,240" stroke="${C.teal}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path data-k="in" d="M-10,150 L330,150" stroke="${C.mari}" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>
    <path data-k="out" d="M330,150 L120,110 L-10,90" stroke="${C.mari}" stroke-width="8" stroke-linecap="round" fill="none" pathLength="1" stroke-dasharray="1 1" opacity=".75"/>`),
    (r, T) => { const k = (T - c2) % 1.6; set(r.in, 'stroke-dashoffset', 1 - clamp(k / .6)); set(r.out, 'stroke-dashoffset', 1 - clamp((k - .6) / .6)) }), 'sym', c2, .55, { techs: ['iris', 'wipe', 'draw', 'blur'], gain: .3 });
  add(s, live(s, { x: A.x + 560, y: A.y + 20, w: 340, h: 280, z: 3, name: 'darkcat' }, svg('0 0 300 300', `<g opacity=".95">${catFront().replaceAll(C.mari, C.night).replaceAll(C.paper, '#353B6E').replace(/<g data-k="eyes">[\s\S]*?<\/g>/, '<g data-k="eyes"></g>')}</g>
    <g data-k="shine"><circle cx="116" cy="120" r="18" fill="${C.teal}"/><circle cx="184" cy="120" r="18" fill="${C.teal}"/><ellipse cx="116" cy="120" rx="5" ry="15" fill="${C.ink}"/><ellipse cx="184" cy="120" rx="5" ry="15" fill="${C.ink}"/><circle cx="123" cy="112" r="4" fill="${C.paper}"/><circle cx="191" cy="112" r="4" fill="${C.paper}"/></g>`),
    (r, T) => set(r.shine, 'opacity', T < tM ? .12 : Math.floor((T - tM) * 10) < 3 ? (Math.floor((T - tM) * 10) % 2 ? .2 : 1) : 1)), 'char', c2 + .15, .6);
  caption(s, P2, 'Una capa espejo', 'espejo', C.teal, tM + .25);
});

/* ================= HUNTER MODE ================= */
scene('hunter', s => {
  const [P1, P2] = G2, t = s.T; s.fx = 200; s.fy = 330;
  bgp(s, { x: 680, y: 380, w: 520, h: 560, r: 90, c: C.coralT }, t + .02); bgp(s, { x: -170, y: 1110, w: 540, h: 540, r: 270, c: C.tealT }, t + .12);
  title(s, { chip: 'RAZÓN 03', text: 'Modo cazador', hl: 'cazador', hlColor: C.coral }, s.F - .1);
  const c1 = cl('hunter', 1), tFr = cw('hunter', 'freeze'), tFo = cw('hunter', 'focus'), tL = cw('hunter', 'lock'), c5 = cl('hunter', 5);
  let A = card(s, P1, 'MODO: CAZA', c1 - .35, { back: `<rect y="250" width="952" height="64" fill="${C.tealT}"/>` + [80, 400, 520, 880].map(x => `<path d="M${x},252 q-10,-40 -4,-60 q8,30 10,60 q4,-50 18,-70 q-4,40 -6,70 q14,-30 30,-40 q-14,20 -20,40 Z" fill="${C.teal}"/>`).join('') });
  add(s, live(s, { x: A.x + 110, y: A.y + 80, w: 440, h: 200, z: 3, name: 'crouch' }, svg('0 0 440 200', `<g data-k="tail"><path d="M80,128 C40,124 10,116 -20,96" stroke="${C.mari}" stroke-width="20" fill="none" stroke-linecap="round"/></g>
    <g data-k="bd"><ellipse cx="200" cy="140" rx="130" ry="46" fill="${C.mari}"/><path d="M150,118 q20,-10 40,0 M200,114 q20,-10 40,0" stroke="${C.mariD}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="96" y="160" width="40" height="34" rx="16" fill="${C.mari}"/><rect x="270" y="160" width="40" height="34" rx="16" fill="${C.mari}"/></g>
    <g data-k="hd"><path d="M318,80 L326,30 L352,64 Z M368,64 L392,32 L396,84 Z" fill="${C.mari}"/><circle cx="360" cy="110" r="52" fill="${C.mari}"/><ellipse cx="384" cy="128" rx="24" ry="17" fill="${C.paper}"/>
    <circle data-k="ey" cx="376" cy="100" r="9" fill="${C.ink}"/><ellipse cx="340" cy="124" rx="11" ry="7" fill="${C.coral}" opacity=".5"/><path d="M402,120 h8" stroke="${C.coral}" stroke-width="8" stroke-linecap="round"/></g>`),
    (r, T) => { const wig = T > tL ? Math.sin(T * 22) * 4 : 0; set(r.tail, 'transform', rot(T < tFr ? wave(T, 10, 3, 0) : wave(T, 1, 1, 0), 80, 128)); set(r.bd, 'transform', `translate(${wig.toFixed(1)} 0)`);
      set(r.ey, 'r', (9 + 6 * E.out(prog(T, tFo, tFo + .3))).toFixed(1)) }), 'char', c1 - .1, .6);
  add(s, live(s, { x: A.x + 640, y: A.y + 100, w: 220, h: 170, z: 3, name: 'toy' }, svg('0 0 220 170', `<path d="M150,120 C190,120 200,80 214,70" stroke="${C.ink}" stroke-width="4" fill="none"/><ellipse cx="100" cy="118" rx="54" ry="34" fill="${C.coralT}"/><circle cx="52" cy="98" r="18" fill="${C.coralT}"/><circle cx="44" cy="96" r="4" fill="${C.ink}"/>`)), 'char', c1 + .1, .5);
  add(s, live(s, { x: A.x + 650, y: A.y + 90, w: 200, h: 200, z: 4, name: 'lock' }, svg('0 0 200 200', `<g data-k="r"><circle cx="100" cy="100" r="80" fill="none" stroke="${C.coral}" stroke-width="6" stroke-dasharray="30 14"/><path d="M100,0 v30 M100,170 v30 M0,100 h30 M170,100 h30" stroke="${C.coral}" stroke-width="6" stroke-linecap="round"/></g>
    <g data-k="ok" opacity="0"><circle cx="168" cy="34" r="22" fill="${C.coral}"/><path d="M157,34 l8,8 l14,-16" stroke="${C.paper}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    (r, T) => { const k = 1.35 - .35 * E.back(prog(T, tL, tL + .45)); set(r.r, 'transform', `translate(100 100) scale(${k.toFixed(3)}) rotate(${(T * 60 % 360).toFixed(1)}) translate(-100 -100)`); set(r.ok, 'opacity', prog(T, tL + .3, tL + .45)) }), 'sym', tFo, .45, { techs: ['pop', 'iris', 'stamp', 'grow'], gain: .4 });
  const steps = [['QUIETO', tFr, C.ink], ['ENFOQUE', tFo, C.teal], ['FIJAR', tL, C.coral]];
  add(s, live(s, { x: A.x + 20, y: A.y + 14, w: 600, h: 60, z: 5, name: 'stepper' }, svg('0 0 600 60', steps.map(([l], i) => `<g data-k="s${i}">${pill(i * 190, 6, l, C.inkT, C.ink, 22)}</g>`).join('')),
    (r, T) => steps.forEach(([l, tt, c], i) => { const g = r['s' + i], on = T >= tt - .05; set(g.children[0], 'fill', on ? c : C.inkT); set(g.children[1], 'fill', on ? C.paper : C.ink);
      set(g, 'transform', `translate(${i * 190 + 80} 30) scale(${(1 + .12 * Math.sin(Math.PI * prog(T, tt - .05, tt + .25))).toFixed(3)}) translate(${-(i * 190 + 80)} -30)`) })), 'sym', tFr - .3, .4, { techs: ['wipe', 'unfold', 'shutter'], dir: 'W', gain: .3 });
  caption(s, P1, 'Depredador de emboscada', 'emboscada', C.coral, tL + .4);
  A = card(s, P2, 'REPLAY · 0.25×', c5 - .35, { back: `<path d="M120,250 Q470,-40 830,250" stroke="${C.ink}" stroke-opacity=".18" stroke-width="5" stroke-dasharray="12 12" fill="none"/><rect x="60" y="282" width="832" height="8" rx="4" fill="${C.inkT}"/>` });
  const leap = (k, o) => `<g opacity="${o}" data-k="l${k}"><path d="M-80,10 C-110,20 -130,30 -150,26" stroke="${C.mari}" stroke-width="18" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="92" ry="34" fill="${C.mari}"/>
    <path d="M60,10 l70,24 M-50,16 l-60,30" stroke="${C.mari}" stroke-width="20" stroke-linecap="round"/><circle cx="96" cy="-20" r="38" fill="${C.mari}"/><path d="M80,-50 L86,-82 L104,-56 Z M108,-54 L126,-78 L128,-46 Z" fill="${C.mari}"/>
    <circle cx="112" cy="-26" r="7" fill="${C.ink}"/><ellipse cx="96" cy="-8" rx="9" ry="6" fill="${C.coral}" opacity=".5"/></g>`;
  const path = u => { const x = 120 + 710 * u, y = 250 - 4 * 290 * u * (1 - u) * .78; return [x, y, Math.atan2(-4 * 290 * .78 * (1 - 2 * u), 710) * 57.3] };
  add(s, live(s, { ...A, z: 3, name: 'leap' }, svg(`0 0 ${A.w} ${A.h}`, leap(3, .14) + leap(2, .26) + leap(1, .42) + leap(0, 1)), (r, T) => {
    for (let k = 0; k < 4; k++) { const u = .12 + .76 * clamp(((T - c5) * .19 - k * .045) % 1); const [x, y, a] = path(u); set(r['l' + k], 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(.8)`) } }), 'char', c5 - .1, .6);
  add(s, live(s, { ...A, z: 4, name: 'scrub' }, svg(`0 0 ${A.w} ${A.h}`, `<rect data-k="f" x="60" y="282" width="0" height="8" rx="4" fill="${C.coral}"/><circle data-k="h" cx="60" cy="286" r="14" fill="${C.coral}"/>`), (r, T) => { const x = 60 + 832 * clamp(((T - c5) * .19) % 1 * .76 + .12); set(r.f, 'width', x - 60); set(r.h, 'cx', x) }), 'sym', c5 + .15, .45, { techs: ['wipe', 'draw', 'stretchF'], dir: 'W', gain: .25 });
  caption(s, P2, 'Caza en cámara lenta', 'lenta', C.mari, cw('hunter', 'slow') + .1);
});

/* ================= ZEN (counter-point) ================= */
scene('zen', s => {
  const [P1, P2] = G2, t = s.T; s.fx = 300; s.fy = 330;
  bgp(s, { x: 760, y: 250, w: 460, h: 460, r: 230, c: C.tealT }, t + .02); bgp(s, { x: -140, y: 1150, w: 620, h: 340, r: 170, c: C.mariT }, t + .12);
  title(s, { chip: 'RAZÓN 04', text: 'Modo zen', hl: 'zen', hlColor: C.teal }, s.F - .1);
  const tN = cw('zen', 'nothing'), c1 = cl('zen', 1), t16 = cw('zen', 'sixteen'), c2 = cl('zen', 2), tR = cw('zen', 'relaxation');
  const q = textImg(['?'], { size: 150, color: C.coral, pad: 10 });
  add(s, mkSprite(s, { x: 760, y: 236, w: q.w, h: q.h, src: q.src, z: 6, name: 'q' }), 'text', s.F + .2, .5, { techs: ['drop', 'spinT', 'stampT'], gain: .4 });
  add(s, img(s, { x: 730, y: 260, w: 160, h: 160, z: 7, name: 'strike' }, `<path d="M14,146 C60,100 100,60 146,14" stroke="${C.ink}" stroke-width="16" stroke-linecap="round" fill="none"/>`), 'sym', tN, .4, { techs: ['draw'], dir: 'SW', gain: .6 });
  let A = card(s, P1, 'SUEÑO · 24 h', c1 - .35);
  const R = 104, L = 2 * Math.PI * R;
  add(s, live(s, { x: A.x + 60, y: A.y + 20, w: 290, h: 280, z: 3, name: 'donut' }, svg('0 0 290 280', `<circle cx="145" cy="140" r="${R}" fill="none" stroke="${C.inkT}" stroke-width="36"/>
    <circle data-k="a" cx="145" cy="140" r="${R}" fill="none" stroke="${C.mari}" stroke-width="36" stroke-dasharray="0 ${L}" transform="rotate(-90 145 140)"/>
    <circle data-k="b" cx="145" cy="140" r="${R}" fill="none" stroke="${C.mariT}" stroke-width="36" stroke-dasharray="0 ${L}" transform="rotate(-90 145 140)"/>
    <text x="145" y="150" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="50" fill="${C.ink}">12–16</text><text x="145" y="184" text-anchor="middle" font-family="DM Mono" font-size="20" fill="${C.ink}" opacity=".6">HORAS / DÍA</text>`),
    (r, T) => { const a = 12 / 24 * L * E.out(prog(T, c1 + .1, c1 + 1)), b = 4 / 24 * L * E.out(prog(T, t16 - .1, t16 + .5));
      set(r.a, 'stroke-dasharray', `${a.toFixed(1)} ${L}`); set(r.b, 'stroke-dasharray', `${b.toFixed(1)} ${L}`); set(r.b, 'transform', `rotate(${(-90 + 360 * a / L).toFixed(1)} 145 140)`) }), 'char', c1 - .1, .6);
  add(s, live(s, { x: A.x + 420, y: A.y + 50, w: 480, h: 220, z: 4, name: 'legend' }, svg('0 0 480 220', `<rect x="0" y="20" width="34" height="34" rx="8" fill="${C.mari}"/><text x="50" y="47" font-family="DM Sans" font-weight="800" font-size="30" fill="${C.ink}">12 h mínimo</text>
    <rect x="0" y="86" width="34" height="34" rx="8" fill="${C.mariT}"/><text x="50" y="113" font-family="DM Sans" font-weight="800" font-size="30" fill="${C.ink}">hasta 16 h</text>
    <path d="M360,160 A40,40 0 1 0 400,210 A32,32 0 1 1 360,160 Z" fill="${C.ink}" opacity=".85"/>`)), 'sym', c1 + .4, .5, { gain: .3 });
  caption(s, P1, 'Duermen 12–16 horas', '12–16', C.mari, t16 + .2);
  A = card(s, P2, 'MODO ZEN', c2 - .35, { back: `<ellipse cx="476" cy="290" rx="300" ry="40" fill="${C.tealT}" opacity=".7"/>` });
  add(s, live(s, { x: A.x + 330, y: A.y + 40, w: 290, h: 260, z: 3, name: 'loaf' }, svg('0 0 300 270', `<g data-k="br"><path d="M30,250 C20,170 70,140 150,140 C230,140 280,170 270,250 Z" fill="${C.mari}"/><path d="M60,250 q20,-30 60,-34" stroke="${C.mariD}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M250,240 C290,236 296,204 270,196" stroke="${C.mari}" stroke-width="20" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(0 -36)">${catFront({ eyes: 'closed' }).replace(/<g data-k="body">[\s\S]*?<\/g>/, '')}</g>`), (r, T) => set(r.br, 'transform', `translate(150 250) scale(1 ${(1 + .025 * Math.sin(T * 2.2)).toFixed(4)}) translate(-150 -250)`)), 'char', c2 - .1, .6);
  add(s, live(s, { x: A.x + 600, y: A.y + 10, w: 320, h: 230, z: 4, name: 'dream' }, svg('0 0 320 230', `<circle cx="20" cy="200" r="10" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".2" stroke-width="3"/><circle cx="50" cy="170" r="16" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".2" stroke-width="3"/>
    <ellipse cx="190" cy="90" rx="120" ry="76" fill="${C.paper}" stroke="${C.ink}" stroke-opacity=".2" stroke-width="3"/><g data-k="f"><path d="M140,90 C170,50 230,50 250,90 C230,130 170,130 140,90 Z" fill="${C.teal}"/><path d="M250,90 l30,-24 v48 Z" fill="${C.teal}"/><circle cx="165" cy="84" r="6" fill="${C.paper}"/></g>`),
    (r, T) => set(r.f, 'transform', `translate(${wave(T, 8, 1.6, 0).toFixed(1)} ${wave(T, 4, 2.3, 0).toFixed(1)})`)), 'sym', c2 + .3, .5, { techs: ['pop', 'unfold', 'rubber', 'grow'], gain: .3 });
  add(s, live(s, { x: A.x + 40, y: A.y + 30, w: 260, h: 260, z: 4, name: 'zz' }, svg('0 0 260 260', [0, 1, 2].map(i => `<text data-k="z${i}" font-family="Bricolage Grotesque" font-weight="800" font-size="${44 + i * 14}" fill="${C.teal}">z</text>`).join('') +
    `<rect x="30" y="190" width="120" height="50" rx="12" fill="none" stroke="${C.ink}" stroke-width="6"/><rect x="152" y="204" width="10" height="22" rx="3" fill="${C.ink}"/><rect data-k="bat" x="40" y="200" width="0" height="30" rx="6" fill="${C.teal}"/>`),
    (r, T) => { [0, 1, 2].forEach(i => { const u = ((T * .45 + i / 3) % 1); set(r['z' + i], 'x', (200 - u * 120 + i * 10).toFixed(1)); set(r['z' + i], 'y', (170 - u * 150).toFixed(1)); set(r['z' + i], 'opacity', Math.sin(Math.PI * u).toFixed(2)) });
      set(r.bat, 'width', (100 * (.3 + .7 * ((((T - c2) * .35) % 1 + 1) % 1))).toFixed(1)) }), 'sym', c2 + .45, .5, { techs: ['wipe', 'iris', 'blur', 'flicker'], gain: .25 });
  caption(s, P2, 'Pura relajación', 'relajación', C.teal, tR - .1);
});

/* ================= WHEN TO WORRY ================= */
scene('vet', s => {
  const P = G4, t = s.T; s.fx = 160; s.fy = 330;
  bgp(s, { x: -150, y: 380, w: 520, h: 520, r: 260, c: C.coralT }, t + .02); bgp(s, { x: 620, y: 1140, w: 600, h: 330, r: 70, c: C.inkT }, t + .12);
  title(s, { chip: 'ATENCIÓN', chipColor: C.coral, text: '¿Cuándo preocuparse?', hl: 'preocuparse', hlColor: C.coralT }, s.F - .1);
  const tC = cw('vet', 'confusion'), tY = cw('vet', 'crying'), tP = cw('vet', 'pressing'), tV = cw('vet', 'call'), tO = cw('vet', 'older');
  const check = (A, tt) => add(s, img(s, { x: A.x + A.w - 70, y: A.y + 14, w: 56, h: 56, z: 5, name: 'check' }, `<circle cx="28" cy="28" r="26" fill="${C.coral}"/><path d="M16,29 l8,8 l16,-18" stroke="${C.paper}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), 'sym', tt, .4, { techs: ['stamp', 'pop', 'grow', 'mosaic'], gain: .35 });
  let A = card(s, P[0], 'SEÑAL 01', tC - .35);
  add(s, live(s, { x: A.x + 78, y: A.y + 20, w: 280, h: 280, z: 3, name: 'cat' }, svg('0 0 300 300', catFront({ eyes: 'swirl', mouth: 'flat' })), (r, T) => set(r.head, 'transform', rot(wave(T, 6, 2.2, 0), 150, 170))), 'char', tC - .1, .6);
  add(s, live(s, { x: A.x + 40, y: A.y + 0, w: 360, h: 150, z: 4, name: 'orbit' }, svg('0 0 360 150', [0, 1, 2].map(i => `<text data-k="q${i}" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="40" fill="${[C.coral, C.teal, C.ink][i]}">?</text>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => { const a = T * 2.2 + i * 2.09; set(r['q' + i], 'x', (180 + Math.cos(a) * 150).toFixed(1)); set(r['q' + i], 'y', (80 + Math.sin(a) * 34).toFixed(1)) })), 'sym', tC + .15, .45, { gain: .3 });
  check(A, tC + .25); caption(s, P[0], 'Confusión', 'Confusión', C.coral, tC + .35);
  A = card(s, P[1], 'SEÑAL 02', tY - .35, { dark: 1, back: [[40, 40], [380, 60], [300, 30], [90, 120], [400, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.paper}" opacity=".7"/>`).join('') + `<path d="M96,30 A36,36 0 1 0 120,90 A30,30 0 1 1 96,30 Z" fill="${C.paper}" opacity=".9"/>` });
  add(s, live(s, { x: A.x + 130, y: A.y + 40, w: 260, h: 260, z: 3, name: 'cat' }, svg('0 0 300 300', catFront({ eyes: 'closed', mouth: 'open' })), (r, T) => set(r.head, 'transform', rot(-8 + wave(T, 3, 3, 0), 150, 170))), 'char', tY - .1, .6);
  add(s, live(s, { x: A.x + 300, y: A.y + 40, w: 130, h: 150, z: 4, name: 'yowl' }, svg('0 0 130 150', [0, 1, 2].map(i => `<path data-k="y${i}" d="M${20 + i * 30},${110 - i * 18} l${30 + i * 8},${-26 - i * 6}" stroke="${C.coral}" stroke-width="9" stroke-linecap="round"/>`).join('')),
    (r, T) => [0, 1, 2].forEach(i => set(r['y' + i], 'opacity', (.25 + .75 * Math.max(0, Math.sin(T * 7 - i))).toFixed(2)))), 'sym', tY + .15, .45, { gain: .3 });
  check(A, tY + .25); caption(s, P[1], 'Maullidos de noche', 'noche', C.teal, tY + .35);
  A = card(s, P[2], 'SEÑAL 03', tP - .35, { back: bricks(300, 0, 137, 299) });
  add(s, live(s, { x: A.x + 40, y: A.y + 24, w: 270, h: 270, z: 3, name: 'cat' }, svg('0 0 300 300', `<g data-k="push">${catFront({ eyes: 'squeeze', mouth: 'flat' })}</g>`),
    (r, T) => { set(r.push, 'transform', `translate(${(14 + 6 * Math.max(0, Math.sin(T * 3))).toFixed(1)} 6) rotate(16 150 160)`) }), 'char', tP - .1, .6);
  add(s, img(s, { x: A.x + 256, y: A.y + 60, w: 50, h: 160, z: 4, name: 'impact' }, `<path d="M40,20 l-22,14 M44,80 h-28 M40,140 l-22,-14" stroke="${C.coral}" stroke-width="7" stroke-linecap="round"/>`), 'sym', tP + .15, .45, { gain: .3 });
  check(A, tP + .25); caption(s, P[2], 'Presiona la cabeza', 'cabeza', C.coral, tP + .35);
  A = card(s, P[3], 'ACCIÓN', tV - .35);
  add(s, live(s, { x: A.x + 128, y: A.y + 14, w: 180, h: 280, z: 3, name: 'phone' }, svg('0 0 180 280', `<rect x="10" y="4" width="160" height="272" rx="28" fill="${C.ink}"/><rect x="22" y="30" width="136" height="220" rx="14" fill="${C.paper}"/>
    <circle cx="90" cy="96" r="38" fill="${C.teal}"/><path d="M90,76 v40 M70,96 h40" stroke="${C.paper}" stroke-width="12" stroke-linecap="round"/>
    <text x="90" y="166" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="19" fill="${C.ink}">Veterinario</text>
    <g data-k="btn"><circle cx="90" cy="214" r="22" fill="${C.teal}"/><path d="M80,208 q0,16 16,16 l4,-6 l-8,-5 l-4,4 q-6,-3 -8,-9 l4,-4 l-5,-8 Z" fill="${C.paper}"/></g>`),
    (r, T) => set(r.btn, 'transform', `translate(90 214) scale(${(1 + .1 * Math.max(0, Math.sin(T * 8))).toFixed(3)}) translate(-90 -214)`)), 'char', tV - .1, .6);
  add(s, live(s, { x: A.x + 290, y: A.y + 60, w: 140, h: 200, z: 4, name: 'steth' }, svg('0 0 140 200', `<path d="M30,10 C10,60 20,110 60,120 C100,110 110,60 90,10" stroke="${C.teal}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M60,120 C60,170 100,180 110,150" stroke="${C.teal}" stroke-width="9" fill="none"/><circle cx="110" cy="142" r="18" fill="${C.coral}"/>`)), 'sym', tV + .15, .45, { gain: .3 });
  const og = chipImg('+ GATOS MAYORES', C.ink); add(s, mkSprite(s, { x: A.x + 8, y: A.y + 230, w: og.w, h: og.h, src: og.src, z: 6, name: 'older' }), 'sym', tO - .05, .45, { techs: ['stamp', 'pop', 'flipX', 'pixel'], gain: .45 });
  caption(s, P[3], 'Llama al veterinario', 'veterinario', C.teal, tV + .3);
});

/* ================= TAKEAWAY + CTA ================= */
scene('outro', s => {
  const t = s.T, P = { x: 50, y: 470, w: 980, h: 700 }; s.fx = 540; s.fy = 820;
  bgp(s, { x: -160, y: 300, w: 560, h: 560, r: 280, c: C.mariT }, t + .02); bgp(s, { x: 700, y: 1180, w: 560, h: 560, r: 280, c: C.tealT }, t + .12);
  const c0 = cl('outro', 0), tSp = cw('outro', 'space'), c1 = cl('outro', 1), c2 = cl('outro', 2), tF = cw('outro', 'follow'), tSe = cw('outro', 'secrets');
  const A = card(s, P, 'LO QUE VE TU GATO', c0 - .2);
  const stars = [...Array(46)].map((_, i) => [hash(i * 3) * 952, hash(i * 7 + 1) * 790, 1.5 + hash(i * 11) * 3.5]);
  const gal = [...Array(90)].map((_, i) => { const a = i * .32, rr = 6 + i * 1.7; return [Math.cos(a) * rr, Math.sin(a) * rr * .55, i % 3] });
  add(s, live(s, { ...A, z: 3, name: 'space' }, svg(`0 0 ${A.w} ${A.h}`, `<rect width="${A.w}" height="${A.h}" rx="22" fill="${C.ink}"/>
    ${stars.map((st, i) => `<circle data-k="s${i}" cx="${st[0].toFixed(0)}" cy="${st[1].toFixed(0)}" r="${st[2].toFixed(1)}" fill="${C.paper}"/>`).join('')}
    <g data-k="gal" transform="translate(290 210)">${gal.map(g => `<circle cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" r="${(2 + g[2]).toFixed(0)}" fill="${[C.teal, C.coral, C.mariT][g[2]]}" opacity=".8"/>`).join('')}</g>
    <g data-k="pl"><circle cx="720" cy="200" r="70" fill="${C.mari}"/><path d="M664,182 q56,-18 112,0" stroke="${C.mariD}" stroke-width="10" fill="none" opacity=".6"/><ellipse cx="720" cy="206" rx="124" ry="26" fill="none" stroke="${C.teal}" stroke-width="11" transform="rotate(-14 720 206)"/></g>
    <path data-k="ss" d="M0,0 l-120,40" stroke="${C.paper}" stroke-width="5" stroke-linecap="round" opacity="0"/>
    <g data-k="wall"><rect width="${A.w}" height="${A.h}" fill="${C.cream}"/><rect y="${A.h - 120}" width="${A.w}" height="120" fill="${C.mariT}"/><rect y="${A.h - 130}" width="${A.w}" height="14" fill="${C.paper}"/></g>`),
    (r, T) => { const o = E.io(prog(T, tSp - .1, tSp + .9)); set(r.wall, 'transform', `translate(0 ${(-o * A.h).toFixed(1)})`);
      stars.forEach((st, i) => set(r['s' + i], 'opacity', (.45 + .55 * Math.abs(Math.sin(T * (1 + i % 5 * .4) + i))).toFixed(2)));
      set(r.gal, 'transform', `translate(290 210) rotate(${(T * 12 % 360).toFixed(1)})`); set(r.pl, 'transform', `translate(0 ${wave(T, 6, 1, 0).toFixed(1)})`);
      const u = prog(T, c2 + .2, c2 + 1); set(r.ss, 'opacity', Math.sin(Math.PI * u).toFixed(2)); set(r.ss, 'transform', `translate(${(900 - u * 500).toFixed(0)} ${(80 + u * 160).toFixed(0)})`) }), 'char', c0 - .05, .6, { techs: ['iris', 'wipe', 'shutter', 'blur'] });
  add(s, live(s, { x: A.x + 356, y: A.y + 344, w: 240, h: 288, z: 4, name: 'cat' }, svg('0 0 300 360', catBack()), (r, T) => {
    set(r.tail, 'transform', rot(wave(T, 9, 1.8, 0), 200, 340)); set(r.bhead, 'transform', `translate(0 ${(-10 * E.io(prog(T, tSp, tSp + 1))).toFixed(1)}) ${rot(wave(T, 3, .7, 0), 150, 190)}`) }), 'char', c0 + .15, .6);
  title(s, { chip: 'CONCLUSIÓN', text: 'Un mundo invisible', hl: 'invisible', hlColor: C.mari, techs: ['stampT'], late: c2 + .25 }, c1 - .1);
  const bt = live(s, { x: 290, y: 1268, w: 500, h: 130, z: 6, name: 'follow' }, svg('0 0 500 130', `<g data-k="b"><rect data-k="bg" x="40" y="15" width="420" height="100" rx="50" fill="${C.mari}"/>
    <text data-k="t1" x="250" y="80" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="46" fill="${C.ink}">Seguir  +</text>
    <text data-k="t2" x="250" y="80" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="46" fill="${C.paper}" opacity="0">Siguiendo ✓</text></g>`),
    (r, T) => { const on = T > tSe; set(r.bg, 'fill', on ? C.teal : C.mari); set(r.t1, 'opacity', on ? 0 : 1); set(r.t2, 'opacity', on ? 1 : 0);
      set(r.b, 'transform', `translate(250 65) scale(${(1 - .07 * Math.sin(Math.PI * prog(T, tSe - .12, tSe + .12))).toFixed(3)}) translate(-250 -65)`) });
  add(s, bt, 'sym', tF - .1, .5, { techs: ['pop', 'unfold', 'rubber', 'flipX'], gain: .5 });
  add(s, live(s, { x: 680, y: 1290, w: 150, h: 150, z: 7, name: 'paw' }, svg('0 0 150 150', `<g data-k="p">${pawSVG(75, 75, .9)}</g>`),
    (r, T) => { const u = E.out(prog(T, tF + .3, tSe - .1)), press = Math.sin(Math.PI * prog(T, tSe - .12, tSe + .12)); set(r.p, 'transform', `translate(${(160 - u * 160).toFixed(1)} ${(120 - u * 120).toFixed(1)}) translate(75 75) scale(${(1 - .15 * press).toFixed(3)}) translate(-75 -75)`) }), 'char', tF + .1, .5, { techs: ['slide', 'arc'], dir: 'SE' });
  caption(s, P, 'Más secretos felinos', 'felinos', C.mari, cw('outro', 'more'));
});
