# Inline every assets/* reference in src.html as a data URI -> player.html (one self-contained file).
import base64, pathlib, re
root = pathlib.Path(__file__).parent
mime = {'.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg'}
def uri(m):
    p = root / m.group(0)
    return f'data:{mime[p.suffix]};base64,' + base64.b64encode(p.read_bytes()).decode()
html = re.sub(r'assets/[\w.]+', uri, (root / 'src.html').read_text(encoding='utf-8'))
assert 'assets/' not in html
(root / 'player.html').write_text(html, encoding='utf-8')
print('player.html', round(len(html) / 1e6, 2), 'MB')
