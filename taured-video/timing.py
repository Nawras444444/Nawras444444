# Build timeline.js from the real voiceover: 40 shot cuts on line onsets + motion cues on spoken keywords.
# Inputs: 05_voice/vo.wav, 05_voice/vo_words.json (Whisper word timestamps: [word, start, end]).
import json, os, wave
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
F = 1 / 30
HOLD = 0.5  # rule 240: last frame of S40 holds 0.5 s

# First word of each line as heard (Whisper start, seconds). Order = S01..S40.
LINES = [0.0, 7.88, 14.30, 20.0, 25.28, 30.0, 36.06, 42.58, 47.98, 54.42, 60.96, 65.88, 70.56, 75.98,
         80.72, 86.64, 92.44, 96.3, 101.94, 107.18, 112.5, 119.28, 126.4, 129.38, 135.74, 143.42,
         149.88, 156.76, 163.16, 170.0, 176.02, 180.84, 187.38, 191.86, 197.4, 202.16, 207.92, 214.2,
         221.54, 228.24]

# Cue -> Whisper token (as transcribed), optional "+sec" offset; "@+sec" = from line start.
CUES = {
    1:  dict(yurwa='يُروى', flapCity='طوكيو', flapYear='وخمسين', q='تجمد'),
    2:  dict(c1='بدل', c2='حقيبة', c3='وجواز', q='المشكلة'),
    3:  dict(scan='@+0.1', sel='واحد', word='توريد'),
    4:  dict(type='توريد', none='أطلص'),
    5:  dict(grid='خريطة', bubble='أين'),
    6:  dict(ret='بثقة', lens='بقعة', coord='فرنسا'),
    7:  dict(andorra='أندورا', taur='بلدي', k='الف'),
    8:  dict(m1='مجنونا', m2='أنكاذبا+0.35', m3='أغرب'),
    9:  dict(st='أختم', how='فكيف'),
    10: dict(cash='نقود', docs='وأوراق', unk='يعرفها', who='فمن'),
    11: dict(dial='@+0.1', call='بالفندق'),
    12: dict(none='باسمه', strike='شرك'),
    13: dict(cap='غرفة', guards='حارسا'),
    14: dict(ruler='عالية', b1='شرفة', lock='فما'),
    15: dict(plan='فارغة', sec='الجواز', tale='هكذا'),
    16: dict(type='يسأل', split='موازن'),
    17: dict(card='انتظر', stamp='أصلا'),
    18: dict(tl='الكسنا', zero='شيئا', q='فمن'),
    19: dict(b1='الغرائب', b2='وثمانينيات', q='لاخطلقها'),
    20: dict(line='الحقيقي', badge='ببالك'),
    21: dict(head='البرلمان', hl='ضعف', q='فبمن'),
    22: dict(quote='دولة', border='تواريد', q='اين'),
    23: dict(pin='وعاصمتها', name='تمن'),
    24: dict(arc='الجزائرية', q='علاقتها'),
    25: dict(file='الحقيقة', date='اكتوبر', flight='طيبيا'),
    26: dict(cap='أشهر', chk='بشيكات', alert='لاحظ'),
    27: dict(stamp='مزور', name='اسمه', q='حقا'),
    28: dict(scroll='دبلماسي', type='نجوس', none='وجد'),
    29: dict(clip='الرجل', b1='وهمية', b2='لغا'),
    30: dict(c1='طيار', c2='وجاسوس', unc='دول', q='صدقته'),
    31: dict(globe='@+0.1', x='ذكرها', none='أصل'),
    32: dict(verdict='@+0.1', ship='رحل', unk='يعرف'),
    33: dict(type='كيف', slide='محتالا'),
    34: dict(y='9', flip='صارت'),
    35: dict(card='@+0.1', taw='وتواريد', dele='التواريد'),
    36: dict(type='الإنترنت', dele='وأبقى', share='نصديقه'),
    37: dict(st='يسافر', stop='ختم'),
    38: dict(a='@+0.1', b='تحريفا', q='حقيقي'),
    39: dict(slide='@+0.1', map='وتمن'),
    40: dict(vote='تلك', type='ستصدقه', send='اكتب'),
}

w = wave.open(f'{D}/05_voice/vo.wav'); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
DUR = len(x) / sr
hop = sr // 100; n = len(x) // hop
db = 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-6)

def onset(t):
    """Start of a line near Whisper time t. Whisper can be up to ~0.9 s off at line starts (it lands on the
    breath or the previous word's tail), so: find the first sustained loud region (> -30 dB) from t-0.3 s,
    that follows a real silence (<= 0.8 s back, only breath in between, so a previous word's tail is skipped),
    then start at the end of that silence, but never more than 0.25 s before the loud part."""
    a, b = max(90, int((t - 0.3) * 100)), min(n - 10, int((t + 1.2) * 100))
    for i in range(a, b):
        if db[i] <= -30 or (db[i:i + 10] > -30).sum() < 5:
            continue
        j = i
        while j > i - 80 and db[j - 1] <= -30 and not (db[j - 5:j] < -55).all():
            j -= 1
        if (db[j - 5:j] < -55).all():
            return max(j, i - 25) / 100
    return t

words = [(''.join(ch for ch in wd if ch not in '؟?،,.!'), s, e) for wd, s, e in json.load(open(f'{D}/05_voice/vo_words.json'))]

starts = [0.0] + [round(onset(t) - 2 * F, 3) for t in LINES[1:]]
end = DUR + HOLD
shots = []
for i, s in enumerate(starts):
    e = starts[i + 1] if i + 1 < len(starts) else end
    c = {}
    for k, spec in CUES[i + 1].items():
        if spec.startswith('@'):
            c[k] = round(s + float(spec[1:]), 3); continue
        tok, _, off = spec.partition('+')
        hit = next((ws for wd, ws, we in words if wd == tok and ws >= LINES[i] - 0.05), None)
        assert hit is not None and hit < e + 0.5, (i + 1, k, tok)
        c[k] = round(max(s + 2 * F, hit - F) + float(off or 0), 3)
    shots.append(dict(s=round(s, 3), e=round(e, 3), c=c))

json.dump(dict(end=round(end, 3), vo=round(DUR, 3), shots=shots), open(f'{D}/timeline.json', 'w'), ensure_ascii=False, indent=1)
open(f'{D}/timeline.js', 'w').write('window.TL=' + json.dumps(dict(end=round(end, 3), vo=round(DUR, 3), shots=shots), ensure_ascii=False) + ';\n')
for i, sh in enumerate(shots, 1):
    print(f"S{i:02d} {sh['s']:7.2f}-{sh['e']:7.2f} ({sh['e']-sh['s']:.2f}s)", ' '.join(f"{k}=+{v-sh['s']:.2f}" for k, v in sh['c'].items()))
