"""Inline fonts, GSAP, panels, timeline and audio into one self-contained HTML file."""
import base64, json, pathlib, sys
H = pathlib.Path(__file__).parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else H / 'fog_of_war.html')
audio = H / 'build' / 'mix.mp3'
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
img = {p.stem: 'data:image/jpeg;base64,' + b64(p) for p in sorted((H / 'build' / 'panels').glob('p*.jpg'))}
assert len(img) == 28, len(img)
html = (H / 'src' / 'index.html').read_text()
for key, val in {
    '/*FONTS*/': (H / 'vendor' / 'fonts_embed.css').read_text(),
    '/*STYLE*/': (H / 'src' / 'style.css').read_text(),
    '/*AUDIO*/': 'data:audio/mpeg;base64,' + b64(audio) if audio.exists() else '',
    '/*GSAP*/': (H / 'vendor' / 'gsap.min.js').read_text(),
    '/*DATA*/': 'const TIMELINE=' + (H / 'timeline.json').read_text() + ';\nconst IMG=' + json.dumps(img) + ';',
    '/*MAIN*/': (H / 'src' / 'main.js').read_text(),
}.items():
    assert html.count(key) == 1, key
    html = html.replace(key, val)
out.write_text(html)
print(out, round(out.stat().st_size / 1e6, 1), 'MB', 'audio' if audio.exists() else 'NO AUDIO')
