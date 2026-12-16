# Builds timeline.json: 48 shot cuts + captions synced to the VO word timestamps (src/asr.json).
# VO gets two inserted pauses: a breath for shot 28, and a music interlude for shots 32-40
# (the recorded VO has no lines for those shots).
import json, re

A, GA = 113.62, 1.6            # pause after "حراً تماماً"
B = 123.82                     # interlude after "وسط الزحام"
IL = [1.8] + [1.55] * 8        # durations of shots 32..40
SRC = {1: 0, 2: 4.4, 3: 8.7, 4: 15.1, 5: 19.15, 6: 23.2, 7: 28.8, 8: 32.85, 9: 37.3, 10: 41.3,
       11: 46.9, 12: 52.6, 13: 58.0, 14: 63.1, 15: 68.0, 16: 71.0, 17: 75.0, 18: 80.7, 19: 84.6,
       20: 87.6, 21: 92.9, 22: 96.95, 23: 98.6, 24: 102.4, 25: 107.1, 26: 108.9, 27: 111.1,
       28: 113.25, 29: 113.8, 30: 117.75, 31: 121.6, 32: 123.62, 41: 123.9, 42: 130.15, 43: 131.5, 44: 133.9}
VO_END = 135.88
GB = (SRC[32] + GA + sum(IL)) - (SRC[41] + GA)   # so shot 41 starts right after the interlude

def m(t):  # source VO time -> video time
    return t if t < A else t + GA if t < B else t + GA + GB

shot = {k: m(v) for k, v in SRC.items()}
for i, d in enumerate(IL[:-1]):
    shot[33 + i] = shot[32 + i] + d
shot[45] = m(VO_END) + 0.5
for k in (46, 47, 48):
    shot[k] = shot[k - 1] + 2.5
END = shot[48] + 2.5

# captions: (time, markup, base style, opts). time: float = src VO time, 'sN' = start of shot N.
# markup: *gold*  ~cyan~  ^coral^  _underline_  #digits (Montserrat, cyan)#
C = [
    (0.0, 'مدينة لم تزرها في حياتك *أبداً*', 's', {}),
    (4.58, 'لا تعرف فيه أحداً', 's', {}),
    (8.92, '*طمأنينة غريبة*', 'p', {}),
    (12.08, 'كأنك هنا منذ سنوات', 's', {}),
    (15.38, 'لا يحدث في الأماكن الفاخرة فقط', 's', {}),
    (19.30, 'في شارع بسيط أو محطة عابرة', 's', {'y': 990}),
    (23.52, '*كيف يثق عقلك بمكان جديد؟*', 'p', {}),
    (29.24, 'لا يتعرف على _المكان_ نفسه', 's', {}),
    (33.00, 'يلتقط #3# إشارات خفية', 's', {}),
    (37.52, 'الإشارة الأولى: *جهاز الإنذار*', 'p', {}),
    (41.44, 'يبحث عقلك عن أي تهديد', 's', {}),
    (47.14, '~ينطفئ الإنذار فجأة~', 'p', {}),
    (52.86, 'يترجمه جسدك إلى *راحة عميقة*', 's', {}),
    (58.38, '*لماذا تشعر أنك تعرف المكان؟*', 'p', {}),
    (63.32, 'الإشارة الثانية: *خدعة الذاكرة*', 'p', {}),
    (68.22, 'لا يخزّن الأماكن كصور كاملة', 's', {}),
    (72.2, '*روائح* • *أصوات* • *زوايا ضوء*', 'p', {'reveal': 1}),
    (75.18, 'رائحة قهوة مع ضوء غروب', 's', {}),
    (79.50, 'يشبه ذكرى قديمة...', 's', {}),
    (80.84, '*أنت في بيتك*', 'p', {'size': 108}),
    (84.80, 'رغم أنك نسيت الذكرى أصلاً', 's', {}),
    (87.80, '~الإشارة الثالثة: السر الأعمق~', 'p', {'y': 1600}),
    (93.14, 'في مدينتك... كل شارع يذكّرك بمسؤولياتك', 's', {}),
    (97.06, '^ومن ينتظرك غداً^', 'p', {}),
    (98.86, '*لا أحد يعرف* اسمك ولا ماضيك', 's', {}),
    (102.52, '*تسقط كل التوقعات في لحظة*', 'p', {}),
    (107.30, 'وتكتشف لأول مرة...', 's', {}),
    (109.00, '~كيف يبدو صوتك الحقيقي~', 'p', {}),
    (111.22, '*عندما تكون حراً تماماً*', 'p', {}),
    ('s28', '', 's', {}),
    (113.94, 'لا تمنحنا راحة من الخارج', 's', {}),
    (117.90, '*النسخة الهادئة* من أنفسنا', 's', {}),
    (121.74, 'التي ضاعت وسط الزحام', 's', {'y': 1640, 'size': 52}),
    ('s32', '*بلا أقنعة... بلا ضجيج*', 'p', {}),
    ('s33', 'هذا الانسجام المفاجئ', 's', {}),
    ('s34', '*بوصلة داخلية تخبرك...*', 'p', {}),
    ('s35', 'هذا الإيقاع هو ما تحتاجه فعلاً', 's', {}),
    ('s36', '*رسالة من داخلك*', 'p', {}),
    ('s37', '~الانتماء لا يُقاس بالسنوات~', 'p', {}),
    ('s38', 'التي قضيتها في عنوان معين', 's', {}),
    ('s39', '*تحمل وطنك في داخلك*', 'p', {'y': 1660}),
    ('s40', '', 's', {}),
    (124.04, 'إذا شعرت أنك تنتمي إليه فوراً...', 's', {}),
    (130.30, '*فلا تستغرب...*', 'p', {}),
    (131.68, 'لم تجد مكاناً جديداً...', 's', {}),
    (134.08, '*بل وجدت نفسك أخيراً*', 'p', {'size': 104, 'y': 1660, 'fadeout': 1.0}),
    ('s46', 'أي مدينة زرتها وشعرت فيها بهذا الشعور؟', 's', {'y': 900, 'size': 66, 'hold': 1}),
    ('s47', '*اكتب اسمها في التعليقات*', 'p', {'y': 1090, 'size': 60, 'hold': 1}),
]

