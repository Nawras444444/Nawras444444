# Builds timeline.json + timeline.js: 30 scenes cut on the voiceover's real word timings
# (words.json = faster-whisper word timestamps of voice.wav), per the production plan.
import json, re, subprocess

GOLD, RED, WHITE, ICE, CYAN = '#FFB800', '#FF2E4C', '#F5F5F7', '#E0FBFC', '#00E5FF'
DUR = 147.5          # voice ends 144.24 s, then the 3 s end card
F = 1 / 60           # one frame at 60 fps

def T(t, f='s', c=WHITE, box=False, size=None, w=None, br=False):  # w: spoken form to sync on; br: start a new line
    return dict(t=t, f=f, c=c, box=box, size=size, w=w or t, br=br)

P = lambda t, c=GOLD, **k: T(t, 'p', c, **k)   # key word: Cairo Black
N = lambda t, c=GOLD, **k: T(t, 'n', c, **k)   # numbers: Montserrat Bold

# (first spoken word index, panel, on-screen tokens, motion fx, sfx, transition out, creep %/s)
# fx/sfx 'at' = seconds after scene start, or 'tok': token index whose pop time is used
S = [
 (0,   1, [T('بعد'), N('9'), T('سنوات'), T('من'), T('القطيعة')],
  [dict(k='icon', n='message-circle-2', x=770, y=890, r=44, bg=RED, at=.2, anim='bounce'),
   dict(k='radial', x=470, y=640, r=330)],
  [dict(n='ping', at=.2)], 'cut', .3),
 (10,  2, [P('لا', RED, box=True), P('تذهب', RED, box=True), P('إلى', WHITE), P('الموعد', WHITE), P('غداً', WHITE)],
  [dict(k='squiggle', under=[3, 4], tok=3), dict(k='bang', x=930, y=600, tok=0)],
  [dict(n='tension', tok=0)], 'flash', 1.0),
 (17,  3, [T('الرقم'), T('كان'), P('مجهولاً'), T('تماماً')],
  [dict(k='icon', n='phone', x=860, y=330, r=46, bg=WHITE, at=.3, anim='slide', q=True)],
  [dict(n='thud', at=.25)], 'cut', .3),
 (28,  4, [T('اختفى'), T('منذ'), T('عام'), N('2017', RED, size=72)],
  [dict(k='pulse', x=585, y=935, r=190, tok=3)],
  [dict(n='tick', at=.4), dict(n='whoosh', at=-.12, end=True)], 'whipR', 1.0),
 (42,  5, [P('الخط', RED), P('كان', RED), P('مفصولاً', RED)],
  [dict(k='icon', n='phone', x=880, y=310, r=46, bg=WHITE, at=.3, anim='pop', slash=True, slashAt=2.0)],
  [dict(n='sub', at=0), dict(n='busy', tok=2)], 'cut', .3),
 (50,  6, [T('وكأنه'), T('لم'), T('يكن'), P('موجوداً'), T('أصلاً')],
  [dict(k='vline', x=540, at=.15)],
  [dict(n='rain', at=0, end=True)], 'cut', 1.0),
 (55,  7, [T('ظننت'), T('أنها'), T('مجرد'), P('مزحة', w='مسحة')],
  [dict(k='icon', n='alert-triangle', x=850, y=650, r=44, bg=GOLD, at=.4, anim='pop')],
  [dict(n='tap', at=.4)], 'cut', 1.0),
 (62,  8, [P('لكنني'), P('تذكرت'), P('شيئاً...')],
  [dict(k='icon', n='bulb', x=600, y=330, r=46, bg=WHITE, tok=1, anim='fade')],
  [dict(n='heart', tok=0)], 'punch', 1.0),
 (68,  9, [T('غداً'), T('في'), N('10:00', w='العاشرة'), T('صباحاً')],
  [dict(k='clock', tok=2, dy=-115)],
  [dict(n='sub', at=0), dict(n='drawer', at=.2)], 'cut', .3),
 (79, 10, [T('مقابلة'), P('سرية', RED), T('لم'), T('أخبر'), T('عنها'), T('أحداً')],
  [dict(k='icon', n='lock', tok=1, dy=-120, r=40, bg=GOLD, anim='pop')],
  [dict(n='lock', tok=1)], 'cut', 1.0),
 (91, 11, [P('كيف', size=76), P('عرف', size=76), P('بأمر', size=76), P('الموعد؟', size=76)],
  [dict(k='qq', x=190, y=250, at=.3)],
  [dict(n='riser', at=0)], 'cut', 1.0),
 (103, 12, [T('صور'), T('تعود'), T('لأيام'), T('الجامعة')],
  [dict(k='rect', x=725, y=1105, w=345, h=430, at=1.0, dur=1.0)],
  [dict(n='keys', at=.6), dict(n='whoosh', at=-.12, end=True)], 'whipD', 1.0),
 (112, 13, [T('شيئاً'), P('غريباً', RED), T('في'), T('الخلفية')],
  [dict(k='circle', x=715, y=930, rx=330, ry=110, tok=1, c=RED)],
  [dict(n='sub', at=0), dict(n='beep', tok=1)], 'cut', .6),
 (123, 14, [P('نفس', box=True), P('الشركة', box=True), T('التي'), T('سأقابلها'), T('غداً')],
  [dict(k='connector', a=[230, 330], b=[850, 330], tok=0)],
  [dict(n='reveal', tok=0)], 'cut', 1.0),
 (135, 15, [P('قشعريرة...', ICE, size=80, w='بقش')],
  [],
  [dict(n='wind', at=0, end=True)], 'cut', 1.0),
 (141, 16, [T('قررت'), P('ألا', RED), P('أدخل', RED), T('المبنى')],
  [dict(k='icon', n='door', x=190, y=330, r=46, bg=WHITE, tok=1, anim='pop', xmark=True)],
  [dict(n='latch', tok=2)], 'morning', .3),
 (148, 17, [P('راقبت', w='ورقبت'), T('المدخل'), T('من'), T('بعيد')],
  [dict(k='icon', n='eye', x=880, y=300, r=46, bg=GOLD, tok=0, anim='pop')],
  [dict(n='sub', at=0), dict(n='idle', at=0, end=True)], 'cut', .6),
 (161, 18, [P('وبعد'), P('دقائق...')],
  [dict(k='speed', at=.05)],
  [dict(n='screech', at=.1)], 'cut', 1.0),
 (163, 19, [P('كان', RED), P('هناك', RED), P('طوال', RED), P('الوقت', RED)],
  [dict(k='focus', pts=[[745, 1075, 95], [455, 395, 80]], at=.2, dur=1.0)],
  [dict(n='stab', at=.1)], 'cut', 1.0),
 (168, 20, [P('وحاصرت', RED, size=78, w='وحاصلت'), T('المبنى'), T('بالكامل')],
  [dict(k='police', at=0)],
  [dict(n='siren', at=0)], 'cut', 1.0),
 (171, 21, [P('الاحتيال'), P('المالي'), P('وغسيل'), P('الأموال')],
  [dict(k='ticker', at=.1), dict(k='police', at=0, a=.07)],
  [dict(n='sub', at=0), dict(n='radio', at=.3)], 'cut', .6),
 (180, 22, [P('كشريك', RED), P('محتمل!', RED)],
  [dict(k='icon', n='handcuffs', tok=1, dx=-1, r=44, bg=WHITE, anim='pop')],
  [dict(n='cuffs', tok=0)], 'cut', .6),
 (193, 23, [P('رأيته'), T('يقف'), T('بهدوء'), T('وسط'), T('الزحام')],
  [],
  [], 'cut', 1.0),
 (203, 24, [T('أومأ'), T('برأسه'), T('واختفى')],
  [dict(k='gaze', a=[520, 690], b=[60, 640], at=.3)],
  [dict(n='breath', at=.4)], 'xfade6', .6),
 (213, 25, [P('وصلتني'), P('رسالة'), P('أخيرة...')],
  [dict(k='icon', n='mail-opened', x=540, y=300, r=50, bg=GOLD, at=.2, anim='slow')],
  [dict(n='sub', at=0), dict(n='chime', at=.2)], 'cut', .6),
 (218, 26, [T('« ... »', 'p', GOLD, size=110)],
  [dict(k='progress', at=0)],
  [dict(n='buzz', at=.05)], 'cut', 1.0),
 (219, 27, [T('الآن'), P('أصبحنا'), P('متعادلين'), T('لا', br=True), T('تبحث'), T('عني'), T('أبداً')],
  [dict(k='underline', under=[1, 2], tok=2, c=GOLD)],
  [dict(n='piano', tok=1)], 'cut', .6),
 (226, 28, [T('الشخص'), T('الذي'), T('تظن'), T('أنه'), T('نسيك'), T('تماماً')],
  [],
  [], 'xfade5', .5),
 (233, 29, [P('يحمي', size=76), P('ظهرك', size=76), P('في', size=76), P('الخفاء', size=76)],
  [dict(k='underline', under=[0, 3], tok=3, c=GOLD)],
  [dict(n='sub', at=0, g=.6)], 'xfade6', .6),
 (None, 32, [T('من', size=56), T('هو', size=56), T('الشخص', size=56), T('الذي', size=56), T('تذكرته', size=56), T('الآن؟', size=56)],
  [dict(k='icon', n='share', x=470, y=1130, r=40, bg=GOLD, at=1.0, anim='fade'),
   dict(k='icon', n='bookmark', x=610, y=1130, r=40, bg=WHITE, at=1.2, anim='fade')],
  [], 'black', .3),
]

