"""Cut the 7 storyboard grids (assets/grid1..7.jpg) into 28 border-free 1080x1920 panels: build/panels/p<image><slot>.jpg."""
import pathlib
from PIL import Image, ImageFilter
H = pathlib.Path(__file__).parent
out = H / 'build' / 'panels'; out.mkdir(parents=True, exist_ok=True)
BOX = [(9, 9, 376, 680), (392, 9, 759, 680), (9, 697, 376, 1367), (392, 697, 759, 1367)]  # TL TR BL BR, inset past the black rules
for i in range(1, 8):
    im = Image.open(H / 'assets' / f'grid{i}.jpg').convert('RGB')
    assert im.size == (768, 1376), im.size  # boxes were measured on this grid size
    for j, b in enumerate(BOX, 1):
        p = im.crop(b); s = max(1080 / p.width, 1920 / p.height)
        p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
        x, y = (p.width - 1080) // 2, (p.height - 1920) // 2
        p.crop((x, y, x + 1080, y + 1920)).filter(ImageFilter.UnsharpMask(2, 60, 2)).save(out / f'p{i}{j}.jpg', quality=84, optimize=True, progressive=True)
print('28 panels ->', out)
