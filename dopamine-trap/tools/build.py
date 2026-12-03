"""Inline every asset of index.html into one offline, self-contained HTML file.

Usage: python3 tools/build.py [out_path]
Default out: dist/cheap-dopamine-trap.html
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg", ".woff2": "font/woff2"}


def data_uri(rel):
    f = ROOT / rel
    return f"data:{MIME[f.suffix]};base64," + base64.b64encode(f.read_bytes()).decode()


def main():
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / "cheap-dopamine-trap.html"
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    gsap = (ROOT / "vendor" / "gsap.min.js").read_text(encoding="utf-8")
    tag = '<script src="vendor/gsap.min.js"></script>'
    assert html.count(tag) == 1
    html = html.replace(tag, "<script>" + gsap + "</script>")
    refs = sorted(set(re.findall(r"assets/[\w./-]+\.(?:jpg|png|mp3|woff2)", html)))
    for r in refs:
        html = html.replace(r, data_uri(r))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"inlined {len(refs)} assets -> {out} ({out.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
