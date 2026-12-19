# Voice-over: Kokoro (af_heart), one take per scene; word timestamps -> vo/timings.json
import json, re, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
from script import SCENES

SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SR = 24000
letters = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

pipe = KPipeline(lang_code='a')
out = {}
for sid, clauses in SCENES:
    text = " ".join(c[0] for c in clauses)
    audio, toks, off = [], [], 0.0
    for r in pipe(text, voice='af_heart', speed=SPEED, split_pattern=None):
        a = r.audio.numpy()
        for t in r.tokens:
            if t.start_ts is not None and letters(t.text):
                toks.append([t.text, off + t.start_ts, off + t.end_ts])
        audio.append(a); off += len(a) / SR
    a = np.concatenate(audio)
    sf.write(f"vo/{sid}.wav", a, SR)
    # align clauses to tokens by letter count (robust to tokenizer splits)
    i, spans = 0, []
    for en, es in clauses:
        need, got, s, e = len(letters(en)), 0, None, None
        while got < need and i < len(toks):
            got += len(letters(toks[i][0]))
            s = toks[i][1] if s is None else s
            e = toks[i][2]; i += 1
        assert got == need, (sid, en, got, need)
        spans.append({"en": en, "es": es, "s": round(s, 3), "e": round(e, 3)})
    words = [{"w": w, "s": round(s, 3), "e": round(e, 3)} for w, s, e in toks]
    out[sid] = {"dur": round(len(a) / SR, 3), "clauses": spans, "words": words}
    print(f"{sid:8s} {out[sid]['dur']:6.2f}s  speech {spans[0]['s']:.2f}-{spans[-1]['e']:.2f}")
json.dump(out, open("vo/timings.json", "w"), indent=1)
print("total audio", round(sum(v["dur"] for v in out.values()), 2))
