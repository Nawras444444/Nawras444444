"""Align captions.txt tokens to whisper word timestamps -> timing.js"""
import json, re, sys, difflib, wave

CAP = 'captions.txt'
WH = sys.argv[1]  # whisper json
AUDIO = 'assets/voice.wav'

HARAKAT = re.compile('[ً-ْٰـ]')
PUNCT = re.compile(r'[«»،؛:!؟?.…,\-\s"]')


def norm(s):
    s = HARAKAT.sub('', s)
    s = PUNCT.sub('', s)
    for a, b in (('أ', 'ا'), ('إ', 'ا'), ('آ', 'ا'), ('ة', 'ه'), ('ى', 'ي'), ('ؤ', 'و'), ('ئ', 'ي'), ('ء', '')):
        s = s.replace(a, b)
    return s


def parse_token(tok):
    typ = 'w'
    if tok.startswith('!') and tok.find('!', 1) > 0:
        j = tok.find('!', 1); typ, inner, rest = 'd', tok[1:j], tok[j + 1:]
    elif tok.startswith('*') and tok.find('*', 1) > 0:
        j = tok.find('*', 1); typ, inner, rest = 'k', tok[1:j], tok[j + 1:]
    elif tok.startswith('{') and '}' in tok:
        j = tok.find('}'); typ, inner, rest = 't', tok[1:j], tok[j + 1:]
    elif tok.startswith('#'):
        typ, inner, rest = 'n', tok[1:], ''
    elif tok.startswith('_'):
        typ, inner, rest = 's', tok[1:], ''
    else:
        inner, rest = tok, ''
    text = HARAKAT.sub('', inner.replace('_', ' ') + rest)
    return {'type': typ, 'text': text}


scenes = []
for line in open(CAP, encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    pages = [[parse_token(t) for t in p.split()] for p in line.split(' | ')]
    scenes.append(pages)
assert len(scenes) == 12, len(scenes)

# script char stream
sc_chars, owners = [], []  # owners: (scene, page, tok)
for si, pages in enumerate(scenes):
    for pi, toks in enumerate(pages):
        for ti, tk in enumerate(toks):
            n = norm(tk['text'])
            tk['span'] = (len(sc_chars), len(sc_chars) + len(n))
            sc_chars.extend(n)
            owners.extend([(si, pi, ti)] * len(n))

# whisper char stream
data = json.load(open(WH, encoding='utf-8'))
wh_chars, wh_t0, wh_t1 = [], [], []
for seg in data['segments']:
    for w in seg.get('words', []):
        n = norm(w['word'])
        if not n:
            continue
        d = (w['end'] - w['start']) / len(n)
        for k, ch in enumerate(n):
            wh_chars.append(ch); wh_t0.append(w['start'] + k * d); wh_t1.append(w['start'] + (k + 1) * d)

sm = difflib.SequenceMatcher(None, ''.join(sc_chars), ''.join(wh_chars), autojunk=False)
T0 = [None] * len(sc_chars); T1 = [None] * len(sc_chars)
matched = 0
for a, b, size in sm.get_matching_blocks():
    for k in range(size):
        T0[a + k] = wh_t0[b + k]; T1[a + k] = wh_t1[b + k]; matched += 1
print(f'matched {matched}/{len(sc_chars)} script chars; whisper chars {len(wh_chars)}')


def fill(arr):
    idx = [i for i, v in enumerate(arr) if v is not None]
    for i in range(len(arr)):
        if arr[i] is None:
            lo = max([j for j in idx if j < i], default=None)
            hi = min([j for j in idx if j > i], default=None)
            if lo is None: arr[i] = arr[hi]
            elif hi is None: arr[i] = arr[lo]
            else: arr[i] = arr[lo] + (arr[hi] - arr[lo]) * (i - lo) / (hi - lo)
fill(T0); fill(T1)

with wave.open(AUDIO) as wf:
    adur = wf.getnframes() / wf.getframerate()
DUR = round(adur + 0.9, 2)

out_pages, scene_t = [], []
for si, pages in enumerate(scenes):
    for pi, toks in enumerate(pages):
        for tk in toks:
            a, b = tk['span']
            tk['t0'] = round(T0[a], 3); tk['t1'] = round(T1[b - 1], 3); del tk['span']
    first = pages[0][0]['t0']
    scene_t.append(0.0 if si == 0 else round(first - 0.12, 3))
scene_t.append(DUR)
for si, pages in enumerate(scenes):
    for pi, toks in enumerate(pages):
        t0 = toks[0]['t0'] - 0.22
        if si == 0 and pi == 0: t0 = 0.15
        out_pages.append({'scene': si, 't0': round(t0, 3), 'tokens': toks})
for i, p in enumerate(out_pages):
    p['t1'] = out_pages[i + 1]['t0'] if i + 1 < len(out_pages) else DUR

for si in range(12):
    toks = [t for p in out_pages if p['scene'] == si for t in p['tokens']]
    print(f'scene {si+1:2d} {scene_t[si]:6.2f}-{scene_t[si+1]:6.2f}  ' + ' '.join(f"{t['text']}[{t['t0']:.2f}]" for t in toks))
open('timing.js', 'w', encoding='utf-8').write('window.TIMING=' + json.dumps({'dur': DUR, 'audio': round(adur, 3), 'scenes': scene_t, 'pages': out_pages}, ensure_ascii=False) + ';\n')
print('DUR', DUR)
