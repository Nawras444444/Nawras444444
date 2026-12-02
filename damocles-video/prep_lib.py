"""Image helpers for the Damocles scene plates.

All coordinates are in source-image pixels (768 x 1376). Images are float32 BGR in 0..1.
"""
import cv2
import numpy as np

SRC_W, SRC_H = 768, 1376
UP = 2  # plates and cutouts are saved at 2x (Lanczos) for crisp 1080p output


def load(path):
    return cv2.imread(path).astype(np.float32) / 255.0


def save_jpg(path, img, q=94):
    up = cv2.resize(img, (SRC_W * UP, SRC_H * UP), interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(path, np.clip(up * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])


def save_rgba(path, img, alpha, pad=4, pad_bottom=0):
    """Save img*alpha cropped to the alpha bbox at 2x. Returns bbox (x0,y0,x1,y1) in src px."""
    ys, xs = np.where(alpha > 0.004)
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, SRC_W)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, SRC_H)
    rgb = img[y0:y1, x0:x1]
    a = alpha[y0:y1, x0:x1]
    if pad_bottom:
        rgb = np.concatenate([rgb, np.repeat(rgb[-1:], pad_bottom, 0)], 0)
        a = np.concatenate([a, np.repeat(a[-1:], pad_bottom, 0)], 0)
        y1 += pad_bottom
    rgba = np.dstack([rgb, a])
    h, w = rgba.shape[:2]
    rgba = cv2.resize(rgba, (w * UP, h * UP), interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(path, np.clip(rgba * 255, 0, 255).astype(np.uint8))
    return [int(x0), int(y0), int(x1), int(y1)]


def pullpush(img, known):
    """Smooth hole filling: push-pull pyramid interpolation of the known pixels."""
    known = known.astype(np.float32)
    I = img * known[..., None]
    W = known.copy()
    pyr = []
    while min(W.shape) > 3:
        pyr.append((I, W))
        h, w = W.shape
        sz = (max(1, w // 2), max(1, h // 2))
        I = cv2.resize(I, sz, interpolation=cv2.INTER_AREA)
        W = cv2.resize(W, sz, interpolation=cv2.INTER_AREA)
    C = I / np.maximum(W, 1e-8)[..., None]
    for I, W in reversed(pyr):
        h, w = W.shape
        up = cv2.resize(C, (w, h), interpolation=cv2.INTER_LINEAR)
        up = cv2.GaussianBlur(up, (0, 0), 1.2)
        Wc = np.clip(W, 0, 1)[..., None]
        C = I + (1 - Wc) * up
    return C


def ell(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def rect_mask(boxes):
    m = np.zeros((SRC_H, SRC_W), np.uint8)
    for x0, y0, x1, y1 in boxes:
        m[y0:y1, x0:x1] = 1
    return m


def diff_mask(img, box_m, thr, dil):
    """Pixels inside box_m that differ from the background interpolated from outside the box."""
    B0 = pullpush(img, 1 - box_m)
    D = np.linalg.norm(img - B0, axis=2)
    t = ((D > thr) & (box_m > 0)).astype(np.uint8)
    if dil:
        t = cv2.dilate(t, ell(dil))
    return t


def fill(img, hole, seed=0, feather=2.0, grain=True, known_ok=None):
    """Fill hole (uint8 0/1) with push-pull background + matched grain."""
    h = hole.astype(np.float32)
    if feather:
        h = np.clip(cv2.GaussianBlur(h, (0, 0), feather) * 1.6, 0, 1)
        h = np.maximum(h, hole.astype(np.float32))
    known = (h < 0.02).astype(np.float32)
    if known_ok is not None:
        known *= known_ok.astype(np.float32)
    C = pullpush(img, known)
    if grain:
        hp = img - cv2.GaussianBlur(img, (0, 0), 1.5)
        ring = cv2.dilate(hole, ell(14)) - cv2.dilate(hole, ell(4))
        v = np.abs(hp[ring > 0]).ravel() if ring.sum() > 50 else np.array([0.006])
        sd = float(np.clip(1.4826 * np.median(v), 0.003, 0.014))
        rng = np.random.default_rng(seed)
        n = rng.normal(0, sd, img.shape[:2]).astype(np.float32)
        C = C + n[..., None] * 0.9
    return img * (1 - h[..., None]) + C * h[..., None]


def sat_lum(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)  # float: H 0..360, S 0..1, V 0..1
    return hsv[..., 0], hsv[..., 1], hsv[..., 2]


def gold_mask(img, smin=0.35, vmin=0.25):
    H, S, V = sat_lum(img)
    return ((H > 20) & (H < 65) & (S > smin) & (V > vmin)).astype(np.uint8)


def fill_holes(m):
    m = m.astype(np.uint8).copy()
    h, w = m.shape
    ff = m.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 1)
    return m | (1 - ff)


def matte(img, bg, hard, lo=0.03, hi=0.14, core_erode=2):
    """Difference matte against a clean background, forced opaque in the object core."""
    D = np.linalg.norm(img - bg, axis=2)
    a = np.clip((D - lo) / (hi - lo), 0, 1)
    core = cv2.erode(fill_holes(hard), ell(core_erode)).astype(np.float32)
    zone = cv2.dilate(hard, ell(8)).astype(np.float32)
    return np.maximum(a * zone, core)