words = [w for s in json.load(open('words.json')) for w in s['words']]
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'voice.wav', '-af', 'silencedetect=noise=-35dB:d=0.3', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
SIL = list(zip(st, en))

def onset(t):  # whisper often stamps a word inside the pause before it: snap to the pause end
    for a, b in SIL:
        if a - .02 <= t < b:
            return b - .05
    return t

def norm(s):
    s = re.sub(r'[ً-ْـ«».؟?!,…]', '', s)
    return s.translate(str.maketrans('أإآىة', 'ااايه')).strip()

starts = [0.0] + [onset(words[s[0]]['s']) - .08 for s in S[1:-1]] + [144.2]
out = []
for i, (w0, panel, toks, fx, sfx, tr, creep) in enumerate(S):
    s, e = starts[i], (starts[i + 1] if i + 1 < len(S) else DUR)
    w1 = S[i + 1][0] if i + 1 < len(S) and S[i + 1][0] is not None else len(words)
    win = words[w0:w1] if w0 is not None else []
    j, last = 0, s + .12
    for tk in toks:
        nt, hit = norm(tk['w']), None
        for k in range(j, len(win)):
            nw = norm(win[k]['w'])
            if nt == nw or (min(len(nt), len(nw)) >= 3 and (nt in nw or nw in nt)):
                hit = k
                break
        if hit is None:
            tk['at'] = last + .12
        else:
            tk['at'] = max(onset(win[hit]['s']), s + .05)
            j = hit + 1
        tk['at'] = round(max(tk['at'], last), 3)
        last = tk['at']
    if w0 is None:   # end card: question pops word by word after the cut
        for n, tk in enumerate(toks):
            tk['at'] = round(s + .35 + n * .14, 3)
    rel = lambda d: toks[d['tok']]['at'] if 'tok' in d else s + d.get('at', 0)
    for d in fx:
        d['t'] = round(rel(d), 3)
    sfx_abs = []
    for d in sfx:
        t = (e + d['at']) if d.get('end') and d['n'] == 'whoosh' else rel(d)
        sfx_abs.append(dict(n=d['n'], t=round(max(t, 0), 3), e=round(e, 3), g=d.get('g', 1)))
    out.append(dict(i=i + 1, p=f'panels/p{panel:02d}.jpg', s=round(s, 3), e=round(e, 3), toks=toks, fx=fx,
                    sfx=sfx_abs, tr=tr, creep=creep / 100, grid=(panel - 1) // 4 + 1))

tl = dict(dur=DUR, scenes=out)
json.dump(tl, open('timeline.json', 'w'), ensure_ascii=False, indent=1)
open('timeline.js', 'w').write('const TL=' + json.dumps(tl, ensure_ascii=False) + ';\nconst ICONS=' + open('icons.json').read() + ';\n')
for sc in out:
    print(f"{sc['i']:2d} p{sc['p'][-6:-4]} {sc['s']:7.2f}-{sc['e']:7.2f} ({sc['e']-sc['s']:4.2f}s) {sc['tr']:7s} " +
          ' '.join(f"{t['t']}@{t['at']:.2f}" for t in sc['toks']))
