# Inline every asset into one self-contained HTML player: dist/fractured-context-illusion.html
import base64, json, re, subprocess
from pathlib import Path

R = Path(__file__).resolve().parent.parent
A, V = R / 'assets', R / 'assets' / 'vendor'
D = 67.0
b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()

AR = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'
LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
fonts = ''.join(
    f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(V / f'{fam.lower()}-{sub}-{w}-normal.woff2')}) format('woff2');unicode-range:{rng}}}\n"
    for fam, ws in (('Cairo', (800, 900)), ('Tajawal', (700, 800))) for w in ws for sub, rng in (('arabic', AR), ('latin', LA)))

# caption groups: {c:word} colors a word (v violet, r crimson, g gold); a trailing ~ eats one extra ASR token
GROUPS = [
    ("تخيّل أنني أضعُ أمامك الآن", ""),
    ("{v:رسالةً} {v:واحدةً} من ثلاثةِ أسطرٍ فقط...", ""),
    ("ثم أسلّمها لثلاثةِ أشخاصٍ", ""),
    ("في {v:الغرفةِ} {v:نفسها.}", "L"),
    ("بعد {v:عشرِ} {v:ثوانٍ} بالضبط،", ""),
    ("يرتجفُ الأول ويصرخ:", ""),
    ("هذا {r:تهديدٌ} {r:صريح!}", ""),
    ("يبتسمُ الثاني بهدوءٍ ويهمس:", ""),
    ("إنها {g:صفقةٌ} {g:سرّية} بملايين!", ""),
    ("أما الثالث فيضربُ الطاولة ويعلن:", ""),
    ("هذه {v:إشارةُ} {v:استغاثةٍ} عاجلة!", ""),
    ("نفسُ الحبر، نفسُ الورقة، ونفسُ اللحظة...", "skip"),   # shown as the checklist card
    ("فكيف رأى كلُّ واحدٍ منهم", ""),
    ("{v:عالماً} لا يمتُّ للآخر بصلة؟", "L"),
    ("هنا تكمنُ {v:خدعةُ} {v:الساحر} الحقيقية", ""),
    ("فالعقلُ البشري لا يقرأ ما هو {r:مكتوب،}", ""),
    ("بل يقرأ ما ينتظره!", "skip"),                       # shown on the obsidian card
    ("لم يقم أحدٌ {r:بتزوير} الرسالة،", ""),
    ("بل تمّ {r:قصُّ} {v:زاويةِ} {v:الرؤية} لكلِّ شخصٍ بدقةٍ جراحية", ""),
    ("فملأ دماغُه {v:الفراغَ} بمخاوفه~ وطموحه", ""),
    ("وعندما {g:تُرفعُ} {g:الحواجز}", "L"),
    ("وتُجمعُ القطعُ الثلاث في {g:إطارٍ} {g:واحد...}", ""),
    ("{r:يسقطُ} {v:الوهم} في ثانية،", ""),
    ("وتكتشفُ أنّ {r:أخطرَ} {r:خدعةٍ} في العالم", ""),
    ("هي أن تظنّ أنّ {v:زاويتك} {v:الصغيرة}", ""),
    ("هي {g:الحقيقةُ} {g:الكاملة!}", "skip"),               # shown as the closing quote
]
W = json.load(open(A / 'words.json'))  # [asr_word, start, end]
caps, k = [], 0
for text, mode in GROUPS:
    words = []
    for tok in text.split():
        m = re.fullmatch(r'\{(\w):(.+)\}', tok.rstrip('~'))
        words.append({'w': (m.group(2) if m else tok.rstrip('~')), 'c': m.group(1) if m else '', 't': W[k][1]})
        k += 2 if tok.endswith('~') else 1
    caps.append({'mode': mode, 'words': words})
assert k == len(W), (k, len(W))
for i, g in enumerate(caps):
    g['t0'] = round(g['words'][0]['t'] - 0.06, 3)
    g['t1'] = round(caps[i + 1]['words'][0]['t'] - 0.05, 3) if i + 1 < len(caps) else D

mp3 = A / 'voice.mp3'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(A / 'voice.wav'), '-c:a', 'libmp3lame', '-b:a', '64k', str(mp3)], check=True)

P = json.load(open(A / 'panels.json'))
html = (R / 'src' / 'template.html').read_text()
html = html.replace('/*FONTS*/', fonts).replace('/*GSAP*/', (V / 'gsap.min.js').read_text())
html = html.replace('/*PANELS*/', json.dumps({int(n): [r[:4] for r in v] for n, v in P.items()}))
html = html.replace('/*CAPS*/', json.dumps(caps, ensure_ascii=False))
html = html.replace('__AUDIO__', 'data:audio/mpeg;base64,' + b64(mp3))
for n in range(1, 8):
    html = html.replace(f'__IMG{n}__', 'data:image/jpeg;base64,' + b64(A / f'hd{n}.jpg'))
out = R / 'dist' / 'fractured-context-illusion.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(out, f'{out.stat().st_size / 1e6:.2f} MB')
