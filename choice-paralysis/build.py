#!/usr/bin/env python3
"""Inline every asset (fonts, GSAP, 24 panels, voiceover) into one self-contained HTML."""
import base64, json, pathlib
R = pathlib.Path(__file__).parent
A = R / "assets"
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()

fonts = []
for fam, file, w, rng in [
    ("Cairo", "cairo-arabic-700-normal.woff2", 700, "U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011,U+204F,U+2E41"),
    ("Cairo", "cairo-arabic-900-normal.woff2", 900, "U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011,U+204F,U+2E41"),
    ("Cairo", "cairo-latin-700-normal.woff2", 700, "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2190-21FF,U+2212,U+2215"),
    ("Cairo", "cairo-latin-900-normal.woff2", 900, "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2190-21FF,U+2212,U+2215"),
    ("IBM Plex Mono", "ibm-plex-mono-latin-500-normal.woff2", 500, "U+0000-00FF,U+2000-206F,U+2190-21FF"),
    ("IBM Plex Mono", "ibm-plex-mono-latin-600-normal.woff2", 600, "U+0000-00FF,U+2000-206F,U+2190-21FF"),
]:
    fonts.append(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(A/'vendor'/file)}) format('woff2');unicode-range:{rng}}}")
# heavier Cairo weights fall back to 900, 600/800 to nearest
panels = {p.stem: "data:image/jpeg;base64," + b64(p) for p in sorted((A / "panels").glob("*.jpg"))}

html = (R / "src/index.html").read_text()
html = html.replace("/*@@FONTS@@*/", "\n".join(fonts))
html = html.replace("/*@@GSAP@@*/", (A / "vendor/gsap.min.js").read_text())
html = html.replace("/*@@PANELS@@*/", json.dumps(panels))
html = html.replace("@@AUDIO@@", "data:audio/mpeg;base64," + b64(A / "voiceover.mp3"))
out = R / "choice_paralysis.html"
out.write_text(html)
print(out, f"{out.stat().st_size/1e6:.2f} MB")
