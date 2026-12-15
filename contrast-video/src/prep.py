# Split each 2x2 board into 4 quadrants, upscale x4 (Real-ESRGAN general v3), save at 1188x2112 (10% headroom for slow pan).
import sys, glob, os, numpy as np, torch
from PIL import Image
from spandrel import ModelLoader
weights, src, dst = sys.argv[1:4]
torch.set_num_threads(os.cpu_count())
model = ModelLoader().load_from_file(weights).model.eval()
OW, OH, I = 1188, 2112, 2  # output size, inset px to drop seam bleed
for board in sorted(glob.glob(f'{src}/S0*.jpg')):
    s = os.path.basename(board)[:3]
    im = Image.open(board).convert('RGB'); W, H = im.size; hw, hh = W // 2, H // 2
    for q, (x, y) in enumerate([(0, 0), (hw, 0), (0, hh), (hw, hh)], 1):
        out = f'{dst}/{s}-Q{q}.jpg'
        if os.path.exists(out): continue
        c = im.crop((x + I, y + I, x + hw - I, y + hh - I))
        t = torch.from_numpy(np.asarray(c)).permute(2, 0, 1)[None].float() / 255
        with torch.no_grad(): u = model(t).clamp(0, 1)[0].permute(1, 2, 0).numpy()
        up = Image.fromarray((u * 255).round().astype(np.uint8))
        sc = max(OW / up.width, OH / up.height); r = up.resize((round(up.width * sc), round(up.height * sc)), Image.LANCZOS)
        l, tp = (r.width - OW) // 2, (r.height - OH) // 2
        r.crop((l, tp, l + OW, tp + OH)).save(out, quality=93)
        print(out, flush=True)
