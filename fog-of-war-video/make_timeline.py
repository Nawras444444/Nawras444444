"""Build timeline.json: VO word timings (whisper, snapped out of pauses), caption chunks, panel cuts."""
import json, re, subprocess, sys

VO = sys.argv[1] if len(sys.argv) > 1 else 'assets/voiceover.wav'
DUR = 75.5

SCRIPT = ('في الحروب، هناك ظاهرة تُسمّى "الضباب الحربي"؛ لحظةٌ تنعدم فيها الرؤية، وتتضارب فيها المعلومات، '
          'فلا أحد يعرف على وجه اليقين ما الذي ينتظره خلف التل القادم. وأنت تعيش هذا الضباب كل يوم! '
          'تؤجل إطلاق مشروعك، أو تغيير مسارك، لأنك تنتظر امتلاك مئة بالمئة من المعلومات والضمانات... '
          'فتقع في فخ "شلل التحليل" وتتجمّد في مكانك بينما يمر الوقت! '
          'لكن أعظم القادة في التاريخ يعملون بقاعدةٍ واحدة: قاعدة الستين بالمئة! '
          'فإذا انتظرت حتى تملك كل الإجابات، فستكون قد تأخرت بالفعل؛ أما إذا تحركت بمجرد أن تملك ستين بالمئة فقط من الصورة، '
          'فإن خطوتك الأولى نفسها هي التي ستبدّد الضباب وتكشف لك الأربعين بالمئة المتبقية. '
          'لا يمكنك توجيه سفينةٍ واقفة في الميناء؛ تحرّك الآن، وصحّح مسارك وأنت في الطريق... '
          'لأن الوضوح لا يسبق الشجاعة، بل يأتي دائماً بعدها!').split()

# caption chunks: (first word, last word, keyword indices, panel index)
CHUNKS = [(0,4,[1],0),(5,6,[5,6],0),(7,10,[10],1),(11,13,[13],2),(14,19,[19],3),(20,25,[24,25],4),
          (26,31,[29],5),(32,37,[34],6),(38,42,[41,42],7),(43,45,[45],8),(46,50,[49,50],9),
          (51,53,[51],10),(54,56,[56],10),(57,61,[58,59],11),(62,64,[64],12),(65,67,[66,67],13),
          (68,73,[73],14),(74,77,[76],14),(78,81,[80],15),(82,88,[84,85],16),(89,92,[90,91],17),
          (93,96,[95,96],18),(97,101,[99,100],19),(102,108,[105,106],20),(109,110,[109,110],21),
          (111,112,[111,112],22),(113,115,[115],23),(116,117,[117],24),(118,120,[120],25),
          (121,122,[122],26),(123,124,[123,124],27)]

# panels in play order: (image, slot 1=TL 2=TR 3=BL 4=BR, start, transition in)
PANELS = [(1,1,0.00,'open'),(1,2,5.00,'cut'),(1,3,7.00,'cut'),(3,1,9.25,'tear'),(2,4,11.50,'slide'),
          (1,4,15.40,'tear'),(2,1,19.15,'diag'),(2,2,22.28,'cut'),(2,3,25.66,'diag'),(3,2,27.44,'tear'),
          (3,3,30.28,'cut'),(4,1,34.10,'flare'),(4,3,37.20,'cut'),(4,2,39.52,'flare'),(3,4,41.98,'tear'),
          (4,4,46.82,'diag'),(5,2,49.52,'tear'),(5,1,52.52,'cut'),(6,4,54.76,'slide'),(5,3,56.40,'cut'),
          (6,3,59.90,'tear'),(6,1,63.76,'cut'),(6,2,65.24,'diag'),(5,4,66.70,'cut'),(7,1,68.04,'flare'),
          (7,2,69.30,'cut'),(7,3,70.40,'tear'),(7,4,71.52,'flare')]

def silences(path):
    err = subprocess.run(['ffmpeg', '-i', path, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    return list(zip(st, en))

wh = [w for s in json.load(open('whisper_words.json'))['segments'] for w in s['words']]
assert len(wh) == len(SCRIPT), (len(wh), len(SCRIPT))
sil = silences(VO)
words = []
for txt, w in zip(SCRIPT, wh):
    s, e = w['start'], w['end']
    for a, b in sil:  # whisper often starts a word inside the pause before it
        if a - 0.12 <= s < b: s = b - 0.02
    clean = re.sub(r'["،؛:.…,]', '', txt)
    words.append({'w': clean, 's': round(s, 3), 'e': round(max(e, s + 0.1), 3)})

panels = [{'img': i, 'slot': k, 'id': f'p{i}{k}', 's': s, 'tr': tr,
           'e': PANELS[n + 1][2] if n + 1 < len(PANELS) else DUR} for n, (i, k, s, tr) in enumerate(PANELS)]
assert sorted(p['id'] for p in panels) == sorted(f'p{i}{k}' for i in range(1, 8) for k in range(1, 5))
chunks = [{'a': a, 'b': b, 'keys': k, 'panel': p} for a, b, k, p in CHUNKS]
for c in chunks:  # every chunk must sit inside its panel
    p = panels[c['panel']]
    assert p['s'] - 0.15 <= words[c['a']]['s'] and words[c['b']]['e'] <= p['e'] + 0.45, (c, p)
json.dump({'dur': DUR, 'words': words, 'chunks': chunks, 'panels': panels},
          open('timeline.json', 'w'), ensure_ascii=False, indent=1)
print('ok', len(words), 'words', len(chunks), 'chunks', len(panels), 'panels')
