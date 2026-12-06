#!/usr/bin/env python3
"""Knock out logo plates and isolate product bottles."""
from collections import deque
from pathlib import Path
from PIL import Image

ROOT = Path("/Users/dhrumildhanesha/Projects/bistar-water")
ORIG = Path("/Users/dhrumildhanesha/.cursor/projects/empty-window/assets")
LOGO = ROOT / "public/images/logos"
PROD = ROOT / "public/images/products"


def flood_alpha(im: Image.Image, max_dist: float, softness: float = 18) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seeds = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)]
    visited = bytearray(w * h)
    q = deque()

    def dist(a, b):
        return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5

    samples = [px[x, y][:3] for x, y in seeds]
    bg = tuple(sum(c[i] for c in samples) // len(samples) for i in range(3))

    for x, y in seeds:
        q.append((x, y))
        visited[y * w + x] = 1

    while q:
        x, y = q.popleft()
        r, g, b, a = px[x, y]
        d = dist((r, g, b), bg)
        if d > max_dist + softness:
            continue
        alpha = 0 if d <= max_dist else int(255 * (d - max_dist) / softness)
        px[x, y] = (r, g, b, min(a, alpha))
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny * w + nx]:
                visited[ny * w + nx] = 1
                q.append((nx, ny))
    return im


def trim(im: Image.Image, pad: int = 12) -> Image.Image:
    bbox = im.split()[-1].point(lambda p: 255 if p > 12 else 0).getbbox()
    if not bbox:
        return im
    l, t, r, b = bbox
    l, t = max(0, l - pad), max(0, t - pad)
    r, b = min(im.width, r + pad), min(im.height, b + pad)
    return im.crop((l, t, r, b))


def process_logo(src: Path, dst: Path, max_dist: float):
    im = flood_alpha(Image.open(src), max_dist=max_dist)
    im = trim(im, pad=16)
    im.save(dst)
    print("logo", dst.name, im.size)


def process_product(src: Path, dst: Path, max_dist: float):
    im = flood_alpha(Image.open(src), max_dist=max_dist)
    im = trim(im, pad=20)
    im.save(dst)
    print("product", dst.name, im.size)


def extract(src: Path, box, dst: Path, max_dist: float):
    im = Image.open(src).convert("RGBA")
    crop = im.crop(box)
    crop = flood_alpha(crop, max_dist=max_dist, softness=22)
    crop = trim(crop, pad=10)
    crop.save(dst)
    print("extract", dst.name, crop.size, "from", src.name)


def main():
    process_logo(LOGO / "bistar-water.png", LOGO / "bistar-water.png", 38)
    process_logo(LOGO / "bistar-wordmark.png", LOGO / "bistar-wordmark.png", 28)
    process_logo(LOGO / "bistar.png", LOGO / "bistar-pro.png", 38)
    process_logo(LOGO / "rewake.png", LOGO / "rewake.png", 32)
    process_logo(LOGO / "max.png", LOGO / "max.png", 32)

    black_products = [
        "bistar-1l.png",
        "bistar-200ml.png",
        "bistar-500ml.png",
        "bistar-premium.png",
        "fizzy-sprity.png",
        "happy-appy.png",
        "kutchhi-jeera.png",
        "mango.png",
        "pineapple.png",
        "poppy-orange.png",
        "pure-malt.png",
        "rewake-1l.png",
        "rewake-hero.png",
    ]
    for name in black_products:
        process_product(PROD / name, PROD / name, 26)

    process_product(PROD / "rewake-500ml.png", PROD / "rewake-500ml.png", 28)

    shots = ORIG
    # Happy Appy + Coke Star
    coke = shots / "Screenshot_2026-08-18_at_5.43.53_PM-8bdf4a23-5bb0-4862-aaa8-3c42f996a61d.png"
    extract(coke, (530, 55, 760, 470), PROD / "coke-star.png", 42)

    # Mango + Limbu Soda
    limbu = shots / "Screenshot_2026-08-18_at_5.44.20_PM-988b680a-ad16-499b-9c9c-7a6b9dd9a10e.png"
    extract(limbu, (530, 55, 760, 500), PROD / "limbu-soda.png", 42)

    # Scan remaining two-panel screenshots for Citrusy / Frutico / Sadi Soda
    citrus = shots / "Screenshot_2026-08-18_at_5.43.48_PM-8485135d-bf4a-499c-820e-34e019db7e84.png"
    extract(citrus, (40, 55, 270, 490), PROD / "_crop-a.png", 42)
    extract(citrus, (530, 55, 760, 490), PROD / "_crop-b.png", 42)

    frut = shots / "Screenshot_2026-08-18_at_5.44.26_PM-823d06eb-6b6f-4275-9628-6f44c3dc256c.png"
    extract(frut, (40, 55, 270, 490), PROD / "_crop-c.png", 42)
    extract(frut, (530, 55, 760, 490), PROD / "_crop-d.png", 42)

    extra = shots / "Screenshot_2026-08-18_at_5.44.33_PM-6b776adc-7386-4c7e-a7d2-c26d9f5e2cad.png"
    extract(extra, (40, 55, 270, 480), PROD / "_crop-e.png", 42)
    extract(extra, (530, 55, 760, 480), PROD / "_crop-f.png", 42)


if __name__ == "__main__":
    main()
