"""Inline assets/ into a single self-contained index.html (works from file://, canvas slicing stays untainted)."""
import base64, pathlib, re

d = pathlib.Path(__file__).parent
MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg"}

def inline(m):
    p = d / m.group(1)
    return '"data:%s;base64,%s"' % (MIME[p.suffix.lower()], base64.b64encode(p.read_bytes()).decode())

html = re.sub(r'"(assets/[\w.-]+)"', inline, (d / "src.html").read_text(encoding="utf-8"))
assert "assets/" not in html.split("<script>")[1], "unresolved asset path"
(d / "index.html").write_text(html, encoding="utf-8")
print("index.html", round(len(html) / 1e6, 2), "MB")
