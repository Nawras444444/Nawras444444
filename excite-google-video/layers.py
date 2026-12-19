# Prepare per-shot layers: brand-orange grade, text clean-up, cut-out elements (RGBA) + inpainted backgrounds.
import json, numpy as np, cv2
from PIL import Image

E = {  # moving elements in shot pixels (1080x1920). inpaint=px to fill behind the element, key=drop orange around it
 'S01': [dict(n='tag', poly=[(803,559),(833,512),(920,515),(966,559),(986,768),(824,791)], inpaint=12, feather=2)],
 'S02': [dict(n='palm', poly=[(545,595),(650,595),(712,690),(720,770),(700,850),(630,875),(545,870)], feather=12)],
 'S03': [dict(n='fing', poly=[(378,1150),(470,1118),(560,1108),(600,1140),(565,1275),(470,1268),(375,1205)], feather=8, inpaint=14)],
 'S05': [dict(n='handR', poly=[(568,792),(698,786),(704,878),(582,884)], feather=8),
         dict(n='handL', poly=[(456,848),(586,850),(592,948),(456,948)], feather=8)],
 'S06': [dict(n='card', poly=[(446,536),(566,536),(566,664),(446,664)], feather=3)],
 'S07': [dict(n=f'fan{i}', circle=c, feather=2) for i, c in enumerate([(410,403,56), (571,406,56), (410,938,52), (563,934,52)])],
 'S08': [dict(n='coin', ellipse=(445,1472,33,22), inpaint=10, feather=2)],
 'S09': [dict(n='fist', poly=[(236,596),(334,596),(338,694),(236,694)], feather=10)],
 'S10': [dict(n='pen', poly=[(634,1066),(652,1058),(832,1116),(830,1150),(810,1154),(636,1092)], inpaint=10, feather=2)],
 'S11': [dict(n='hand', poly=[(326,1132),(378,1086),(392,1020),(418,1024),(470,1098),(540,1112),(566,1212),(522,1250),(336,1246)], inpaint=14, feather=8)],
 'S12': [dict(n='drawer', poly=[(92,1288),(1004,1288),(1004,1516),(92,1516)], inpaint=26, feather=3)],
 'S14': [dict(n='paper', poly=[(386,968),(630,896),(894,1150),(610,1274)], inpaint=14, feather=3),
         dict(n='hand', poly=[(366,893),(452,876),(534,898),(540,988),(470,998),(376,992)], feather=3, static=True)],
 'S15': [dict(n='panL', poly=[(336,982),(352,982),(428,1188),(426,1248),(274,1248),(272,1188)], feather=3),
         dict(n='panR', poly=[(596,922),(610,922),(666,1118),(664,1184),(524,1184),(526,1118)], inpaint=12, feather=3)],
 'S16': [dict(n='arm', poly=[(0,1000),(60,930),(240,678),(330,656),(500,686),(566,700),(474,852),(424,1002),(302,1084),(164,1232),(60,1440),(0,1440)], inpaint=18, feather=6)],
 'S18': [dict(n='arrow', poly=[(196,660),(580,640),(590,700),(560,800),(196,800)], inpaint=8, feather=2, key=True)],
 'S19': [dict(n='woman', poly=[(800,478),(872,468),(902,560),(962,608),(1002,800),(988,900),(952,962),(942,1150),(962,1342),(902,1384),(828,1374),(798,1150),(758,940),(716,900),(728,618),(788,578)], inpaint=12, feather=3)],
 'S20': [dict(n='env', poly=[(306,1086),(796,1086),(796,1386),(306,1386)], feather=6)],
 'S21': [dict(n='board', poly=[(204,958),(300,948),(480,958),(560,988),(560,1100),(470,1282),(300,1272),(204,1100)], inpaint=16, feather=14)],
 'S22': [dict(n='paperA', poly=[(444,128),(500,-4),(768,-4),(668,230)], inpaint=10, feather=3),
         dict(n='paperB', poly=[(198,332),(428,268),(634,520),(418,606)], inpaint=10, feather=3)],
 'S24': [dict(n='cork', poly=[(444,766),(578,766),(578,902),(444,902)], inpaint=6, feather=2, key=True)],
 'S25': [dict(n='man', poly=[(560,398),(642,392),(692,458),(762,558),(802,700),(822,900),(802,1000),(842,1300),(902,1520),(902,1612),(758,1622),(700,1562),(600,1582),(558,1500),(618,1250),(600,1002),(428,992),(328,922),(318,738),(378,638),(500,578)], inpaint=12, feather=2, key=True)],
 'S26': [dict(n='env', poly=[(350,828),(400,812),(472,818),(604,838),(612,1022),(352,1028)], inpaint=12, feather=8)],
 'S27': [dict(n=f'coin{i}', poly=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)], inpaint=6, feather=2, key=True) for i, (x0,y0,x1,y1) in
         enumerate([(388,100,486,236),(396,246,524,336),(522,340,634,480),(392,478,520,574),(474,580,612,678)])],
 'S28': [dict(n='bike', poly=[(640,1196),(850,1196),(850,1580),(640,1580)], inpaint=14, feather=2, key=False, sticker=True)],
 'S29': [dict(n='coin', ellipse=(245,900,42,14), feather=3)],
 'S30': [dict(n='fog', circle=(392,713,94), feather=3)],
 'S31': [dict(n='key', poly=[(488,772),(510,760),(532,778),(556,814),(548,830),(528,826),(496,798)], inpaint=6, feather=2)],
 'S32': [dict(n='pen', poly=[(156,978),(186,970),(420,1064),(416,1094),(390,1098),(154,1008)], inpaint=10, feather=2),
         dict(n='chair', poly=[(220,350),(820,350),(820,800),(220,800)], feather=3, key=True, inpaint=8)],
}
TEXT = {'S10': [(414,1100),(500,1060),(524,1070),(532,1096),(440,1134),(416,1128)], 'S19': [(252,596),(338,596),(338,620),(252,620)]}
SRC, DST = np.array([175, 58, 0]), np.array([194, 65, 12])  # image orange -> brand #C2410C

