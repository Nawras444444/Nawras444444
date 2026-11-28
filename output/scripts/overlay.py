# Renders the motion-graphics overlay (RGBA 1080x1920 @30fps) to stdout.
# Fonts: Kufam Black (modern Kufic titles) + IBM Plex Sans Arabic Bold (explanatory text).
import sys, math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FD = os.path.join(ROOT, "fonts")
W, H, FPS = 1080, 1920, 30
DUR = 91.3
N = int(round(DUR * FPS))
PREVIEW = [float(x) for x in sys.argv[1:]]  # optional: times to dump as PNG

RAQM = ImageFont.Layout.RAQM
def kufam(size):
    f = ImageFont.truetype(os.path.join(FD, "Kufam.ttf"), size, layout_engine=RAQM)
    f.set_variation_by_name("Black"); return f
def plex(size):
    return ImageFont.truetype(os.path.join(FD, "PlexArabicBold.ttf"), size, layout_engine=RAQM)

ORA = (242, 107, 29); BLK = (22, 22, 22); WHT = (250, 250, 246); YEL = (255, 242, 0)
CY = (0, 245, 212); RED = (230, 57, 70)

B = [0, 9.3, 19.5, 31.2, 42.1, 52.9, 63.1, 74.2, 84.5, DUR]
CARDS = [
    ("7 أفكار موشن", "ترفع مشاهداتك فوراً", "00"),
    ("الخطأ المجهري", "من العام إلى الخاص", "01"),
    ("الخرائط الخادعة", "المقارنة البصرية", "02"),
    ("هندسة الانتباه", "كشف الخدع النفسية", "03"),
    ("الاقتصاد الخفي", "أين تذهب أموالك؟", "04"),
    ("سباق المقاييس", "مقارنة المستحيل", "05"),
    ("المخططات الغامضة", "سرد القصص بالخرائط", "06"),
    ("التحول الزمني", "قوة الـ Morphing", "07"),
    ("أي فكرة ستختار؟", "اكتب رقمها في التعليقات", "★"),
]
CAPS = [
    (0.0, "سر احتفاظ المشاهد بالفيديو ليس في المؤثرات المعقدة،"),
    (4.72, "بل في اختيار سبع أفكار تتحرك بصرياً."),
    (9.5, "أولاً: تشريح الكوارث الهندسية"),
    (13.16, "ابدأ من المشهد الضخم"),
    (14.66, "واعمل زوماً سريعاً لأصغر تفصيل سبب المشكلة"),
    (19.8, "ثانياً: الخرائط والمقارنات"),
    (22.54, "حوّل الأرقام الجافة إلى قارات ومسارات تتحرك"),
    (27.2, "لتكشف الحجم الحقيقي أمام المشاهد"),
    (31.52, "ثالثاً: التلاعب النفسي"),
    (34.26, "استخدم المنظور العلوي والخطوط الضوئية"),
    (37.32, "لتشرح كيف تُصمم الأماكن لتسرق تركيزك"),
    (42.4, "رابعاً: اقتصاد الأشياء اليومية"),
    (45.92, "خط إنتاج متحرك"),
    (47.54, "يفكك سعر أي منتج"),
    (49.76, "ويوضح أرباح كل وسيط"),
    (53.16, "خامساً: سباق المقاييس والسرعات"),
    (56.94, "اجمع أشياء مستحيلة في مضمار واحد"),
    (60.02, "مع انسحاب مستمر للكاميرا"),
    (63.34, "سادساً: المخططات المعمارية"),
    (66.36, "أعد تمثيل أشهر السرقات والقصص الغامضة"),
    (70.14, "باستخدام خرائط الحركة وقصاصات الصحف"),
    (74.5, "سابعاً: تطور الأشياء عبر الزمن"),
    (78.02, "اجعل عنصراً واحداً في المنتصف"),
    (80.22, "يتحول بسلاسة ليروي قصة مئة عام"),
    (84.82, "احفظ الفيديو كمرجع"),
    (86.16, "واكتب لي في التعليقات"),
    (87.72, "رقم الفكرة التي ستبدأ بتطبيقها الآن!"),
]
ORDINALS = ("أولاً", "ثانياً", "ثالثاً", "رابعاً", "خامساً", "سادساً", "سابعاً")

# ---------- easing (Energetic personality: snappy, overshoot on entrances)
def clamp(x): return max(0.0, min(1.0, x))
def out_back(x, s=1.9):
    x = clamp(x) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2
def out_cubic(x): return 1 - (1 - clamp(x)) ** 3
def in_cubic(x): return clamp(x) ** 3

# ---------- title card (matches reference: framed panel + label strip with number box)
CWD, BODY, STRIP = 980, 330, 110
def fit(fontfn, text, maxw, start):
    s = start
    while s > 40:
        f = fontfn(s)
        if f.getlength(text, direction="rtl") <= maxw: return f
        s -= 4
    return fontfn(40)

