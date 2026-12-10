# Beats

## Story
- **Who:** the viewer, seen as the young man at his desk who keeps saying "I'll start when…".
- **Want and cost:** to live fully. Each condition he waits for (money, success, the right time, no problems) pushes life further away. The waiting gets heavier, from clocks and rain to lost memories.
- **Turn (≈47 %, scene 5):** the problem was never the conditions. It was fear of failing.
- **Steps:** start with what you have, then a small beginning, then step by step, then learn, try, grow.
- **Payoff:** living the moment, small joys, a future made today. The opening's question «لماذا نؤجل الحياة؟» comes back answered: «الحياة تحدث الآن».
- In one sentence: he waits for perfect conditions *until* he sees time and memories leaving, *then* names his fear, *so* he starts small with what he has and lives now.

Concept: before and after, because the supplied scenes move from waiting to living. Rejected: "a day" (the panels are not one day), "the number" (no data).

## Devices
- **Signature motif:** thin orange geometry from the photographs' own diagonal bars: a 30° slant, rings, dotted grids, light. It opens the film (ring), returns in joins (diag band, iris ring, strips, split seam) and closes it (warm spread).
- **Opening:** frame 0 already pushing in on shot 1 with an orange ring drawing on, headline arriving word by word.
- **Type:** Alexandria, word-by-word arrivals (rise, blur, scale, flip, drop, track, wipe). Orange keywords get an animated underline. Grid rows let one statement replace the next in place. No plates.
- **Joins (13 kinds, varied, the subject carried):** zoom-through, push, match cut on a shared light point, diagonal 30° band wipe, strips, whip, iris on the subject, split, dissolve, slit, light sweep, dark fade, golden light reveal. The brief's scene joins: S1→S2 diag, S3→S4 light, S4→S5 dark, S6→S7 push-up, S7→S8 golden.
- **Spectacle:** «أبداً» at 210 px (shot 10) and the final lockup «الحياة تحدث الآن».
- **Ending:** the last shot pulls back under a warm spread. The lockup builds word by word, holds about 2 s and fades with the music. No effect on the ending.
- **Library:** none of the motion library's pieces are imported. The film is photograph-led and needs RTL Arabic shaping with per-word timing locked to a VO, so type, camera and joins are built by hand in `Film.tsx` (13 joins, 18 content effects, 5 screen effects).
- **Poster frame:** shot 32 at 159.7 s: the warm final panel with «الحياة تحدث الآن».

