# en.srt + es.srt (same timing as the burned-in Spanish captions) and transcript.md
import json, textwrap
TL = json.load(open('timeline.json'))
NAMES = {"intro": "Intro", "hook": "1 · Hook", "hidden": "2 · A hidden world", "hearing": "3 · Super hearing", "wall": "4 · Behind the wall",
         "motion": "5 · Motion radar", "night": "6 · Night vision", "hunter": "7 · Hunter mode", "zen": "8 · Zen mode", "vet": "9 · When to worry", "outro": "10 · Takeaway"}
cues = []
for si, s in enumerate(TL['scenes']):
    for ci, c in enumerate(s['clauses']):
        nx = s['clauses'][ci + 1] if ci + 1 < len(s['clauses']) else None
        ns = TL['scenes'][si + 1] if si + 1 < len(TL['scenes']) else None
        cues.append((s['id'], c['s'] - .06, nx['s'] - .06 if nx else min(c['e'] + .7, ns['T'] + .15 if ns else TL['dur']), c['en'], c['es']))
ts = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
for lang, k in (('en', 3), ('es', 4)):
    open(f'{lang}.srt', 'w').write('\n'.join(f"{i + 1}\n{ts(c[1])} --> {ts(c[2])}\n{textwrap.fill(c[k], 42)}\n" for i, c in enumerate(cues)))
mmss = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
md = ["# Why Do Cats Stare Into Space? — 90 s motion-graphics explainer", "",
      "Vertical 1080×1920, 30 fps, 1:30. English voice-over, Spanish on-screen text (titles, labels and burned-in subtitles).", "",
      "| Scene | Time | English voice-over | Spanish translation (on screen) |", "|---|---|---|---|"]
for s in TL['scenes']:
    md.append(f"| {NAMES[s['id']]} | {mmss(s['F'])} | {' '.join(c['en'] for c in s['clauses'])} | {' '.join(c['es'] for c in s['clauses'])} |")
md += ["", "## English transcript", ""] + [' '.join(c['en'] for c in s['clauses']) for s in TL['scenes']]
md += ["", "## Transcripción en español", ""] + [' '.join(c['es'] for c in s['clauses']) for s in TL['scenes']]
md += ["", "## Facts used", "",
       "- Hearing: cats hear up to about 64 kHz (lab tests reach 85 kHz at 70 dB), humans about 20 kHz; 32 muscles per outer ear, ears turn about 180°.",
       "- Vision: cats need about one sixth of the light humans need; the tapetum lucidum reflects light back through the retina.",
       "- Sleep: 12–16 hours a day.",
       "- Vet: disorientation, loud night-time crying (common in senior cats with cognitive dysfunction) and head pressing (a neurological warning sign) need a vet visit.", ""]
open('transcript.md', 'w').write('\n'.join(md))
print(len(cues), 'cues')