def make_card(i):
    title, sub, num = CARDS[i]
    dark = i % 2 == 1
    bg, fg = (BLK, WHT) if dark else (ORA, BLK)
    if i == 8: bg, fg = YEL, BLK
    h = BODY + STRIP
    base = Image.new("RGBA", (CWD, h), bg + (255,))
    d = ImageDraw.Draw(base)
    lw = 4
    d.line([(0, 26), (CWD, 26)], fill=fg, width=lw)              # top rule
    d.line([(26, 0), (26, h)], fill=fg, width=lw)                # side rules (cross frame)
    d.line([(CWD - 26, 0), (CWD - 26, h)], fill=fg, width=lw)
    d.line([(0, BODY), (CWD, BODY)], fill=fg, width=lw)          # strip separator
    d.line([(170, BODY), (170, h)], fill=fg, width=lw)           # number box divider
    ttl = Image.new("RGBA", (CWD, BODY), (0, 0, 0, 0))
    td = ImageDraw.Draw(ttl)
    f = fit(kufam, title, CWD - 120, 150)
    td.text((CWD / 2, 26 + (BODY - 26) / 2), title, font=f, fill=fg, anchor="mm", direction="rtl")
    strip = Image.new("RGBA", (CWD, STRIP), (0, 0, 0, 0))
    sd = ImageDraw.Draw(strip)
    fs = fit(plex, sub, CWD - 260, 54)
    sd.text((CWD - 60, STRIP / 2), sub, font=fs, fill=fg, anchor="rm", direction="rtl")
    if num != "★":
        sd.text((98, STRIP / 2 + 2), num + ".", font=kufam(56), fill=fg, anchor="mm")
    else:
        cx, cy, R1, R2 = 98, STRIP / 2, 34, 14
        pts = [(cx + (R1 if k % 2 == 0 else R2) * math.sin(math.pi * k / 5),
                cy - (R1 if k % 2 == 0 else R2) * math.cos(math.pi * k / 5)) for k in range(10)]
        sd.polygon(pts, fill=fg)
    return base, ttl, strip

CARD_IMGS = [make_card(i) for i in range(9)]
CARD_X, CARD_Y = (W - CWD) // 2, 175

def card_frame(i, t):
    s, e = B[i], B[i + 1]
    lt = t - s
    base, ttl, strip = CARD_IMGS[i]
    h = BODY + STRIP
    c = base.copy()
    # stagger: body -> title (+0.10s) -> strip (+0.20s)
    pt = out_back((lt - 0.10) / 0.40, 1.4)
    if pt > 0:
        layer = Image.new("RGBA", c.size, (0, 0, 0, 0))
        layer.paste(ttl, (0, int(40 * (1 - pt))))
        a = layer.getchannel("A").point(lambda v: int(v * clamp((lt - 0.10) / 0.15)))
        layer.putalpha(a); c.alpha_composite(layer)
    ps = out_cubic((lt - 0.20) / 0.30)
    if ps > 0:
        layer = Image.new("RGBA", c.size, (0, 0, 0, 0))
        layer.paste(strip, (int(-60 * (1 - ps)), BODY))
        a = layer.getchannel("A").point(lambda v: int(v * ps))
        layer.putalpha(a); c.alpha_composite(layer)
    pe = out_back(lt / 0.45)
    scale = 0.86 + 0.14 * pe
    alpha = clamp(lt / 0.18)
    dy = -90 * (1 - pe)
    if i < 8:  # exit (accelerate), shorter than entrance
        px = in_cubic((t - (e - 0.28)) / 0.28)
        dy -= 70 * px; alpha *= 1 - px
    dy += 5 * math.sin(2 * math.pi * t / 3.2)  # ambient float
    if alpha <= 0.01: return None
    if abs(scale - 1) > 0.002:
        c = c.resize((max(1, int(CWD * scale)), max(1, int(h * scale))), Image.BILINEAR)
    if alpha < 1:
        c.putalpha(c.getchannel("A").point(lambda v: int(v * alpha)))
    x = int(W / 2 - c.width / 2); y = int(CARD_Y + h / 2 - c.height / 2 + dy)
    return c, x, y

# ---------- captions (IBM Plex Sans Arabic Bold, big, 2 lines max)
CAPF = plex(70)
def wrap(text, f, maxw):
    words = text.split(" "); lines = [""]
    for w_ in words:
        trial = (lines[-1] + " " + w_).strip()
        if f.getlength(trial, direction="rtl") <= maxw: lines[-1] = trial
        else: lines.append(w_)
    return lines

