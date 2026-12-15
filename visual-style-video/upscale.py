# Cut each 2x2 source panel into 4 quadrants and upscale them 4x (Real-ESRGAN).
# usage: python3 upscale.py WEIGHTS.pth   -> quads/s{1..8}q{1..4}.jpg
# Weights: realesr-general-x4v3.pth (SRVGGNetCompact) or RealESRGAN_x4plus.pth (RRDBNet).
import sys, os, torch, numpy as np
import torch.nn as nn, torch.nn.functional as F
from PIL import Image

class SRVGG(nn.Module):
    def __init__(s, nconv=32, f=64, up=4):
        super().__init__(); s.up = up
        L = [nn.Conv2d(3, f, 3, 1, 1), nn.PReLU(f)]
        for _ in range(nconv): L += [nn.Conv2d(f, f, 3, 1, 1), nn.PReLU(f)]
        s.body = nn.ModuleList(L + [nn.Conv2d(f, 3 * up * up, 3, 1, 1)]); s.ps = nn.PixelShuffle(up)
    def forward(s, x):
        y = x
        for l in s.body: y = l(y)
        return s.ps(y) + F.interpolate(x, scale_factor=s.up, mode='nearest')

class RDB(nn.Module):
    def __init__(s, f=64, g=32):
        super().__init__()
        for i in range(5): setattr(s, f'conv{i+1}', nn.Conv2d(f + i * g, g if i < 4 else f, 3, 1, 1))
        s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        fs = [x]
        for i in range(4): fs.append(s.lrelu(getattr(s, f'conv{i+1}')(torch.cat(fs, 1))))
        return s.conv5(torch.cat(fs, 1)) * 0.2 + x

class RRDB(nn.Module):
    def __init__(s, f=64):
        super().__init__(); s.rdb1, s.rdb2, s.rdb3 = RDB(f), RDB(f), RDB(f)
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x

class RRDBNet(nn.Module):
    def __init__(s, f=64, nb=23):
        super().__init__()
        s.conv_first = nn.Conv2d(3, f, 3, 1, 1); s.body = nn.Sequential(*[RRDB(f) for _ in range(nb)])
        for n in ('conv_body', 'conv_up1', 'conv_up2', 'conv_hr'): setattr(s, n, nn.Conv2d(f, f, 3, 1, 1))
        s.conv_last = nn.Conv2d(f, 3, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
    def forward(s, x):
        f = s.conv_first(x); f = f + s.conv_body(s.body(f))
        f = s.lrelu(s.conv_up1(F.interpolate(f, scale_factor=2, mode='nearest')))
        f = s.lrelu(s.conv_up2(F.interpolate(f, scale_factor=2, mode='nearest')))
        return s.conv_last(s.lrelu(s.conv_hr(f)))

def load(path):
    sd = torch.load(path, map_location='cpu', weights_only=True)  # weights_only: no pickle code execution
    sd = sd.get('params_ema', sd.get('params', sd))
    net = RRDBNet() if 'conv_first.weight' in sd else SRVGG()
    net.load_state_dict(sd, strict=True); return net.eval()

@torch.no_grad()
def upscale(net, img, tile=192, pad=12):
    x = torch.from_numpy(np.asarray(img, np.float32) / 255).permute(2, 0, 1)[None]
    _, _, h, w = x.shape; out = torch.zeros(1, 3, h * 4, w * 4)
    for y0 in range(0, h, tile):
        for x0 in range(0, w, tile):
            ya, yb, xa, xb = max(y0 - pad, 0), min(y0 + tile + pad, h), max(x0 - pad, 0), min(x0 + tile + pad, w)
            o = net(x[:, :, ya:yb, xa:xb])
            ty, tx = min(tile, h - y0), min(tile, w - x0)
            out[:, :, y0*4:(y0+ty)*4, x0*4:(x0+tx)*4] = o[:, :, (y0-ya)*4:(y0-ya+ty)*4, (x0-xa)*4:(x0-xa+tx)*4]
    return Image.fromarray((out[0].clamp(0, 1).permute(1, 2, 0).numpy() * 255 + .5).astype(np.uint8))

# quadrant boxes in the 756x1344 panels, gutters and outer edges trimmed
BOX = {1: (2, 2, 372, 666), 2: (384, 2, 754, 666), 3: (2, 678, 372, 1342), 4: (384, 678, 754, 1342)}

# burned-in labels to paint out, in quadrant pixels (370x664); the video draws its own type
PAINT = {
    's2q1': [(0, 0, 370, 140)], 's2q2': [(0, 0, 370, 140)],
    's2q3': [(0, 0, 370, 135), (0, 600, 370, 664)], 's2q4': [(0, 0, 370, 135), (0, 600, 370, 664)],
    's6q1': [(28, 172, 134, 226)], 's6q2': [(24, 172, 128, 212)],
    's6q3': [(62, 446, 186, 500)], 's6q4': [(22, 460, 190, 500)],
    's8q1': [(0, 0, 370, 142), (100, 352, 290, 446)], 's8q2': [(0, 0, 370, 142)],
    's8q3': [(0, 0, 370, 40), (0, 575, 370, 664)],
    's8q4': [(0, 0, 370, 40), (0, 575, 370, 664), (54, 234, 210, 342)],
    's3q3': [(28, 26, 66, 57), (30, 302, 160, 327, 'up'), (285, 302, 345, 327, 'up'), (30, 333, 160, 356, 'dn'), (295, 333, 345, 356, 'dn')],
}

def paint(img, rects):
    # fill each rect by blending the clean rows just above and below it (flat or gradient backgrounds)
    a = np.asarray(img, np.float32).copy(); h = a.shape[0]
    for x0, y0, x1, y1, *side in rects:  # side 'up'/'dn': fill from that side only (the other touches a rule line)
        up = np.median(a[max(y0 - 6, 0):y0 - 1, x0:x1], 0) if y0 > 2 else None
        dn = np.median(a[y1 + 1:y1 + 6, x0:x1], 0) if y1 < h - 2 else None
        up = dn if up is None or side == ['dn'] else up; dn = up if dn is None or side == ['up'] else dn
        k = np.linspace(0, 1, y1 - y0)[:, None, None]
        a[y0:y1, x0:x1] = up * (1 - k) + dn * k
    return Image.fromarray(a.round().astype(np.uint8))

if __name__ == '__main__':
    torch.set_num_threads(os.cpu_count()); net = load(sys.argv[1])
    only = sys.argv[2:]  # optional subset like s5q1
    os.makedirs('quads', exist_ok=True)
    for s in range(1, 9):
        src = Image.open(f'panels/s{s}.jpg').convert('RGB')
        for q, b in BOX.items():
            name = f's{s}q{q}'
            if only and name not in only: continue
            upscale(net, paint(src.crop(b), PAINT.get(name, []))).save(f'quads/{name}.jpg', quality=92); print(name, flush=True)
