# Places each scene's VO on a 90 s timeline; writes timeline.js (visuals) + timeline.json (audio mix).
import json
from script import SCENES

DUR, FIRST, LAST_END = 90.0, 0.35, 89.0      # first word at 0.35 s, last word ends 1 s before the end
BASE_GAPS = [1.0, 1.25, 1.1, 1.0, 1.1, 1.0, 1.1, 1.1, 1.15, 1.3]   # pause before scenes 1..10
IRIS_LEAD = 0.55                              # iris transition starts this long before the first word

vo = json.load(open("vo/timings.json"))
ids = [s[0] for s in SCENES]
speech = sum(vo[i]["clauses"][-1]["e"] - vo[i]["clauses"][0]["s"] for i in ids)
k = (LAST_END - FIRST - speech) / sum(BASE_GAPS)
gaps = [g * k for g in BASE_GAPS]

scenes, E = [], None
for n, sid in enumerate(ids):
    v = vo[sid]
    F = FIRST if n == 0 else E + gaps[n - 1]
    A = F - v["clauses"][0]["s"]
    E = A + v["clauses"][-1]["e"]
    scenes.append({
        "id": sid, "A": round(A, 3), "F": round(F, 3), "E": round(E, 3),
        "T": 0.0 if n == 0 else round(F - IRIS_LEAD, 3),
        "clauses": [{**c, "s": round(A + c["s"], 3), "e": round(A + c["e"], 3)} for c in v["clauses"]],
        "words": [{**w, "s": round(A + w["s"], 3), "e": round(A + w["e"], 3)} for w in v["words"]],
    })
tl = {"dur": DUR, "scenes": scenes}
json.dump(tl, open("timeline.json", "w"), indent=1)
open("timeline.js", "w").write("window.TL=" + json.dumps(tl) + ";\n")
print(f"gap scale {k:.3f}; last word ends {E:.2f}s")
for s in scenes:
    print(f'{s["id"]:7s} T={s["T"]:6.2f} F={s["F"]:6.2f} E={s["E"]:6.2f}')