def make_caption(text):
    ordinal = text.split(":")[0] in ORDINALS
    f = CAPF
    lines = wrap(text, f, 900)
    while len(lines) > 2:
        f = plex(f.size - 4); lines = wrap(text, f, 900)
    if len(lines) == 2:  # balance the two lines (no orphan words)
        ws = text.split(" "); best = None
        for k in range(1, len(ws)):
            a, b = " ".join(ws[:k]), " ".join(ws[k:])
            m = max(f.getlength(a, direction="rtl"), f.getlength(b, direction="rtl"))
            if m <= 900 and (best is None or m < best[0]): best = (m, [a, b])
        if best: lines = best[1]
    lh = int(f.size * 1.55)
    widths = [f.getlength(l, direction="rtl") for l in lines]
    pw = int(max(widths)) + 90; ph = lh * len(lines) + 50
    im = Image.new("RGBA", (pw + 16, ph + 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 12, pw + 10, ph + 12), 26, fill=(0, 0, 0, 90))      # paper shadow
    panel = YEL if ordinal else BLK
    d.rounded_rectangle((0, 0, pw, ph), 26, fill=panel + (238,))
    fg = BLK if ordinal else WHT
    for k, l in enumerate(lines):
        d.text((pw / 2, 25 + lh * k + lh / 2), l, font=f, fill=fg, anchor="mm", direction="rtl")
    if not ordinal:
        d.rectangle((pw - 14, 22, pw - 6, ph - 22), fill=CY + (255,))           # accent bar
    return im

CAP_IMGS = [make_caption(c[1]) for c in CAPS]
CAP_BOTTOM = 1650

def caption_frame(t):
    idx = None
    for k, (s, _) in enumerate(CAPS):
        if t >= s: idx = k
    if idx is None: return None
    s = CAPS[idx][0]
    e = CAPS[idx + 1][0] if idx + 1 < len(CAPS) else DUR + 1
    lt = t - s
    p = out_back(lt / 0.30, 1.6)
    alpha = clamp(lt / 0.15) * (1 - clamp((t - (e - 0.12)) / 0.12))
    if alpha <= 0.01: return None
    im = CAP_IMGS[idx]
    sc = 0.9 + 0.1 * p
    if abs(sc - 1) > 0.002:
        im = im.resize((int(im.width * sc), int(im.height * sc)), Image.BILINEAR)
    if alpha < 1:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    x = int(W / 2 - im.width / 2); y = int(CAP_BOTTOM - im.height + 50 * (1 - p))
    return im, x, y

# ---------- outro number chips 1..7
CHIP = 118
def make_chip(n):
    cols = [YEL, CY, RED, ORA, YEL, CY, RED]
    im = Image.new("RGBA", (CHIP + 12, CHIP + 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((8, 10, CHIP + 8, CHIP + 10), fill=(0, 0, 0, 110))
    d.ellipse((0, 0, CHIP, CHIP), fill=cols[n - 1] + (255,), outline=BLK, width=6)
    d.text((CHIP / 2, CHIP / 2 + 4), str(n), font=kufam(72), fill=BLK, anchor="mm")
    return im
CHIPS = [make_chip(n) for n in range(1, 8)]

def draw_chips(fr, t):
    s = B[8] + 0.45
    gap = (CWD - 7 * CHIP) / 6
    for k in range(7):
        lt = t - s - k * 0.07  # stagger 70ms -> total 420ms
        if lt <= 0: continue
        p = out_back(lt / 0.35, 2.2)
        im = CHIPS[6 - k]  # RTL order: 1 on the right
        sc = max(0.05, p)
        im2 = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.BILINEAR)
        cx = CARD_X + CHIP / 2 + k * (CHIP + gap)
        bob = 6 * math.sin(2 * math.pi * (t * 0.9 + k * 0.14))
        fr.alpha_composite(im2, (int(cx - im2.width / 2), int(720 - im2.height / 2 + bob)))

# ---------- progress bar (7 ideas)
def draw_progress(d, t):
    x0, y0, bw, bh, g = CARD_X, 92, CWD, 16, 12
    segw = (bw - 6 * g) / 7
    for k in range(7):
        s, e = B[k + 1], B[k + 2]
        fill = clamp((t - s) / (e - s))
        xr = x0 + bw - k * (segw + g)          # RTL: idea 1 on the right
        xl = xr - segw
        d.rounded_rectangle((xl, y0, xr, y0 + bh), 8, fill=(255, 255, 255, 110), outline=(20, 20, 20, 160), width=2)
        if fill > 0:
            d.rounded_rectangle((xr - segw * fill, y0, xr, y0 + bh), 8, fill=YEL + (255,))

def frame(t):
    fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(fr)
    if t >= B[1]: draw_progress(d, t)
    # cut flash (secondary layer)
    for b in B[1:9]:
        if 0 <= t - b < 0.16:
            a = int(150 * (1 - (t - b) / 0.16))
            fr.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 250, a)))
    for i in range(9):
        if B[i] <= t < B[i + 1] + 0.001:
            r = card_frame(i, t)
            if r: fr.alpha_composite(r[0], (max(0, r[1]), max(0, r[2])))
    if t >= B[8]: draw_chips(fr, t)
    r = caption_frame(t)
    if r: fr.alpha_composite(r[0], (max(0, r[1]), max(0, r[2])))
    return fr

if PREVIEW:
    for t in PREVIEW:
        frame(t).save(os.path.join(ROOT, "build", f"ov_{t:05.2f}.png"))
else:
    out = sys.stdout.buffer
    for f in range(N):
        out.write(frame(f / FPS).tobytes())
