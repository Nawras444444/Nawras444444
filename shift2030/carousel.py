# 8 carousel boards (2x2, 1080x1920): each quarter = rendered frame once its text is fully in.
# Usage: python3 carousel.py  (needs node render.js; writes carousel/board_N.jpg)
import subprocess, os
from PIL import Image
from timeline import S, END

pick = {}
for i, s in enumerate(S):
    if s['t'] >= 65.9 and s['img'] not in ('s8q3', 's8q4'):
        continue  # skip recap montage reuse
    nxt = S[i + 1]['t'] if i + 1 < len(S) else END
    if s['img'] not in pick or s['img'] == 's1q2':  # s1q2: keep the "1%" beat
        pick[s['img']] = round(nxt - .05, 2)
subprocess.run(['node', 'render.js', 'stills', *map(str, pick.values())], check=True)
os.makedirs('carousel', exist_ok=True)
G = 6  # plum gutter
for b in range(1, 9):
    board = Image.new('RGB', (1080, 1920), (26, 13, 38))
    for k in range(4):
        t = pick[f's{b}q{k + 1}']
        im = Image.open(f'stills/t{t:.2f}.jpg').resize((540 - G, 960 - G), Image.LANCZOS)
        board.paste(im, ((k % 2) * 540 + (k % 2) * G, (k // 2) * 960 + (k // 2) * G))
    board.save(f'carousel/board_{b}.jpg', quality=93)
print(pick)
