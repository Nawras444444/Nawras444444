# SHIFT 2030 — shot list synced to the voiceover (src/vo.wav, word times from Whisper).
# Each shot = one quarter taking the full screen. Run: python3 timeline.py  (writes timeline.js)
# Colors: P plum, I ivory, L lime, C coral, G charcoal, M mauve.
# h1: list of lines [text, color, (box color), (extra delay s)]; h2: [text, bar color]; h3: text.
# t = transition start, tx = H1 slam time (absolute). zone top/bottom, or space 'img' + x/y in quarter px.
import json

DUR = 80.0
VO_OFFSET = 0.0

S = []


def shot(img, t, tr, z=(1.04, 1.1), f=(.5, .5), **text):
    S.append(dict(img=img, t=t, tr=tr, z=list(z), f=list(f), text=text or None))


# ── Scene 1 · 2030 shock ────────────────────────────────────────────────
shot('s1q1', 0.0, 'none', (1.34, 1.06), (.5, .5), tx=.45, zone='bottom',
     h2=['الموعد قادم', 'C'], h3='بحلول 2030 الوظائف تتغير')
shot('s1q2', 2.05, 'slide', (1.55, 1.42), (.3, .42, .36, .46), tx=2.3, zone='bottom',
     h1=[['ليست المعلومة', 'I']], h2=['الفارق الحقيقي', 'C'], h3='يملكها الجميع')
shot('s1q2', 6.0, 'dissolve', (1.32, 1.1), (.74, .5, .64, .5), tx=6.3, zone='top',
     h1=[['1%', 'L']], h2=['يخرج من الصف', 'I'], h3='قرار اليوم')
shot('s1q3', 10.25, 'pill', (1.06, 1.12), (.5, .5), tx=10.95, zone='bottom', theme='light',
     h1=[['5 تنقرض', 'C'], ['5 تنفجر', 'L', 'P', .75]], h3='كبسولات المصير')
shot('s1q4', 12.0, 'split', (1.2, 1.05), (.45, .55), tx=12.3, zone='top', align='left', scrim=False,
     h2=['خريطة مهن 2030', 'L'], h3='ابدأ التحول')
# ── Scene 2 · extinct 01 & 02 ───────────────────────────────────────────
shot('s2q1', 12.8, 'match', (1.14, 1.04), tx=13.05, zone='bottom',
     h1=[['01', 'I']], h2=['إدخال البيانات', 'C'], h3='أوراق بلا نهاية')
shot('s2q2', 14.1, 'slide', (1.04, 1.1), tx=14.35, zone='top',
     h1=[['الروتين', 'C']], h2=['يدخل الآلة', 'I'], h3='مهام تتلاشى')
shot('s2q4', 15.25, 'split', (1.08, 1.0), (.5, .3, .5, .5), tx=15.5, space='img', x=990, y=1010,
     theme='light', scrim=False, h2=['المهام الروتينية', 'C'], h3='تختفي بحلول 2030')
shot('s2q3', 16.6, 'pill', (1.42, 1.3), (.5, .45), tx=16.85, zone='bottom',
     h1=[['02', 'I']], h2=['دعم العملاء', 'C'], h3='الأساسي')
shot('s2q3', 18.7, 'dissolve', (1.12, 1.04), tx=18.95, zone='top',
     h1=[['رد فوري', 'L']], h2=['الدعم الآلي', 'I'], h3='بلا انتظار')
# ── Scene 3 · extinct 03 & 04 ───────────────────────────────────────────
shot('s3q1', 20.75, 'diag', (1.05, 1.12), (.45, .55), tx=21.0, zone='top',
     h1=[['03', 'I']], h2=['الترجمة الحرفية', 'C'], h3='ورق يذوب')
shot('s3q2', 22.2, 'slide', (1.04, 1.1), tx=22.45, zone='top',
     h1=[['100 لغة', 'L']], h2=['ترجمة لحظية', 'I'], h3='فورية')
shot('s3q3', 23.95, 'pill', (1.06, 1.12), (.5, .5), tx=24.2, zone='top',
     h1=[['04', 'I']], h2=['المحاسبة اليدوية', 'C'], h3='دفاتر تُطوى')
shot('s3q3', 26.35, 'dissolve', (1.6, 1.45), (.6, .4), tx=26.6, zone='bottom',
     h1=[['تدقيق آلي', 'I']], h2=['خوارزمية فورية', 'L'], h3='بلا تدخل بشري')
shot('s3q4', 29.0, 'split', (1.08, 1.03), tx=29.35, space='img', x=540, y=900, align='center',
     theme='light', scrim=False, h1=[['صفر', 'P'], ['أخطاء', 'C']], h3='انتهى عصر الورق')
# ── Scene 4 · extinct 05 ────────────────────────────────────────────────
shot('s4q1', 30.65, 'shutter', (1.04, 1.1), (.5, .45), tx=31.45, zone='bottom', theme='light',
     h1=[['05', 'I']], h2=['التنسيق الإداري', 'C'], h3='مكتب بلا بشر')
shot('s4q2', 33.4, 'slide', (1.1, 1.02), tx=33.65, zone='top',
     h1=[['جدولة ذاتية', 'L']], h2=['تقويم يعمل وحده', 'I'], h3='بلا موظفين')
shot('s4q3', 35.85, 'pill', (1.04, 1.16), (.5, .45), tx=36.9, zone='top',
     h1=[['ممر فارغ', 'I']], h2=['تفرغ تدريجياً', 'C'], h3='الواقع الجديد')
shot('s4q4', 37.5, 'split', (1.2, 1.06), tx=37.75, zone='bottom', theme='light', scrim=False,
     h2=['بحلول 2030', 'P'], h3='لا رجوع')
