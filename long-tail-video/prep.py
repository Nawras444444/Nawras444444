"""Split each scene image into a clean background plate + separate text layers.

Text is baked into the source images. For every text box we detect the bright
glyph strokes (top-hat), inpaint them out of the plate, and store the
difference as an RGBA layer so the canvas renderer can animate it on its own.
"""
import json
import sys
import cv2
import numpy as np

SRC = "src"
OUT = "assets"
SCALE = 1080 / 768  # source 768x1376 -> 1080x1935

# boxes in source pixels: name -> (x0, y0, x1, y1, dilate)
LAYERS = {
    "s1": {"top": (70, 165, 700, 227, 6), "head": (55, 228, 712, 518, 14)},
    "s2": {"head": (222, 398, 732, 654, 7), "sub": (232, 656, 726, 722, 7)},
    "s3": {"head": (45, 150, 350, 336, 6), "sub": (45, 352, 350, 446, 5)},
    "s4": {"head": (112, 626, 662, 709, 7), "sub": (150, 711, 612, 766, 6)},
    "s5": {"head": (66, 922, 712, 1142, 12)},
    "s6": {"l1": (95, 180, 670, 329, 7), "l2": (60, 330, 704, 456, 7)},
    "s7": {"top": (345, 193, 728, 247, 6), "head": (318, 249, 728, 452, 14)},
    "s8": {"sub": (55, 1053, 712, 1162, 10)},
    "s9": {"head": (60, 318, 706, 507, 11), "sub": (55, 508, 712, 606, 13)},
}


def text_mask(img, box):
    x0, y0, x1, y1, dil = box
    P = 48  # pad so glyphs cut by the box edge are still seen as thin strokes
    h, w = img.shape[:2]
    px0, py0, px1, py1 = max(0, x0 - P), max(0, y0 - P), min(w, x1 + P), min(h, y1 + P)
    lum = img[py0:py1, px0:px1].max(axis=2).astype(np.float32)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (65, 65))
    opened = cv2.morphologyEx(lum, cv2.MORPH_OPEN, k)
    th = lum - opened
    base = np.percentile(lum[P:-P or None, P:-P or None], 40)
    m = ((th > 38) | (lum > base + 70)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * dil + 1, 2 * dil + 1)))
    full = np.zeros(img.shape[:2], np.uint8)
    full[py0:py1, px0:px1] = m
    keep = np.zeros_like(full)
    keep[y0:y1, x0:x1] = 255
    G = 22  # the plate mask may spill slightly past the box to catch cut glyphs
    loose_keep = np.zeros_like(full)
    loose_keep[max(0, y0 - G):y1 + G, max(0, x0 - G):x1 + G] = 255
    return full & keep, full & loose_keep


def up(a, interp=cv2.INTER_LANCZOS4):
    h, w = a.shape[:2]
    return cv2.resize(a, (round(w * SCALE), round(h * SCALE)), interpolation=interp)


def sharpen(a):
    blur = cv2.GaussianBlur(a, (0, 0), 1.2)
    return cv2.addWeighted(a, 1.35, blur, -0.35, 0)


