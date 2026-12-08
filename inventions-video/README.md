# أغبى 10 اختراعات — مشروع موشن جرافيكس (Remotion)

فيديو عمودي 1080×1920، 30fps، H.264، ‏88.5 ثانية، مبني بالكود (Remotion + cinetic kit).

## البنية

| الملف | المحتوى |
|---|---|
| `src/films/main/timeline.ts` | كل التوقيتات (بالفريم) مأخوذة من التعليق الصوتي |
| `src/films/main/lib.tsx` | الألوان، الخطوط (Cairo)، العناوين، الشارات، طبقات الصور، عناصر الموشن (أسهم، موجات، HUD) |
| `src/films/main/scenesA.tsx` | الغلاف + المشاهد 1–5 |
| `src/films/main/scenesB.tsx` | المشاهد 6–10 + الخاتمة/CTA |
| `src/films/main/joins.tsx` | الانتقالات (gust، iris، page، bars، stars، spoon، radial، sound bars) |
| `src/films/main/Film.tsx` | التجميع، الصوت، المؤثرات، ducking للموسيقى |
| `public/img/*.png` | الصور العشر بعد قص الخلفية البيضاء (طبقات شفافة، بلا تعديل على الرسم) |
| `public/vo.wav` | التعليق الصوتي بعد تقليص الوقفات وتسريع خفيف 1.096× |
| `tools/` | سكربتات القص (`cutout.py`) والمؤثرات المُولّدة (`synth_sfx.py`) |

## التعديل

- النصوص: داخل كل مشهد في `TextBlock` (`*كلمة*` = برتقالي، `|` = سطر جديد).
- التوقيت: `timeline.ts`.
- الألوان: `C` في `lib.tsx`.

## التشغيل

```bash
npm install
python3 tools/synth_sfx.py                       # المؤثرات المولّدة -> public/sfx
node scripts/sfx.mjs get mixkit-2384 kenney-rpg-bookflip3 mixkit-1530 mixkit-2857 mixkit-1830 kenney-rpg-cloth1 mixkit-1049 mixkit-2070 kenney-interface-tick_001 mixkit-2585
node scripts/sfx.mjs music incompetech-digital-lemonade
npm run studio                                    # معاينة وتعديل
node scripts/frames.mjs final                     # out/main.mp4
```

الاعتمادات في `CREDITS.md` (الموسيقى CC-BY: يجب ذكرها في وصف الفيديو).
