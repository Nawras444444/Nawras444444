#!/usr/bin/env python3
"""Crop a region from the source poster and inline it into an HTML template.

Usage:
  crop_inline.py POSTER.jpg TEMPLATE.html OUT.html --box L,T,R,B [--scale 2] [--token __IMG__]

--box is in source-image pixels. The crop is upscaled (default 2x) so it stays
sharp on retina screens, then embedded as a base64 JPEG data URI wherever the
token appears in the template.
"""
import argparse, base64, io
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("poster"); ap.add_argument("template"); ap.add_argument("out")
ap.add_argument("--box", required=True)
ap.add_argument("--scale", type=float, default=2.0)
ap.add_argument("--token", default="__IMG__")
ap.add_argument("--quality", type=int, default=88)
a = ap.parse_args()

l, t, r, b = (int(v) for v in a.box.split(","))
im = Image.open(a.poster).convert("RGB").crop((l, t, r, b))
if a.scale != 1:
    im = im.resize((round(im.width * a.scale), round(im.height * a.scale)), Image.LANCZOS)
buf = io.BytesIO(); im.save(buf, "JPEG", quality=a.quality)
uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

html = open(a.template, encoding="utf-8").read()
if a.token not in html:
    raise SystemExit(f"token {a.token} not found in {a.template}")
open(a.out, "w", encoding="utf-8").write(html.replace(a.token, uri))
print(f"wrote {a.out} ({len(uri)//1024} KB image, crop {im.size})")