def grade(a):
    d = np.linalg.norm(a - SRC, axis=2)
    w = np.clip(1 - (d - 14) / 26, 0, 1)[..., None]
    return np.clip(a + w * (DST - SRC), 0, 255)

def mask_of(e, shape):
    m = np.zeros(shape[:2], np.uint8)
    if 'poly' in e: cv2.fillPoly(m, [np.array(e['poly'], np.int32)], 255)
    if 'circle' in e: cv2.circle(m, e['circle'][:2], e['circle'][2], 255, -1)
    if 'ellipse' in e: x, y, rx, ry = e['ellipse']; cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, 255, -1)
    return m

if __name__ == '__main__':
    meta = {}
    for k in range(1, 33):
        s = f'S{k:02d}'
        src = np.asarray(Image.open(f'shots/{s}.png').convert('RGB')).astype(float)
        a = grade(src); bgr = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2BGR)
        if s in TEXT:  # no letters inside images: paint them out
            m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.array(TEXT[s], np.int32)], 255)
            bgr = cv2.inpaint(bgr, cv2.dilate(m, np.ones((5, 5), np.uint8)), 7, cv2.INPAINT_TELEA)
        clean = bgr.copy(); bg = bgr.copy(); meta[s] = []
        for e in E.get(s, []):
            m = mask_of(e, a.shape)
            alpha = cv2.GaussianBlur(m.astype(float), (0, 0), e.get('feather', 2)) / 255 if e.get('feather') else m / 255.
            if e.get('key'):  # element sits on flat orange: drop the orange around it
                d = np.linalg.norm(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB).astype(float) - DST, axis=2)
                alpha = alpha * np.clip((d - 18) / 30, 0, 1)
            rgba = np.dstack([cv2.cvtColor(clean, cv2.COLOR_BGR2RGB), (alpha * 255).astype(np.uint8)])
            ys, xs = np.nonzero(rgba[..., 3]); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1  # crop to the element
            Image.fromarray(rgba[y0:y1, x0:x1].astype(np.uint8)).save(f'layers/{s}_{e["n"]}.png')
            if e.get('inpaint'):
                r = e['inpaint']; bg = cv2.inpaint(bg, cv2.dilate(m, np.ones((2 * r + 1, 2 * r + 1), np.uint8)), 9, cv2.INPAINT_TELEA)
            meta[s].append({'n': e['n'], 'static': bool(e.get('static')), 'box': [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]})
        cv2.imwrite(f'layers/{s}.jpg', bg, [cv2.IMWRITE_JPEG_QUALITY, 95])
        print(s, [x['n'] for x in meta[s]], flush=True)
    json.dump(meta, open('layers/meta.json', 'w'))
