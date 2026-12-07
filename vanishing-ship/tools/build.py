"""Inline every asset of index.src.html into one self-contained index.html."""
import base64, json, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'index.src.html').read_text(encoding='utf-8')
MIME = {'.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2'}
uri = lambda p: f"data:{MIME[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}"

src = re.sub(r'url\((assets/fonts/[^)]+)\)', lambda m: f'url({uri(root / m.group(1))})', src)
gsap = (root / 'assets/gsap.min.js').read_text(encoding='utf-8')
src = src.replace('<script src="assets/gsap.min.js"></script>', '<script>' + gsap.replace('</script', '<\\/script') + '</script>')
files = sorted((root / 'panels').glob('*.jpg')) + [root / 'assets/voiceover.mp3']
amap = {str(p.relative_to(root)): uri(p) for p in files}
src = src.replace('/*ASSETS*/', 'window.ASSET_MAP=' + json.dumps(amap) + ';')
assert 'assets/fonts/' not in src and '/*ASSETS*/' not in src
(root / 'index.html').write_text(src, encoding='utf-8')
print('index.html', round(len(src) / 1e6, 2), 'MB')