words = [w for s in json.load(open('src/asr.json')) for w in s['words']]

def norm(w):
    w = re.sub(r'[ً-ْـ.,،؟?:!…•"\s]', '', w)
    w = re.sub('[أإآ]', 'ا', w).replace('ة', 'ه').replace('ى', 'ي')
    if len(w) > 3 and w[0] in 'وفب': w = w[1:]
    if len(w) > 4 and w.startswith('ال'): w = w[2:]
    return w

def spoken(word, t0, t1):  # time a caption word is spoken (src), or None
    n = norm(word)
    for w in words:
        if t0 - 0.2 <= w['start'] <= t1:
            k = norm(w['word'])
            if n and k and (n[:4] == k[:4] or min(len(n), len(k)) >= 3 and (n in k or k in n)):
                return w['start']
    return None

def parse(markup):  # -> list of words {t: text, c: color key, u: underline, n: numeric, hl: highlighted}
    out = []
    for m_ in re.finditer(r'([*~^_#])(.+?)\1|([^*~^_#]+)', markup):
        mark, inner, plain = m_.group(1), m_.group(2), m_.group(3)
        for w in (inner or plain).split():
            out.append({'t': w, 'c': {'*': 'gold', '~': 'cyan', '^': 'coral', '#': 'cyan'}.get(mark, 'white'),
                        'u': mark == '_', 'n': mark == '#', 'hl': mark in ('*', '~', '^', '#')})
    return out

def tt(t):
    return shot[int(t[1:])] if isinstance(t, str) else m(t)

caps = []
for i, (t, mk, base, o) in enumerate(C):
    start = tt(t)
    nxt = tt(C[i + 1][0]) if i + 1 < len(C) else END
    end = END if o.get('hold') else nxt + o.get('fadeout', 0)
    if not mk:
        continue
    ws = parse(mk)
    src_t0 = t if isinstance(t, float) else None
    src_t1 = C[i + 1][0] if src_t0 is not None and isinstance(C[i + 1][0], float) else (src_t0 or 0) + 4
    for w in ws:  # keyword turns coloured when spoken; reveal words appear when spoken
        s = spoken(w['t'], src_t0, src_t1) if src_t0 is not None and (w['hl'] or o.get('reveal')) else None
        w['at'] = round(max(m(s), start) if s is not None else start, 3)
    caps.append({'start': round(start, 3), 'end': round(end, 3), 'base': base, 'w': ws, **o})

shots = [{'img': f'shots/s{k:02d}.jpg', 'start': round(shot[k], 3),
          'end': round(shot[k + 1] if k < 48 else END, 3), 'zoom': k % 2 == 0} for k in range(1, 49)]
DISSOLVE = {33: 4, 41: 4, 45: 6, 46: 12, 47: 12, 48: 12}   # frames, at 60 fps
for k, f in DISSOLVE.items():
    shots[k - 1]['dissolve'] = f
FX = {5: 'pin', 10: 'scan', 27: 'sweep', 34: 'glint', 39: 'lantern'}
for k, f in FX.items():
    shots[k - 1]['fx'] = f
pulses = [shot[k] for k in (5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45)]   # loop cuts: sub-bass

tl = {'end': round(END, 3), 'shots': shots, 'caps': caps, 'pulses': pulses, 'neural': shot[6] + 0.9,
      'vo': {'A': A, 'GA': GA, 'B': B, 'GB': round(GB, 3), 'interlude': [shot[32], shot[41]]}}
json.dump(tl, open('timeline.json', 'w'), ensure_ascii=False, indent=1)

# self-check: cuts strictly increase, every caption keyword got a time inside its caption
assert all(a['start'] < a['end'] for a in shots) and all(shots[i]['end'] == shots[i + 1]['start'] for i in range(47))
for c in caps:
    assert all(c['start'] <= w['at'] < c['end'] for w in c['w']), c
print(f'end {END:.2f}s  interlude {shot[32]:.2f}-{shot[41]:.2f}  GB {GB:.2f}')
for c in caps:
    late = [(w['t'], round(w['at'] - c['start'], 2)) for w in c['w'] if w['at'] > c['start']]
    if late: print(f"{c['start']:7.2f}", late)
