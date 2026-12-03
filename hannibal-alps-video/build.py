#!/usr/bin/env python3
"""Build the standalone Hannibal motion-graphics player.

1. Crops every storyboard panel out of the 8 grid images (bounds in
   source/panels.json, borders already excluded), upscales it with Lanczos
   + unsharp mask so it covers a 1080x1920 frame, and saves it as WebP.
2. Inlines panels, voiceover, fonts (Arabic + Latin subsets only), GSAP
   and the caption timing data into src/template.html -> index.html.

Run: python3 build.py            (re-uses existing panel files)
     python3 build.py --panels   (re-crops all panels)
"""
import base64, json, re, sys, urllib.request
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).parent
SRC, ASSETS = ROOT / "source", ROOT / "assets"
PANELS_DIR = ASSETS / "panels"
W, H = 1080, 1920


def b64(path, mime):
    return f"data:{mime};base64," + base64.b64encode(Path(path).read_bytes()).decode()


def build_panels():
    PANELS_DIR.mkdir(parents=True, exist_ok=True)
    bounds = json.loads((SRC / "panels.json").read_text())
    for scene, panels in bounds.items():
        grid = Image.open(SRC / "grids" / f"{scene}.jpg").convert("RGB")
        for key, (x, y, w, h) in panels.items():
            crop = grid.crop((x, y, x + w, y + h))
            s = max(W / w, H / h)
            crop = crop.resize((round(w * s), round(h * s)), Image.LANCZOS)
            crop = crop.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
            crop.save(PANELS_DIR / f"{scene}-{key}.webp", "WEBP", quality=84, method=6)
            print("panel", scene, key, crop.size)


def inline_fonts():
    css = (SRC / "fonts.css").read_text()
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, re.S)
    out = []
    cache = SRC / "fontcache"
    cache.mkdir(exist_ok=True)
    for subset, block in blocks:
        if subset not in ("arabic", "latin"):
            continue
        url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        f = cache / url.rsplit("/", 1)[-1]
        if not f.exists():
            f.write_bytes(urllib.request.urlopen(url).read())
        out.append(block.replace(url, b64(f, "font/woff2")))
    return "\n".join(out)


# Script phrases (exact narration text) + phrase timing from the Whisper pass.
PHRASES = [
    (0.00, 3.58, "في عام مئتين وثمانية عشر قبل الميلاد،"),
    (3.58, 7.46, "أغلقت إمبراطورية روما البحر بالكامل"),
    (7.46, 10.56, "في وجه القائد القرطاجي حنبعل،"),
    (11.20, 14.02, "وظنّت أنها حاصرته إلى الأبد."),
    (15.00, 16.06, "لكن حنبعل"),
    (16.06, 19.94, "اتخذ قراراً وصفه الجميع بالجنون المطلق:"),
    (19.94, 23.36, "أن يغزو روما من حيث لا تتوقع،"),
    (23.36, 26.08, "عبر جبال الألب المتجمدة!"),
    (27.08, 29.94, "قاد جيشاً يضم عشرات الآلاف من الجنود،"),
    (30.48, 34.00, "ومعهم سبعةٌ وثلاثون فيلاً حربياً ضخماً،"),
    (34.68, 39.34, "في رحلةٍ فوق قممٍ لم تطأها قدم جيشٍ من قبل."),
    (40.68, 42.70, "واجهتهم عواصف ثلجيةٌ قاتلة،"),
    (43.28, 44.98, "وانهياراتٌ صخرية،"),
    (44.98, 47.08, "وكمائن القبائل الجبلية"),
    (47.08, 49.46, "التي حصدت نصف الجيش."),
    (50.28, 51.96, "وحين سدّت صخرةٌ عملاقة"),
    (51.96, 54.76, "الطريق تماماً على حافة الهاوية،"),
    (54.76, 56.90, "لم يتراجع حنبعل؛"),
    (57.76, 60.34, "بل أشعل النيران الضخمة حول الصخرة"),
    (60.34, 62.06, "حتى توهجت،"),
    (62.76, 64.64, "ثم صبّ عليها الخلّ الحامض"),
    (65.36, 68.92, "فتفتّتت وفتح بها طريقاً وسط الجليد!"),
    (69.76, 72.94, "وبعد خمسة عشر يوماً من الجحيم الأبيض،"),
    (73.76, 75.18, "وقف حنبعل على القمة"),
    (75.76, 79.20, "مشيراً بسيفه نحو سهول إيطاليا الخضراء."),
    (79.76, 83.76, "صُدمت روما بظهور الفيلة العملاقة في قلب أراضيها،"),
    (84.76, 88.98, "ليسحق حنبعل جحافلها في معارك تاريخية"),
    (89.76, 90.64, "أذهلت العالم."),
    (91.76, 94.02, "لقد خلّد التاريخ مقولته الشهيرة:"),
    (94.76, 98.54, "إما أن نجد طريقاً، أو نصنع واحداً!"),
]
# Power words get the burnt-orange highlight in captions.
KEYWORDS = {"روما", "حنبعل", "حنبعل،", "حنبعل؛", "بالجنون", "الألب", "سبعةٌ", "وثلاثون", "فيلاً",
            "قاتلة،", "نصف", "الخلّ", "النيران", "عملاقة", "توهجت،", "القمة", "إيطاليا",
            "صُدمت", "الفيلة", "جحافلها", "طريقاً،", "واحداً!", "طريقاً", "الأبد."}


def captions():
    words = json.loads((SRC / "whisper-words.json").read_text())
    out = []
    for t0, t1, text in PHRASES:
        toks = text.split()
        ww = [w for w in words if w[0] >= t0 - 0.05 and w[0] < t1 - 0.05]
        if len(ww) == len(toks):          # Whisper agrees on word count: use its word starts
            starts = [max(t0, w[0]) for w in ww]
        else:                              # otherwise distribute by character weight
            total = sum(len(t) + 1 for t in toks)
            acc, starts = 0, []
            for t in toks:
                starts.append(t0 + (t1 - t0) * acc / total * 0.94)
                acc += len(t) + 1
        out.append({"t0": t0, "t1": t1,
                    "w": [[round(s, 2), t, 1 if t in KEYWORDS else 0] for s, t in zip(starts, toks)]})
    return out


def main():
    if "--panels" in sys.argv or not any(PANELS_DIR.glob("*.webp")):
        build_panels()
    panels = {p.stem: b64(p, "image/webp") for p in sorted(PANELS_DIR.glob("*.webp"))}
    html = (ROOT / "src" / "template.html").read_text()
    html = (html.replace("/*__FONTS__*/", inline_fonts())
                .replace("/*__GSAP__*/", (SRC / "gsap.min.js").read_text())
                .replace("/*__PANELS__*/{}", json.dumps(panels))
                .replace("/*__CAPTIONS__*/[]", json.dumps(captions(), ensure_ascii=False))
                .replace("__AUDIO__", b64(ASSETS / "voiceover.mp3", "audio/mpeg")))
    (ROOT / "index.html").write_text(html)
    print("index.html", round(len(html) / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
