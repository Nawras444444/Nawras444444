"""Cut the 6 grid sheets into single panels. Boxes measured from divider lines (x0,y0,x1,y1)."""
import sys, os
from PIL import Image

BOXES = {
    'g1': {'watashi': (0, 0, 381, 457), 'atashi': (384, 0, 768, 457),
           'atai': (0, 460, 381, 916), 'asshi': (384, 460, 768, 916),
           'watakushi': (0, 919, 381, 1376), 'atakushi': (384, 919, 768, 1376)},
    # g2 has no divider lines: inset a few px so neighbour edges do not show
    'g2': {'ore': (0, 0, 382, 455), 'ora': (386, 0, 768, 455),
           'boku': (0, 462, 382, 914), 'oresama': (386, 462, 768, 914),
           'bokuchan': (0, 921, 382, 1376), 'jibun': (386, 921, 768, 1376)},
    'g3': {'uchi': (27, 29, 258, 678), 'oira': (269, 29, 500, 678), 'washi': (511, 29, 742, 678),
           'ware': (27, 695, 258, 1342), 'wagahai': (269, 695, 500, 1342), 'sessha': (511, 695, 742, 1342)},
    # g4 middle-left panel is a duplicate "wate" label on the wrong drawing: skipped
    'g4': {'sesshou': (0, 0, 385, 458), 'soregashi': (388, 0, 768, 458), 'wate': (388, 461, 768, 915),
           'ate': (0, 919, 252, 1376), 'wai': (255, 919, 513, 1376), 'achiki': (516, 919, 768, 1376)},
    'g5': {'warawa': (2, 5, 253, 685), 'maro': (258, 5, 510, 685), 'oidon': (515, 5, 766, 685),
           'kochira': (2, 691, 253, 1371), 'touhou': (258, 691, 510, 1371), 'shousei': (515, 691, 766, 1371)},
    'g6': {'temae': (0, 0, 381, 685), 'watashi_cu': (387, 0, 768, 342), 'atashi_cu': (387, 347, 768, 685),
           'atai_dyn': (0, 691, 252, 1376), 'asshi_sil': (257, 691, 511, 1376), 'watashi_fin': (516, 691, 768, 1376)},
}
if __name__ == '__main__':
    SRC, OUT = sys.argv[1], sys.argv[2]
    os.makedirs(OUT, exist_ok=True)
    for g, boxes in BOXES.items():
        im = Image.open(os.path.join(SRC, f'{g}.jpg')).convert('RGB')
        for name, box in boxes.items():
            im.crop(box).save(os.path.join(OUT, f'{g}_{name}.png'))
    print('ok', sum(len(b) for b in BOXES.values()), 'panels')
