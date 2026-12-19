# Cut the 8 2x2 grids into 32 shots S01..S32 and upscale x4 (Real-ESRGAN anime 6B) to 1080x1920.
import sys, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image, ImageFilter
UP = '/root/.claude/uploads/71b1171c-3b6e-59a1-99eb-935753b744c1/'
GRIDS = ['8d91ddde', 'ab291adf', '08179ac5', '2e5f4b5e', 'a7288fa5', 'e6c8c00c', '85a50a62', '53a4b231']  # grid 1..8 by content
BOXES = [(0, 0, 380, 684), (388, 0, 768, 684), (0, 692, 380, 1376), (388, 692, 768, 1376)]  # TL TR BL BR, 8px divider

class RDB(nn.Module):
    def __init__(s, nf=64, gc=32):
        super().__init__()
        s.conv1, s.conv2, s.conv3, s.conv4 = [nn.Conv2d(nf + i * gc, gc, 3, 1, 1) for i in range(4)]
        s.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1)
    def forward(s, x):
        l = lambda t: F.leaky_relu(t, 0.2)
        x1 = l(s.conv1(x)); x2 = l(s.conv2(torch.cat((x, x1), 1))); x3 = l(s.conv3(torch.cat((x, x1, x2), 1)))
        x4 = l(s.conv4(torch.cat((x, x1, x2, x3), 1))); x5 = s.conv5(torch.cat((x, x1, x2, x3, x4), 1))
        return x5 * 0.2 + x
class RRDB(nn.Module):
    def __init__(s):
        super().__init__(); s.rdb1, s.rdb2, s.rdb3 = RDB(), RDB(), RDB()
    def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x
class Net(nn.Module):
    def __init__(s, nb=6):
        super().__init__()
        s.conv_first = nn.Conv2d(3, 64, 3, 1, 1); s.body = nn.Sequential(*[RRDB() for _ in range(nb)])
        s.conv_body, s.conv_up1, s.conv_up2, s.conv_hr = [nn.Conv2d(64, 64, 3, 1, 1) for _ in range(4)]
        s.conv_last = nn.Conv2d(64, 3, 3, 1, 1)
    def forward(s, x):
        l = lambda t: F.leaky_relu(t, 0.2)
        f = s.conv_first(x); f = f + s.conv_body(s.body(f))
        f = l(s.conv_up1(F.interpolate(f, scale_factor=2, mode='nearest')))
        f = l(s.conv_up2(F.interpolate(f, scale_factor=2, mode='nearest')))
        return s.conv_last(l(s.conv_hr(f)))

def trim(a):
    # drop black frame lines at the panel edges (some grids have an outer border)
    g = a.mean(2); t, b, l, r = 0, g.shape[0], 0, g.shape[1]
    while t < 14 and g[t, l:r].mean() < 70: t += 1
    while g.shape[0] - b < 14 and g[b - 1, l:r].mean() < 70: b -= 1
    while l < 14 and g[t:b, l].mean() < 70: l += 1
    while g.shape[1] - r < 14 and g[t:b, r - 1].mean() < 70: r -= 1
    return a[t:b, l:r]

def cover(im, W=1080, H=1920):
    s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))

if __name__ == '__main__':
    torch.set_num_threads(int(sys.argv[1]) if len(sys.argv) > 1 else 4)
    net = Net(); sd = torch.load('assets/anime6B.pth', map_location='cpu'); net.load_state_dict(sd.get('params_ema', sd.get('params'))); net.eval()
    n = 0
    for g in GRIDS:
        src = Image.open(UP + g + '-image.jpg').convert('RGB')
        for box in BOXES:
            n += 1
            a = trim(np.asarray(src.crop(box)))
            with torch.no_grad():
                y = net(torch.from_numpy(a.copy()).permute(2, 0, 1).float().div(255)[None]).clamp(0, 1)
            up = Image.fromarray((y[0].permute(1, 2, 0).numpy() * 255).round().astype('uint8'))
            cover(up).save(f'shots/S{n:02d}.png'); print('S%02d' % n, a.shape, flush=True)
