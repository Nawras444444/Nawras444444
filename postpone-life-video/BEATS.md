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

## Join test
Checked on full-size join images (`out/joins/`, every frame of each move, 2 before and 4 after). In every join the frame is fully covered at the switch. None leaves an empty or black frame, a snap or a stray element.

| # | at (frame) | kind | what it carries |
|---|---|---|---|
| 1→2 | 165+16 | zoom-through | push into the face becomes the hourglass |
| 2→3 | 352+16 | push left | the hourglass slides out, the man on the cliff slides in |
| 3→4 | 522+18 | match cut | the cliff's sun becomes the sun behind the signposts |
| 4→5 | 725+20 | 30° diagonal band (S1→S2) | the orange band wipes the road into the man at his desk |
| 5→6 | 857+18 | strips | the desk breaks into strips that reveal the cap and jar |
| 6→7 | 1021+10 | whip left | jar to alarm clock, with motion blur |
| 7→8 | 1160+18 | push down | the clock drops away, the man at the rainy window drops in |
| 8→9 | 1317+24 | iris | opens from the window light onto the door at the top of the stairs |
| 9→10 | 1424+18 | split horizontal | the stairs part to show the hourglass |
| 10→11 | 1593+22 | dissolve | the hourglass melts into the upturned face |
| 11→12 | 1668+18 | slit vertical | a light slit opens to show the arch |
| 12→13 | 1788+22 | light sweep (S3→S4) | the arch's sun flares into the memories |
| 13→14 | 1909+20 | iris | opens from the photo onto the broken clock |
| 14→15 | 2014+16 | push left | clock to the man at the window |
| 15→16 | 2133+24 | dissolve | the young man becomes the old man at the mirror |
| 16→17 | 2313+30 | dark fade (S4→S5) | the mirror sinks into the dark, fear rises out of it |
| 17→18 | 2421+16 | zoom-through | fear face to torn paper |
| 18→19 | 2570+20 | diagonal band | torn paper to the maze |
| 19→20 | 2684+18 | slit horizontal | maze to the sprinter's start |
| 20→21 | 2847+24 | iris | opens from the sprinter's hand onto the writing hand (S5→S6) |
| 21→22 | 3051+18 | match cut | the desk lamp's light becomes the sunrise behind the sprout |
| 22→23 | 3129+18 | push up | sprout to the climber |
| 23→24 | 3244+10 | whip right | climber to the creative desk |
| 24→25 | 3439+22 | push up (S6→S7) | the desk rises away, the face lifts into the light |
| 25→26 | 3541+20 | diagonal band | the face to the coffee and notebook |
| 26→27 | 3660+18 | split vertical | the table parts to reveal the man with raised arms |
| 27→28 | 3919+16 | zoom-through | raised arms to the sprout in the jar |
| 28→29 | 4151+30 | golden light (S7→S8) | the jar dissolves into warm gold, then the face with headphones |
| 29→30 | 4286+24 | dissolve | the face to the man sitting at sunset |
| 30→31 | 4374+18 | strips | sunset to the calendar and hourglass |
| 31→32 | 4547+24 | light sweep | the calendar flares into the final open-arms panel |

## Polish: motion pass 1 (measured on the half-size preview)
1. Text plane drift snapped a pixel every 20 frames, which caused 87 pops and most hard starts. Fix: the drifting text gets its own composited layer (`translate3d` plus `will-change`).
2. Join pulses (blur and glow) used `sin`, which starts and stops with a jolt. Fix: `sin²`.
3. The light, golden and dark joins ended B's settle scale linearly, causing dead stops at 60.4, 139.4 and 152.4 s. Fix: the settle uses `outC`.
4. The dark join switched B on at once under 94 % black. Fix: B fades in over 42–58 % under an 86 % shade. The frame is never empty.
5. Dead holds in shots 1, 10, 17, 18, 24 and 27, the longest 19 frames. Fix: every camera curve carries 32–45 % constant drift, and the slowest shots get a wider range.

## Polish: pass 2 (full-size stills)
6. In shot 4 the chevron arrow overlapped «تنتظر». It now runs up the road (y 0.36 → 0.6).
7. Checked legibility over bright areas in shots 6, 10, 18 and 28 at full size. They read cleanly with the type's shadow, so no change was needed.

## Polish: motion pass 2 (measured on the full-size final)
First full-size render: 26 pops, 1 dead stop, 7 hard starts, 11.2 % still. Every remaining pop except two fell inside a join's own move.
8. At 40.6 s (shot 8) and 49.1 s (shot 10), the headline jumped up 80–160 px in one frame when the next row arrived. A line that had not yet entered took no space, so the bottom- and mid-anchored blocks grew on entry. Fix: out of its time, a line stays in the layout but is hidden. Every block now holds its position.
9. The ends of shots 1, 2, 17, 18, 27, 30 and 32 measured still for 18–76 frames. The camera was moving, but by under 1/255 a frame on the smooth upscaled photos. Fix: push, ramp and pull carry 60 % constant drift, so they keep their front-loaded start but no longer stall. Shots 1 and 2 also zoom wider (1.20 and 1.16).
10. Re-measured: still 7.0 %, and every pop is inside a join's own move. Three slow ends remained: shot 24 (92 frames at 111.6 s), shot 6 (22 frames) and shot 29 (18 frames). Fix: shot 24 becomes a push to 1.22, shot 6 a pull from 1.20 and shot 29 a push to 1.15. Faces checked at full size: the shot 29 type sits on the neck.
11. `check` still read shots 24 (88 frames) and 29 (18 frames) as dead holds. Each frame differs from the last by under 1/255, though the run as a whole changes by 29/255: the pushes are slow, smooth and on dark photos. Fix: give each a large-scale light event. Shot 24 gets a warm light sweep across the desk on «بل عندما تقرر ألا تنتظر أكثر». Shot 29 gets a sun glow that grows behind the face and then breathes. The hold at 4815 is the closing lockup, which may rest.
