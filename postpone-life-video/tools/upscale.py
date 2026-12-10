# Upscale panels x4 with Real-ESRGAN (tiled, CPU), then resize to 1080x1920 cover-fit (Lanczos) as JPEG.
import sys, os, time
import numpy as np, torch
from PIL import Image
import spandrel
src, out, weights = sys.argv[1], sys.argv[2], sys.argv[3]
only = sys.argv[4:]  # optional subset like s1p1
os.makedirs(out, exist_ok=True)
torch.set_num_threads(4)
model = spandrel.ModelLoader().load_from_file(weights).eval()
def run(x, tile=256, pad=12):
    _, _, h, w = x.shape
    y = torch.zeros(1, 3, h*4, w*4)
    for t in range(0, h, tile):
        for l in range(0, w, tile):
            t0, l0 = max(t-pad, 0), max(l-pad, 0)
            t1, l1 = min(t+tile+pad, h), min(l+tile+pad, w)
            with torch.no_grad():
                o = model(x[:, :, t0:t1, l0:l1])
            th, tw = min(tile, h-t), min(tile, w-l)
            y[:, :, t*4:(t+th)*4, l*4:(l+tw)*4] = o[:, :, (t-t0)*4:(t-t0+th)*4, (l-l0)*4:(l-l0+tw)*4]
    return y
names = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.png'))
for n in names:
    if only and n not in only: continue
    st = time.time()
    im = Image.open(os.path.join(src, n + '.png')).convert('RGB')
    x = torch.from_numpy(np.asarray(im).astype(np.float32)/255).permute(2, 0, 1)[None]
    y = run(x).clamp(0, 1)[0].permute(1, 2, 0).numpy()
    up = Image.fromarray((y*255).round().astype(np.uint8))
    # blend 30% of a plain Lanczos resize back in so the result keeps photographic texture, not a painted look
    W, H = 1188, 2112  # 10% over 1080x1920 so camera pushes stay sharp
    s = max(W/up.width, H/up.height)
    a = up.resize((round(up.width*s), round(up.height*s)), Image.LANCZOS)
    b = im.resize(a.size, Image.LANCZOS)
    c = Image.blend(a, b, 0.3)
    l, t = (c.width-W)//2, (c.height-H)//2
    c.crop((l, t, l+W, t+H)).save(os.path.join(out, n + '.jpg'), quality=93)
    print(n, round(time.time()-st, 1), 's', flush=True)
