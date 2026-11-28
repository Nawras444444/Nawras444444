# Idea 3 scene: top-down supermarket, eye-tracking beam steered along a designed path.
# Writes raw RGB frames (1080x1920 @30fps) to stdout.
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter

W, H, FPS = 1080, 1920, 30
DUR = float(sys.argv[1])
N = int(round(DUR * FPS))
random.seed(7)

BG = (244, 244, 240); INK = (26, 26, 26); YEL = (255, 242, 0)
CY = (0, 245, 212); RED = (230, 57, 70); ORA = (242, 107, 29)

# big canvas so the camera can push in
S = 1.25
CW, CH = int(W * S), int(H * S)

def ease(t): return 1 - (1 - t) ** 3
def eio(t): return 0.5 - 0.5 * math.cos(math.pi * max(0, min(1, t)))

# ---- static store plan
base = Image.new("RGB", (CW, CH), BG)
d = ImageDraw.Draw(base)
# halftone grain
for _ in range(9000):
    x, y = random.randrange(CW), random.randrange(CH)
    c = random.randint(215, 235)
    d.point((x, y), fill=(c, c, c - 4))
# floor grid
for x in range(0, CW, 90): d.line([(x, 0), (x, CH)], fill=(228, 228, 222), width=2)
for y in range(0, CH, 90): d.line([(0, y), (CW, y)], fill=(228, 228, 222), width=2)

shelves = []
cols = [170, 470, 770, 1070]
for i, cx in enumerate(cols):
    for j, (y0, y1) in enumerate([(330, 1050), (1250, 1990)]):
        shelves.append((cx - 70, y0, cx + 70, y1))
products = []
pal = [ORA, RED, CY, (60, 90, 200), (40, 160, 90), (250, 190, 40)]
for (x0, y0, x1, y1) in shelves:
    # paper shadow
    d.rounded_rectangle((x0 + 12, y0 + 14, x1 + 12, y1 + 14), 18, fill=(205, 205, 198))
    d.rounded_rectangle((x0, y0, x1, y1), 18, fill=(255, 255, 252), outline=INK, width=5)
    d.line([((x0 + x1) // 2, y0 + 16), ((x0 + x1) // 2, y1 - 16)], fill=INK, width=3)
    for yy in range(y0 + 26, y1 - 40, 62):
        for side in (0, 1):
            px = x0 + 14 + side * 66
            col = random.choice(pal)
            d.rounded_rectangle((px, yy, px + 46, yy + 44), 6, fill=col, outline=INK, width=3)
            products.append((px + 23, yy + 22))
# checkout counters at the bottom, entrance arrow
for k in range(4):
    x = 160 + k * 300
    d.rectangle((x, 2130, x + 180, 2190), fill=INK)
    d.rectangle((x + 20, 2140, x + 90, 2180), fill=YEL)
# entrance gate (bottom right)
d.rectangle((CW - 220, CH - 60, CW - 40, CH - 20), fill=RED)

# designed path: entrance -> back wall -> snake through every aisle -> checkout
path = [(CW - 130, CH - 80), (CW - 130, 1150), (1220, 250), (920, 250), (920, 1150),
        (620, 1150), (620, 250), (320, 250), (320, 1150), (40, 1150), (40, 2100),
        (320, 2100), (320, 1180)]
seg = [math.dist(path[i], path[i + 1]) for i in range(len(path) - 1)]
total = sum(seg)

def point_at(u):
    L = u * total
    for i, s in enumerate(seg):
        if L <= s:
            t = L / s
            a, b = path[i], path[i + 1]
            return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), math.atan2(b[1] - a[1], b[0] - a[0])
        L -= s
    return path[-1], 0

def path_upto(u):
    pts = [path[0]]
    L = u * total
    for i, s in enumerate(seg):
        if L >= s:
            pts.append(path[i + 1]); L -= s
        else:
            a, b = path[i], path[i + 1]; t = L / s
            pts.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); break
    return pts

lit = {}
out = sys.stdout.buffer
for f in range(N):
    t = f / FPS
    u = ease(min(1, t / (DUR * 0.92)))
    im = base.copy()
    dr = ImageDraw.Draw(im, "RGBA")
    # dashed travelled path
    pts = path_upto(u)
    acc = 0
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        L = math.dist(a, b); n = int(L // 26)
        for k in range(n):
            if (k + int(acc // 26)) % 2 == 0:
                t0, t1 = k / max(n, 1), min(1, (k + 0.6) / max(n, 1))
                dr.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0),
                         (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], fill=RED, width=9)
        acc += L
    (ex, ey), ang = point_at(u)
    # sweeping gaze cone (sideways onto shelves)
    look = ang + math.pi / 2 * math.sin(t * 2.2)
    cone = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cone)
    R = 380; spread = 0.42
    poly = [(ex, ey)] + [(ex + R * math.cos(look + a), ey + R * math.sin(look + a))
                         for a in [(-spread + 2 * spread * k / 16) for k in range(17)]]
    cd.polygon(poly, fill=CY + (95,))
    cone = cone.filter(ImageFilter.GaussianBlur(6))
    im.paste(cone, (0, 0), cone)
    dr = ImageDraw.Draw(im, "RGBA")
    # products hit by the gaze glow yellow and stay lit
    for idx, (px, py) in enumerate(products):
        dx, dy = px - ex, py - ey
        dist = math.hypot(dx, dy)
        if dist < R:
            da = (math.atan2(dy, dx) - look + math.pi) % (2 * math.pi) - math.pi
            if abs(da) < spread and idx not in lit:
                lit[idx] = t
    for idx, t0 in lit.items():
        px, py = products[idx]
        k = min(1, (t - t0) / 0.25)
        r = 30 + 14 * (1 - k) + 4 * math.sin(t * 6 + idx)
        dr.ellipse((px - r, py - r, px + r, py + r), outline=YEL + (255,), width=7)
    # eye token
    dr.ellipse((ex - 46, ey - 46, ex + 46, ey + 46), fill=INK)
    dr.ellipse((ex - 34, ey - 20, ex + 34, ey + 20), fill=(255, 255, 255))
    px_, py_ = ex + 12 * math.cos(look), ey + 8 * math.sin(look)
    dr.ellipse((px_ - 13, py_ - 13, px_ + 13, py_ + 13), fill=CY)
    dr.ellipse((px_ - 5, py_ - 5, px_ + 5, py_ + 5), fill=INK)
    # camera: push in + slight tilt, follows the eye a little
    z = 1.0 + 0.18 * eio(t / DUR)
    vw, vh = W * S / z / S * 1.0, H * S / z / S * 1.0
    vw, vh = CW / z, CH / z
    cx = CW / 2 + (ex - CW / 2) * 0.35 * eio(t / DUR)
    cy = CH / 2 + (ey - CH / 2) * 0.35 * eio(t / DUR)
    cx = max(vw / 2, min(CW - vw / 2, cx)); cy = max(vh / 2, min(CH - vh / 2, cy))
    crop = im.crop((int(cx - vw / 2), int(cy - vh / 2), int(cx + vw / 2), int(cy + vh / 2)))
    crop = crop.rotate(-2.5 * eio(t / DUR), resample=Image.BICUBIC, expand=False, fillcolor=BG)
    frame = crop.resize((W, H), Image.BILINEAR)
    out.write(frame.tobytes())
