"""Bake blurred 9:16 backgrounds and film-grain tiles (keeps per-frame render cheap)."""
import sys, pathlib, random
from PIL import Image, ImageFilter, ImageEnhance
root = pathlib.Path(sys.argv[1])
img = root / "img"
for p in sorted(img.glob("*.png")):
    if p.stem.startswith(("bg_", "grain_")):
        continue
    im = Image.open(p).convert("RGB")
    s = max(1080 / im.width, 1920 / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - 1080) // 2, (im.height - 1920) // 2
    im = im.crop((l, t, l + 1080, t + 1920)).filter(ImageFilter.GaussianBlur(34))
    ImageEnhance.Brightness(im).enhance(0.42).save(img / f"bg_{p.stem}.jpg", quality=90)
random.seed(7)
for i in range(4):
    g = Image.effect_noise((540, 960), 64).convert("L")
    g.save(img / f"grain_{i}.png")
print("ok")