## Beats
| # | time (s) | panel | camera | text | effects | join out |
|---|---|---|---|---|---|---|
| 1 | 0.00–5.75 | s1p1 | push 1.02→1.17 | لماذا نؤجل / الحياة؟ | ring, dust | zoom 16f |
| 2 | 5.75–12.00 | s1p2 | push 1→1.1 | كم مرة قلت لنفسك: / سأبدأ... · حتى تتحسن / الظروف؟ | sand, glow | push-left 16f |
| 3 | 12.00–17.70 | s1p3 | soft 1.1→1.12 | ننتظر اللحظة المناسبة... · عندما أجد العمل المناسب · عندما تختفي المشاكل | sweep, dust | match 18f |
| 4 | 17.70–24.50 | s1p4 | push 1→1.16 | لكن / متى تأتي؟ · حياتك تمرّ / بينما أنت تنتظر | arrow | diag 20f |
| 5 | 24.50–28.85 | s2p1 | push 1→1.12 | ننتظر / الاستقرار المالي | screenGlow | strips 18f |
| 6 | 28.85–34.20 | s2p2 | soft 1.06→1 | وننتظر النجاح / والامتلاك · نؤجل السفر واللقاءات | spots, sparkles | whip-left 10f |
| 7 | 34.20–38.95 | s2p3 | soft 1.02→1.09 | وننتظر / الوقت المناسب | clockRing | push-down 18f |
| 8 | 38.95–44.30 | s2p4 | soft 1.07→1.07 | وننتظر / اختفاء المشاكل · كأن الحياة يجب أن تصبح / مثالية أولاً | rain | iris 24f |
| 9 | 44.30–47.75 | s3p1 | log 1→1.2 | لكن الحقيقة · اللحظة / المثالية... | glow, dust | split-h 18f |
| 10 | 47.75–53.45 | s3p2 | push 1→1.13 | قد لا تأتي · أبداً · كلما حققنا شرطاً، / ظهر شرط آخر | sand, glint | dissolve 22f |
| 11 | 53.45–55.90 | s3p3 | soft 1.05→1.12 | كلما / اقتربنا... | unveil, double | slit-v 18f |
| 12 | 55.90–59.95 | s3p4 | log 1→1.32 | ظهر انتظار / جديد | glow | light 22f |
| 13 | 59.95–63.95 | s4p1 | soft 1.1→1.04 | الذكريات لا تنتظر | sweep | iris 20f |
| 14 | 63.95–67.40 | s4p2 | soft 1.05→1.12 | الوقت / لا يعود | glint, shards | push-left 16f |
| 15 | 67.40–71.50 | s4p3 | soft 1.07→1.07 | تمرّ / السنوات... | rain, glow | dissolve 24f |
| 16 | 71.50–77.60 | s4p4 | push 1→1.2 | أمضينا حياتنا / نستعد للحياة · وقد نندم / على ما لم نعشه | glow | dark 30f |
| 17 | 77.60–80.95 | s5p1 | push 1→1.17 | أحياناً / المشكلة ليست الظروف | grow | zoom 16f |
| 18 | 80.95–86.00 | s5p2 | ramp 1→1.24 | بل خوفنا / من الفشل | — | diag 20f |
| 19 | 86.00–89.75 | s5p3 | soft 1.13→1.04 | نخاف / من الخطأ | mapLines | slit-h 18f |
| 20 | 89.75–95.30 | s5p4 | push 1→1.11 | فنختار / الانتظار · لأنه يبدو أكثر أماناً / من المحاولة | glow | iris 24f |
| 21 | 95.30–102.00 | s6p1 | soft 1.03→1.09 | لا تحتاج أن تمتلك / كل شيء · ابدأ بما تملك | glow | match 18f |
| 22 | 102.00–104.60 | s6p2 | log 1.32→1.02 | حتى لو كانت / البداية صغيرة | glow, dust | push-up 18f |
| 23 | 104.60–108.30 | s6p3 | soft 1.09→1.09 | تقدّم / خطوة بخطوة | dust | whip-right 10f |
| 24 | 108.30–115.00 | s6p4 | soft 1→1.12 | تعلّم، حاول، ثم تطوّر · بل عندما تقرر ألا تنتظر أكثر | connect | push-up 22f |
| 25 | 115.00–118.35 | s7p1 | push 1→1.1 | عِش / اللحظة | sweep | diag 20f |
| 26 | 118.35–122.30 | s7p2 | push 1→1.08 | السعادة / في التفاصيل / الصغيرة | steam, pulses | split-v 18f |
| 27 | 122.30–130.90 | s7p3 | pull 1.36→1 | اكتشف، جرّب، / واستمتع · لا تجعل سعادتك / مؤجلة | glow | zoom 16f |
| 28 | 130.90–138.85 | s7p4 | soft 1→1.1 | اصنع مستقبلك / من اليوم · فالحياة لحظات / نعيشها في الطريق | rise, sparkles | golden 30f |
| 29 | 138.85–143.25 | s8p1 | push 1→1.1 | تذكّر دائماً... · لا تنتظر / الحياة | bokeh | dissolve 24f |
| 30 | 143.25–146.10 | s8p2 | pull 1.26→1 | حتى تصبح / مثالية | glow | strips 18f |
| 31 | 146.10–151.95 | s8p3 | push 1→1.08 | كل يوم / فرصة جديدة | pulses, sand | light 24f |
| 32 | 151.95–162.67 | s8p4 | pull 1.42→1 | الحياة تحدث الآن · فالحياة لا تنتظر / أن تتحسن الظروف · عِش بما تملك، / وابدأ من حيث أنت. | warmSpread | end fade |