def bars_layer():
    """S5 growth bars sit on a smooth card: rebuild the card under them by
    column-wise interpolation, store bars as RGBA so they can grow."""
    x0, y0, x1, y1 = 405, 780, 668, 926
    plate = cv2.imread(f"{OUT}/s5_plate.jpg")  # already 1080-scale
    img = cv2.imread(f"{SRC}/s5.jpg").astype(np.float32)
    top = cv2.GaussianBlur(img[y0 - 4:y0, x0:x1].mean(0)[None], (0, 0), 4)[0]
    left = img[y0:y1, x0 - 9:x0 - 2].mean(1)  # card column beside the bars
    left = cv2.GaussianBlur(left[:, None], (0, 0), 6)[:, 0]
    top[:24] = top[24]  # first columns touch a gem tile
    ref = np.median(left[12:36], axis=0)
    left[:12] = ref
    card = np.clip(top[None] + (left - ref)[:, None], 0, 255)
    orig = img[y0:y1, x0:x1]
    diff = np.abs(orig - card).max(axis=2) / 255
    a = np.clip((diff - 0.04) * 3.0, 0, 1)
    a3 = np.maximum(a[..., None], 1e-3)
    col = np.clip((orig - card * (1 - a3)) / a3, 0, 255)
    rgba = up(np.dstack([col, a * 255]).astype(np.uint8))
    cv2.imwrite(f"{OUT}/s5_bars.png", rgba)
    # bake the empty card into the plate
    X0, Y0 = round(x0 * SCALE), round(y0 * SCALE)
    cu = up(card.astype(np.uint8))
    h, w = cu.shape[:2]
    fe = np.ones((h, w), np.float32)
    fe = cv2.GaussianBlur(cv2.copyMakeBorder(fe[24:-24, 24:-24], 24, 24, 24, 24, cv2.BORDER_CONSTANT, value=0), (0, 0), 12)[..., None]
    reg = plate[Y0:Y0 + h, X0:X0 + w].astype(np.float32)
    plate[Y0:Y0 + h, X0:X0 + w] = (reg * (1 - fe) + cu * fe).astype(np.uint8)
    cv2.imwrite(f"{OUT}/s5_plate.jpg", plate, [cv2.IMWRITE_JPEG_QUALITY, 95])
    return [X0, Y0, w, h]


def main():
    import os
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    debug = "--debug" in sys.argv
    for s, layers in LAYERS.items():
        img = cv2.imread(f"{SRC}/{s}.jpg")
        allm = np.zeros(img.shape[:2], np.uint8)
        masks = {}
        for name, box in layers.items():
            m, loose = text_mask(img, box)
            masks[name] = m
            allm |= loose
        clean = cv2.inpaint(img, allm, 9, cv2.INPAINT_TELEA)
        # soften inpaint seams
        sm = cv2.GaussianBlur(clean, (0, 0), 6)
        feather = cv2.GaussianBlur(allm, (0, 0), 4).astype(np.float32)[..., None] / 255
        clean = (clean * (1 - feather) + sm * feather).astype(np.uint8)
        cv2.imwrite(f"{OUT}/{s}_plate.jpg", sharpen(up(clean)), [cv2.IMWRITE_JPEG_QUALITY, 95])
        meta[s] = {}
        for name, box in layers.items():
            x0, y0, x1, y1, _ = box
            m = cv2.GaussianBlur(masks[name], (0, 0), 1.5).astype(np.float32) / 255
            o = img.astype(np.float32)
            c = clean.astype(np.float32)
            diff = np.abs(o - c).max(axis=2) / 255
            a = np.clip(diff * 2.2, 0, 1) * m
            a3 = np.maximum(a[..., None], 1e-3)
            col = np.clip((o - c * (1 - a3)) / a3, 0, 255)
            rgba = np.dstack([col, a * 255]).astype(np.uint8)[y0:y1, x0:x1]
            rgba = up(rgba)
            rgba[..., :3] = sharpen(rgba[..., :3])
            cv2.imwrite(f"{OUT}/{s}_{name}.png", rgba)
            meta[s][name] = [round(v * SCALE) for v in (x0, y0, x1 - x0, y1 - y0)]
        if debug:
            dbg = img.copy()
            for name, (x0, y0, x1, y1, _) in layers.items():
                cv2.rectangle(dbg, (x0, y0), (x1, y1), (0, 0, 255), 2)
            mk = cv2.cvtColor(allm, cv2.COLOR_GRAY2BGR)
            cv2.imwrite(f"debug/{s}.jpg", np.hstack([dbg, mk, clean]))
    meta["s5"]["bars"] = bars_layer()
    json.dump(meta, open(f"{OUT}/layers.json", "w"), indent=1)
    print("ok", json.dumps(meta))


if __name__ == "__main__":
    main()
