# Assemble a single self-contained index.html from template + assets.
import json, base64, re, os
B=os.path.join(os.path.dirname(__file__),"..","build")
def uri(p,mime): return f"data:{mime};base64,"+base64.b64encode(open(p,"rb").read()).decode()
tpl=open(os.path.join(os.path.dirname(__file__),"template.html"),encoding="utf8").read()
used=set(re.findall(r"\{p:'([0-9A-Za-z]+)'",tpl))
meta=json.load(open(f"{B}/panels/meta.json"))
panels={}
for pid in sorted(used):
    m=meta[pid]; d=dict(mode=m["mode"],w=m["w"],h=m["h"],src=uri(f"{B}/panels/{pid}.webp","image/webp"))
    if m.get("bg"): d["bg"]=uri(f"{B}/panels/{pid}_bg.webp","image/webp")
    panels[pid]=d
out=(tpl.replace("__FONTS__",open(f"{B}/fonts.inline.css").read())
        .replace("__GSAP__",open(f"{B}/gsap.min.js").read())
        .replace("__PANELS__",json.dumps(panels))
        .replace("__WORDS__",open(f"{B}/aligned.json",encoding="utf8").read())
        .replace("__AUDIO__",uri(f"{B}/voice.mp3","audio/mpeg")))
dst=os.path.join(os.path.dirname(__file__),"..","index.html")
open(dst,"w",encoding="utf8").write(out)
print(len(used),"panels |",os.path.getsize(dst)//1024,"KB")
