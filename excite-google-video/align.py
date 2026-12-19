# Align the 32 script lines to whisper word timestamps -> assets/timeline.json
import json, re
from difflib import SequenceMatcher
D = json.load(open('assets/words.json'))['words']
L = json.load(open('assets/lines.json'))

def norm(w):
    w = re.sub(r'[\u064B-\u0652\u0640]', '', w)            # harakat, tatweel
    w = re.sub(r'[إأآا]', 'ا', w).replace('ة', 'ه').replace('ى', 'ي')
    return re.sub(r'[^\w]', '', w).lower()

S = [(li, w) for li, l in enumerate(L) for w in l['ar'].split() if norm(w)]
a, b = [norm(w) for _, w in S], [norm(x['w']) for x in D]
sim = lambda x, y: SequenceMatcher(None, x, y).ratio()
# Needleman-Wunsch on token similarity
n, m, G = len(a), len(b), -0.4
dp = [[0.0] * (m + 1) for _ in range(n + 1)]; bt = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1): dp[i][0], bt[i][0] = i * G, 1
for j in range(1, m + 1): dp[0][j], bt[0][j] = j * G, 2
for i in range(1, n + 1):
    for j in range(1, m + 1):
        s = sim(a[i - 1], b[j - 1]); s = s * 2 - 1 if s > 0.5 else -1
        dp[i][j], bt[i][j] = max((dp[i - 1][j - 1] + s, 0), (dp[i - 1][j] + G, 1), (dp[i][j - 1] + G, 2))
i, j, M = n, m, {}
while i or j:
    k = bt[i][j]
    if k == 0:
        if sim(a[i - 1], b[j - 1]) > 0.5: M[i - 1] = j - 1
        i, j = i - 1, j - 1
    elif k == 1: i -= 1
    else: j -= 1
# time per script word: matched -> whisper word; runs of unmatched -> spread over the unmatched whisper span
T = [None] * n
for i, j in M.items(): T[i] = (D[j]['s'], D[j]['e'])
i = 0
while i < n:
    if T[i]: i += 1; continue
    k = i
    while k < n and not T[k]: k += 1
    pj = M.get(i - 1, -1); nj = M.get(k, len(D))
    s0 = D[pj]['e'] if pj >= 0 else 0.0
    s1 = D[nj]['s'] if nj < len(D) else D[-1]['e']
    if nj - pj > 1: s0, s1 = D[pj + 1]['s'], D[nj - 1]['e']  # unmatched whisper tokens (numbers etc.) carry the time
    for q in range(i, k): T[q] = (s0 + (s1 - s0) * (q - i) / (k - i), s0 + (s1 - s0) * (q - i + 1) / (k - i))
    i = k
out = []
for li, l in enumerate(L):
    ws = [(S[q][1], T[q]) for q in range(n) if S[q][0] == li]
    out.append({'id': l['id'], 'start': round(ws[0][1][0], 2), 'words': [{'w': w, 's': round(t[0], 2), 'e': round(t[1], 2)} for w, t in ws]})
for k in range(len(out)):  # a line starts where its first word starts; it ends where the next line starts
    out[k]['end'] = out[k + 1]['start'] if k + 1 < len(out) else round(out[k]['words'][-1]['e'], 2)
json.dump({'lines': out, 'voiceEnd': out[-1]['end']}, open('assets/timeline.json', 'w'), ensure_ascii=False)
print('matched %d/%d' % (len(M), n))
for o in out: print(o['id'], o['start'], o['end'], round(o['end'] - o['start'], 2), o['words'][0]['w'], o['words'][-1]['w'])

# --- snap to real speech onsets: whisper tends to start a word at the end of the previous one, absorbing pauses
def silences(f): return [(float(e) - float(d), float(e)) for e, d in (l.split() for l in open(f))]
SIL, FINE = silences('assets/silences.txt'), silences('assets/silences_fine.txt')
TL = json.load(open('assets/timeline.json'))
for l in TL['lines']:
    for w in l['words']:  # a pause inside a word's span means the word starts after it
        lead = [e for s, e in FINE if s <= w['s'] + 0.15 and w['s'] < e <= w['e'] - 0.05]  # leading pause only
        if lead: w['s'] = round(min(lead), 2)
    if l['id'] != 'S01':
        c = [e for s, e in SIL if -0.6 <= e - l['start'] <= 0.9] or [e for s, e in FINE if -0.6 <= e - l['start'] <= 0.9]
        if c: l['start'] = round(min(c, key=lambda e: abs(e - l['start'])), 2)
        l['words'][0]['s'] = max(l['words'][0]['s'], l['start'])
for k, l in enumerate(TL['lines']):
    l['end'] = TL['lines'][k + 1]['start'] if k + 1 < len(TL['lines']) else round(l['words'][-1]['e'], 2)
TL['voiceEnd'] = TL['lines'][-1]['end']
json.dump(TL, open('assets/timeline.json', 'w'), ensure_ascii=False)
print('snapped:', [(l['id'], l['start']) for l in TL['lines']])
