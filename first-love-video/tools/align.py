# Align the script words to the voiceover: whisper word times, snapped to detected pauses.
# usage: python3 align.py vo.wav head.json vo.json > timing.json
#   head.json = whisper on the first 13 s (no prompt), vo.json = whisper on the full file.
import json, re, subprocess, sys
from difflib import SequenceMatcher

# "|" marks a panel cut. Text is the narration from the spec, verbatim.
SCENES = [
 'هل لاحظت أن أول حب | يبقى في ذاكرتك سنوات، | بينما تنسى أشياء حدثت الأسبوع الماضي؟ | الأمر ليس صدفة.',
 'السبب الأول: المشاعر القوية تثبّت الذكرى، | فالدماغ يحفظ ما يشعر أنه مهم. | السبب الثاني: سنوات المراهقة وبداية الشباب | هي سنوات بناء الهوية، والذاكرة تحتفظ بها بتفاصيل أكثر.',
 'السبب الثالث: الأشياء الجديدة تلفت الانتباه، فقد تبرز "الأوائل" في ذهنك. | لكن العلماء ما زالوا يناقشون وزن هذا السبب وحده. | السبب الرابع: كل مرة تروي القصة | أو تستعيدها، تقوّي مسارها في الذاكرة.',
 'السبب الخامس: مع الوقت تخفت المشاعر المؤلمة أسرع من الحلوة، | فتعود الذكرى أنعم مما كانت. | السبب السادس: تشير بعض الأبحاث إلى أن استعادة الذكرى قد تفتح لها | نافذة قصيرة للتحديث، وهذا ما زال موضع نقاش.',
 'الذاكرة لا تعمل | كتسجيل يُعاد تشغيله، | بل تُعاد بناؤها | في كل مرة.',
 'وقد تكون واضحة جدا | وتشعر أنها دقيقة تماما، | لكن الوضوح لا يعني | الدقة دائما.',
 'إن كانت هذه الذكرى ما زالت تثقل عليك، | فالحديث مع مختص نفسي | خطوة مفيدة، | ولا تحتاج إلى حكم قاطع على ماضيك.',
 'أنت لست مطالبا | بتصحيح ذكرياتك | كلها. | يكفي أن تفهم كيف تعمل.',
 'نحن لا نتذكر أول حب فقط، | بل نعيد كتابته | كلما استعدناه.',
]

def norm(w):
    w = re.sub(r'[ً-ْـ"«»،؛:؟.!,]', '', w)
    for a, b in (('أ','ا'),('إ','ا'),('آ','ا'),('ة','ه'),('ى','ي'),('ؤ','و'),('ئ','ي')):
        w = w.replace(a, b)
    return w

wav, head, full = sys.argv[1:4]
W = [w for s in json.load(open(head))['segments'] for w in s['words'] if w['start'] < 12.0]
W += [w for s in json.load(open(full))['segments'] for w in s['words'] if w['start'] >= 12.0]

# speech intervals from silence detection
out = subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','silencedetect=noise=-38dB:d=0.3','-f','null','-'],
                     capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', out).group(3)) + 60 * int(re.search(r'Duration: (\d+):(\d+)', out).group(2))
speech = list(zip([0.0] + se, ss + [dur]))

# script tokens
toks, cuts = [], []
for si, sc in enumerate(SCENES):
    for pi, part in enumerate(sc.split('|')):
        for k, w in enumerate(part.split()):
            toks.append({'w': w, 's': si, 'p': pi})

# DP alignment (match / skip), similarity on normalized letters
n, m = len(toks), len(W)
sim = lambda a, b: SequenceMatcher(None, norm(a), norm(b)).ratio()
INF = 1e9
D = [[INF] * (m + 1) for _ in range(n + 1)]; B = [[None] * (m + 1) for _ in range(n + 1)]
D[0] = [j * 0.7 for j in range(m + 1)]
for i in range(1, n + 1):
    D[i][0] = i * 0.7
    for j in range(1, m + 1):
        c = 1 - sim(toks[i-1]['w'], W[j-1]['word'].strip())
        D[i][j], B[i][j] = min((D[i-1][j-1] + c, 'm'), (D[i-1][j] + 0.7, 'i'), (D[i][j-1] + 0.7, 'j'))
i, j = n, m
while i and j:
    b = B[i][j]
    if b == 'm':
        if sim(toks[i-1]['w'], W[j-1]['word'].strip()) > 0.45:
            toks[i-1]['raw'] = (W[j-1]['start'], W[j-1]['end'])
        i, j = i - 1, j - 1
    elif b == 'i': i -= 1
    else: j -= 1

# snap: map whisper times inside each speech interval onto the interval
def interval(t0, t1):
    mid = (t0 + t1) / 2
    return min(range(len(speech)), key=lambda k: 0 if speech[k][0] <= mid <= speech[k][1] else min(abs(mid - speech[k][0]), abs(mid - speech[k][1])))
groups = {}
for t in toks:
    if 'raw' in t: groups.setdefault(interval(*t['raw']), []).append(t)
for k, g in groups.items():
    a, b = g[0]['raw'][0], g[-1]['raw'][1]; A, Bv = speech[k]
    for t in g:
        t['t'] = A + (t['raw'][0] - a) / max(b - a, 1e-3) * (Bv - A)
        t['e'] = A + (t['raw'][1] - a) / max(b - a, 1e-3) * (Bv - A)
# whisper hallucinated after "الأوائل": hand-set from the waveform (pause starts 30.89)
FIX = {('في', 2): (30.36, 30.5), ('ذهنك.', 2): (30.5, 30.89)}
for t in toks:
    if (t['w'], t['s']) in FIX: t['t'], t['e'] = FIX.pop((t['w'], t['s']))  # first occurrence only
# interpolate unmatched words by letter count
for idx, t in enumerate(toks):
    if 't' in t: continue
    L = next(k for k in range(idx, -1, -1) if 't' in toks[k]); R = next((k for k in range(idx, n) if 't' in toks[k]), None)
    t0 = toks[L]['e']; t1 = toks[R]['t'] if R is not None else dur
    span = toks[L+1:R if R is not None else n]; tot = sum(len(x['w']) for x in span); acc = sum(len(x['w']) for x in toks[L+1:idx])
    t['t'] = t0 + (t1 - t0) * acc / tot; t['e'] = t0 + (t1 - t0) * (acc + len(t['w'])) / tot

print(json.dumps({'dur': round(dur, 2), 'scenes': [
    [[t['w'], round(t['t'], 2), t['p']] for t in toks if t['s'] == si] + [round(max(t['e'] for t in toks if t['s'] == si), 2)]
    for si in range(len(SCENES))]}, ensure_ascii=False))
