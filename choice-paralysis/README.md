# شلل الاختيار في عصر البث — Motion Graphics (9:16)

فيديو موشن جرافيكس عمودي (1080×1920، 30fps) مبني بالكامل HTML/CSS/GSAP من الدليل الهندسي + الصور الست (24 خانة) + التعليق الصوتي.

| الملف | الوصف |
| --- | --- |
| `choice_paralysis.html` | الملف النهائي المستقل (كل الخطوط والصور والصوت و GSAP مضمّنة). افتحه في المتصفح واضغط تشغيل. |
| `choice_paralysis.mp4` | الفيديو النهائي المُصدَّر مع الصوت + مؤثرات الواجهة. |
| `src/index.html` | المصدر القابل للتعديل (القوالب `@@...@@` تُملأ عند البناء). |
| `assets/panels/` | الخانات الـ 24 مقصوصة بدقة من الشبكات الست بلا حدود سوداء (`1A` … `6D`). |
| `assets/word_timings.json` | توقيت كل كلمة في التعليق الصوتي (Whisper) — مصدر مزامنة النصوص كلمة بكلمة. |
| `assets/voiceover.mp3`, `assets/sfx.wav` | التعليق الصوتي ومسار المؤثرات المولَّد. |

## ملاحظة المدة
التعليق الصوتي المرفق مدته **69.65 ثانية** (وليس 60)، لذا ضُبط الخط الزمني على **71 ثانية** (2130 فريم) وكل المشاهد والانتقالات متزامنة مع الكلام الفعلي.

## البناء والتصدير
```bash
python3 build.py                 # يبني choice_paralysis.html
node render.js stills 5 20 60    # لقطات اختبار في stills/
node render.js frames 30         # كل الفريمات في frames/
python3 sfx.py                   # مسار المؤثرات
ffmpeg -framerate 30 -i frames/f%05d.jpg -i assets/voiceover.mp3 -i assets/sfx.wav \
  -filter_complex "[1:a][2:a]amix=inputs=2:normalize=0[a]" -map 0:v -map "[a]" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest choice_paralysis.mp4
```

## اختصارات المشغّل
`Space` تشغيل/إيقاف · `R` إعادة · `←/→` قفز ثانيتين · زر ♪ لكتم مؤثرات الواجهة.
