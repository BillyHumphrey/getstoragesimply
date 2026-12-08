#!/usr/bin/env python3
"""Rebuild the optimized site photos in src/assets/photos/ from full-size Pexels downloads.

Usage: python3 scripts/build-photos.py <folder with full-<pexels-id>.jpg files>
Sources, photographers and licence are listed in CREDITS.md and src/_data/photos.json.
Crops are centred on a focal point so the subject survives the wide banner crop.
"""
import json, sys, os
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "photos")
DATA = os.path.join(os.path.dirname(__file__), "..", "src", "_data", "photos.json")
os.makedirs(OUT, exist_ok=True)
photos = json.load(open(DATA))["photos"]

# variant -> (aspect w/h, widths)
VARIANTS = {
    "hero": (5 / 4, [1000, 640]),
    "wide": (16 / 7, [1400, 900, 560]),
    "card": (3 / 2, [720, 480]),
}

def crop(im, aspect, fx, fy):
    w, h = im.size
    if w / h > aspect:
        nw, nh = int(h * aspect), h
    else:
        nw, nh = w, int(w / aspect)
    x = min(max(int(fx * w - nw / 2), 0), w - nw)
    y = min(max(int(fy * h - nh / 2), 0), h - nh)
    return im.crop((x, y, x + nw, y + nh))

for key, p in photos.items():
    im = Image.open(os.path.join(SRC, f"full-{p['pexelsId']}.jpg")).convert("RGB")
    fx, fy = p["focal"]
    for variant in p["variants"]:
        aspect, widths = VARIANTS[variant]
        c = crop(im, aspect, fx, fy)
        for w in widths:
            h = round(w / aspect)
            c.resize((w, h), Image.LANCZOS).save(
                os.path.join(OUT, f"{key}-{variant}-{w}.webp"), "WEBP", quality=76, method=6
            )
            print(key, variant, w, h)