# ── Scene 5 · the turning point ─────────────────────────────────────────
shot('s5q1', 38.45, 'invert', (1.1, 1.03), tx=38.9, zone='bottom', theme='light',
     h1=[['التحول', 'L']], h2=['يبدأ الآن', 'I'], h3='في المقابل')
shot('s5q2', 39.3, 'slide', (1.04, 1.1), tx=39.5, zone='top', h1=[['انطلق', 'I']])
shot('s5q3', 40.0, 'pill', (1.04, 1.1), tx=40.15, zone='bottom', theme='light',
     h1=[['5 مهن', 'P']], h2=['تنفجر بقوة', 'L'], h3='جاهزة الآن', t2=40.75)
shot('s5q4', 41.3, 'split', (1.16, 1.04), (.45, .5))
# ── Scene 6 · exploding +1 & +2 ─────────────────────────────────────────
shot('s6q1', 42.45, 'capsule', (1.04, 1.1), (.5, .45), tx=42.65, zone='bottom',
     h1=[['+1', 'I']], h2=['قائد الذكاء الاصطناعي', 'L'], h3='ومهندسه')
shot('s6q2', 45.05, 'slide', (1.04, 1.1), tx=45.25, zone='bottom',
     h1=[['+2', 'L']], h2=['مصمم التجربة البشرية', 'I'], h3='تقنية تلامس القلب')
shot('s6q3', 47.2, 'pill', (1.05, 1.12), (.55, .4), tx=48.3, zone='bottom',
     h1=[['تعاطف', 'I']], h2=['ميزتك البشرية', 'C'], h3='لا تُبرمج')
shot('s6q4', 48.75, 'split', (1.2, 1.05), (.5, .45), tx=48.95, zone='top', theme='light', scrim=False,
     h2=['وظائف الغد', 'L'], h3='الأكثر طلباً')
# ── Scene 7 · exploding +3 & +4 ─────────────────────────────────────────
shot('s7q1', 49.55, 'glass', (1.04, 1.12), tx=49.8, zone='top',
     h1=[['+3', 'L']], h2=['الصحة الرقمية', 'I'], h3='وقاية أذكى')
shot('s7q3', 50.85, 'slide', (1.04, 1.1), (.5, .4), tx=51.0, zone='bottom',
     h1=[['استباقي', 'L']], h2=['طب الوقاية', 'I'], h3='عمر أطول')
shot('s7q2', 52.35, 'pill', (1.04, 1.1), tx=52.5, zone='top',
     h1=[['+4', 'I']], h2=['الأمن السيبراني', 'L'], h3='درع الحضارة الرقمية')
shot('s7q4', 55.0, 'split', (1.16, 1.04), (.5, .45))
# ── Scene 8 · exploding +5 + finale ─────────────────────────────────────
shot('s8q1', 56.55, 'tilt', (1.04, 1.1), tx=57.7, zone='bottom',
     h1=[['+5', 'I']], h2=['القائد الإبداعي', 'L'], h3='وصانع القصص', t3=59.1)
shot('s8q2', 60.25, 'slide', (1.04, 1.08), tx=60.5, zone='bottom',
     h1=[['بصمة', 'L']], h2=['لا تصنعها الآلة', 'I'], h3='الآلة تصنع الصورة فقط')
shot('s8q2', 62.05, 'dissolve', (1.75, 1.6), (.6, .3), tx=62.55, zone='bottom',
     h1=[['روح القصة', 'I']], h2=['ضوء لا تملكه الآلة', 'C'], h3='إنسان أولاً')
# recap montage: the rule + three human edges
shot('s1q1', 65.9, 'mask18', (1.22, 1.1), tx=66.3, zone='top', h1=[['القاعدة', 'I']], h2=['حاسمة', 'C'])
shot('s4q2', 67.55, 'mask18', (1.1, 1.22), tx=67.75, zone='top', h1=[['لا تنافس', 'C']], h2=['الآلة في السرعة', 'I'])
shot('s5q2', 69.45, 'mask18', (1.08, 1.16), tx=69.7, zone='top', h1=[['امتلك', 'L']], h2=['ما لا تملكه', 'I'])
shot('s8q1', 71.3, 'mask18', (1.38, 1.48), (.62, .26), tx=71.5, zone='bottom', h1=[['الإبداع', 'I']])
shot('s6q3', 72.25, 'mask18', (1.3, 1.4), (.6, .35), tx=72.45, zone='bottom', h1=[['التعاطف', 'L']])
shot('s1q2', 73.2, 'mask18', (1.55, 1.65), (.76, .45), tx=73.4, zone='top', h1=[['القرار', 'C']])
shot('s8q3', 74.45, 'pill', (1.04, 1.1), tx=74.75, zone='bottom', cta=True,
     h1=[['احفظ الفيديو', 'C']], h2=['خريطة 2030', 'I'], h3='جاهزة لك')
shot('s8q4', 75.55, 'split', (1.1, 1.03), (.55, .5), tx=75.85, space='img', x=985, y=700,
     theme='light', scrim=False, h1=[['تكيّف', 'P'], ['أو تتلاشى', 'C']], h2=['القرار قرارك', 'L'], h3='ابدأ اليوم')

END = 78.35  # collapse + fade starts; end card after

TRD = dict(none=0, slide=.4, dissolve=.35, pill=.4, split=.6, match=.45, diag=.45, shutter=.5,
           invert=.5, capsule=.45, glass=.45, tilt=.5, mask18=.3)

if __name__ == '__main__':
    open('timeline.js', 'w').write('window.TL=' + json.dumps(
        dict(dur=DUR, end=END, trd=TRD, shots=S), ensure_ascii=False) + ';\n')
    print(len(S), 'shots')
