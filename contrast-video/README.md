# قوة التباين — الموضوع 18

فيديو عمودي 1080×1920، 30fps، 95.3 ثانية. 8 مشاهد، وكل مشهد لوحة 2×2 تُقسَّم إلى 4 أرباع يأخذ كل منها الشاشة كاملة بالتتابع Q1→Q2→Q3→Q4. التعليق الصوتي هو المرجع للطول، ولا موسيقى في الفيديو: مؤثرات UI/ASMR فقط.

| الملف | المحتوى |
|---|---|
| `boards/S01–S08.jpg` | لوحات المصدر 2×2 (الصورة 8 هي المشهد 1، والصورة 1 هي المشهد 8) |
| `assets/S0n-Qm.jpg` | الأرباع بعد التكبير ×4 (Real-ESRGAN general v3)، بمقاس 1188×2112 |
| `index.html` | الخط الزمني كاملاً: Ken Burns، الانتقالات الداخلية والخارجية، النصوص العربية، الحبيبات، والفينييت |
| `src/prep.py` | تقسيم اللوحات وتكبيرها |
| `src/audio.py` | الصوت مضبوط على ‎-14 LUFS، والمؤثرات مركّبة ومخفّضة تحت الصوت |
| `src/render.js` | صور ثابتة للمعاينة، تصدير الأحداث، والتصدير إطاراً بإطار إلى H.264 |

```
python3 src/prep.py realesr-general-x4v3.pth boards assets
node src/render.js events build/events.json
python3 src/audio.py voice.wav build/events.json build/mix.wav
node src/render.js video build/contrast_master_20M.mp4 build/mix.wav 20M
node src/render.js stills 12.5 40 93   # معاينة
```
