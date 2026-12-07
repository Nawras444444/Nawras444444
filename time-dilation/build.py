"""Inline images, voiceover, fonts and word-timed captions into one self-contained index.html."""
import base64, json, re, urllib.request
from pathlib import Path

D = Path(__file__).parent
A = D / "assets"

# (start, end, text): *word* = amber highlight, _word_ = teal highlight. Times from whisper on vo.mp3.
SEGS = [
    (0.0, 4.7, "تخيّل أنك تضبط *ساعتك* مع صديقك في *اللحظة* *نفسها* تماماً،"),
    (4.7, 10.52, "ثم يصعد هو إلى قمة *برج* *خليفة* على ارتفاع _828_ متراً،"),
    (11.16, 13.42, "بينما تبقى _أنت_ في _الطابق_ _الأرضي_"),
    (13.96, 15.64, "عندما يلتقيان بعد *سنوات*،"),
    (15.64, 19.28, "ستكتشف حقيقةً فيزيائيةً *مذهلة*:"),
    (19.28, 20.98, "الوقت عند صديقك في *القمة*"),
    (21.52, 23.56, "مرّ *أسرع* من وقتك في _الأسفل_!"),
    (24.12, 26.08, "السبب ليس خيالاً علمياً،"),
    (26.08, 28.6, "بل قانون *أينشتاين* للنسبية _العامة_؛"),
    (28.6, 30.88, "فكلما اقتربت من _كتلة_ _الأرض_،"),
    (30.88, 32.8, "زادت قوة *الجاذبية*،"),
    (32.8, 34.6, "وكلما زادت *الجاذبية*،"),
    (34.6, 36.34, "_تباطأ_ مرور *الزمن*!"),
    (36.34, 39.6, "والعجيب أن العلماء *أثبتوا* ذلك فعلاً"),
    (39.6, 41.98, "بساعاتٍ _ذريةٍ_ فائقة *الدقة*؛"),
    (42.56, 45.68, "ففرقُ ارتفاعٍ لا يتجاوز *متراً* *واحداً* فقط"),
    (45.68, 48.64, "يكفي ليغيّر _سرعة_ مرور الوقت"),
    (48.64, 50.9, "بجزءٍ من *التريليون* من الثانية!"),
    (51.48, 54.9, "هذا يعني أن *رأسك* يشيخ أسرع من _قدميك_"),
    (54.9, 56.7, "وأن سكان *الطوابق* *العليا*"),
    (56.7, 60.7, "يعيشون في *المستقبل* بأجزاءٍ _مجهريةٍ_ من الثانية..."),
    (60.7, 63.38, "لأن *الزمن* ليس ثابتاً كما تظن،"),
    (63.38, 66.88, "بل _ينحني_ تحت أقدامنا مع كل *خطوة*!"),
]


def word_times(s, e, n, whisper):
    """Use whisper's word starts when its word count matches the script; else spread evenly."""
    ws = [t for _, t in whisper if s - 0.05 <= t < e - 0.05]
    if len(ws) == n:
        return ws
    span = max(0.3, (e - s) - 0.35)
    return [round(s + span * i / max(1, n - 1), 2) for i in range(n)]


def data_uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def inline_fonts(css):
    cache = A / "fontcache"
    cache.mkdir(exist_ok=True)
    def rep(m):
        url = m.group(1)
        f = cache / url.rsplit("/", 1)[1]
        if not f.exists():
            f.write_bytes(urllib.request.urlopen(url).read())
        return f"url({data_uri(f, 'font/woff2')})"
    # keep only arabic + latin subsets (drop latin-ext) to save weight
    blocks = re.split(r"(?=/\* )", css)
    css = "".join(b for b in blocks if not b.startswith("/* latin-ext"))
    return re.sub(r"url\((https://[^)]+\.woff2)\)", rep, css)


def build():
    whisper = json.loads((A / "words.json").read_text())
    segs = []
    for s, e, text in SEGS:
        words = text.split()
        segs.append({"s": s, "e": e, "w": list(zip(words, word_times(s, e, len(words), whisper)))})
    html = (D / "src/template.html").read_text()
    html = html.replace("/*FONTS_CSS*/", inline_fonts((A / "fonts.css").read_text()))
    html = html.replace("__IMGS__", json.dumps([data_uri(A / f"scene{i}.jpg", "image/jpeg") for i in range(1, 8)]))
    html = html.replace("__SEGS__", json.dumps(segs, ensure_ascii=False))
    html = html.replace("__AUDIO__", data_uri(A / "vo.mp3", "audio/mpeg"))
    (D / "index.html").write_text(html)
    print("index.html", len(html) // 1024, "KB")


if __name__ == "__main__":
    build()
