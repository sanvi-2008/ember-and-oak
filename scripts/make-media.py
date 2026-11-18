#!/usr/bin/env python3
"""
Builds every image and video asset for the Ember & Oak site.

  FFMPEG=~/bin/ffmpeg python3 scripts/make-media.py

Photography: Unsplash (free to use under the Unsplash License). The videos are
generated locally from those stills — multi-shot sequences with slow moves,
crossfades, grain and a vignette, ping-ponged so each loop is seamless.

Output goes to assets/images and assets/videos.
Requires Pillow and an ffmpeg binary (FFMPEG env var overrides the lookup).
"""

import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "images"
VID = ROOT / "assets" / "videos"
CACHE = ROOT / "reference" / "cache"      # downloaded originals
for d in (IMG, VID, CACHE):
    d.mkdir(parents=True, exist_ok=True)

CARD = (900, 1125)        # 4:5 menu cards
EDITORIAL = (1200, 1500)  # 4:5 editorial images

UNSPLASH = "https://images.unsplash.com/photo-{id}?w={w}&h={h}&q=84&fm=jpg&fit=crop"

# name: (unsplash photo id, size, vertical crop bias 0=top 0.5=middle 1=bottom)
STILLS = {
    "espresso":       ("1510707577719-ae7c14805e3a", CARD, 0.5),
    "americano":      ("1514432324607-a09d9b4aefdd", CARD, 0.5),

    "cappuccino":     ("1509042239860-f550ce710b93", CARD, 0.45),
    "latte":          ("1503481766315-7a586b20f66d", CARD, 0.5),
    "flat-white":     ("1541167760496-1628856ab772", CARD, 0.45),
    "mocha":          ("1534778101976-62847782c213", CARD, 0.5),
    "macchiato":      ("1592663527359-cf6642f54cff", CARD, 0.45),
    "brew-flight":    ("1498804103079-a6351b050096", CARD, 0.5),
    "cold-coffee":    ("1578314675249-a6910f80cc4e", CARD, 0.5),
    "iced-americano": ("1521302080334-4bebac2763a6", CARD, 0.5),
    "iced-latte":     ("1517701550927-30cf4ba1dba5", CARD, 0.5),
    "iced-mocha":     ("1461023058943-07fcbe16d735", CARD, 0.5),
    "croissant":      ("1555507036-ab1f4038808a", CARD, 0.55),
    "brownie":        ("1578985545062-69928b1d9587", CARD, 0.3),
    "blueberry-muffin": ("1607958996333-41aef7caefaa", CARD, 0.5),
    "cheesecake":     ("1533134242443-d4fd215305ad", CARD, 0.5),
    "cinnamon-roll":  ("1509365465985-25d11c17e812", CARD, 0.5),
    "chocolate-cookie": ("1558961363-fa8fdf82db35", CARD, 0.5),
    "waffle":         ("1568051243851-f9b136146e97", CARD, 0.5),
    "sourdough":      ("1509440159596-0249088772ff", CARD, 0.5),
    "interior":       ("1554118811-1e0d58224f24", EDITORIAL, 0.5),
    "friends":        ("1495474472287-4d71bcdd2085", EDITORIAL, 0.5),
    "brewing":        ("1442512595331-e89e73853f31", EDITORIAL, 0.5),
    "beans":          ("1447933601403-0c6688de566e", EDITORIAL, 0.5),
    "counter":        ("1521017432531-fbd92d768814", EDITORIAL, 0.5),
}

# Shared grade so all photography reads as one set.
TARGET_LUMA = 116.0
TARGET_SAT = 0.50
WARM = (1.035, 1.0, 0.955)


def fetch(photo_id: str, width: int, height: int) -> Path:
    out = CACHE / f"{photo_id}-{width}x{height}.jpg"
    if out.exists() and out.stat().st_size > 2000:
        return out
    url = UNSPLASH.format(id=photo_id, w=width, h=height)
    subprocess.run(["curl", "-sSL", "-m", "60", url, "-o", str(out)], check=True)
    if out.stat().st_size < 2000:
        raise RuntimeError(f"download failed: {photo_id}")
    return out


def cover(im: Image.Image, size: tuple[int, int], bias: float = 0.5) -> Image.Image:
    tw, th = size
    scale = max(tw / im.width, th / im.height)
    im = im.resize((max(tw, math.ceil(im.width * scale)), max(th, math.ceil(im.height * scale))), Image.LANCZOS)
    left = (im.width - tw) // 2
    top = int((im.height - th) * bias)
    return im.crop((left, top, left + tw, top + th))


def grade(im: Image.Image) -> Image.Image:
    """Grey-world white balance, luma/saturation match and a warm bias."""
    im = im.convert("RGB")
    r, g, b = im.split()
    means = [ch.resize((1, 1), Image.BOX).getpixel((0, 0)) for ch in (r, g, b)]
    overall = sum(means) / 3
    channels = []
    for ch, mean in zip((r, g, b), means):
        factor = 1.0 + (overall / max(mean, 1) - 1.0) * 0.45  # partial correction
        channels.append(ch.point(lambda v, f=factor: min(255, int(v * f))))
    im = Image.merge("RGB", channels)

    luma = im.convert("L").resize((1, 1), Image.BOX).getpixel((0, 0))
    im = ImageEnhance.Brightness(im).enhance(max(0.75, min(1.35, TARGET_LUMA / max(luma, 1))))

    hsv = im.convert("HSV")
    sat = hsv.split()[1].resize((1, 1), Image.BOX).getpixel((0, 0)) / 255
    im = ImageEnhance.Color(im).enhance(max(0.6, min(1.4, TARGET_SAT / max(sat, 0.01))))

    warm = Image.new("RGB", im.size, tuple(int(255 * c) for c in WARM))
    im = ImageChops.multiply(im, warm)
    return ImageEnhance.Contrast(im).enhance(1.06)


def build_stills() -> None:
    for name, (photo_id, size, bias) in STILLS.items():
        src = fetch(photo_id, size[0], size[1])
        im = cover(Image.open(src).convert("RGB"), size, bias)
        im = grade(im)
        im.save(IMG / f"{name}.jpg", quality=82, optimize=True, progressive=True)
        print(f"  image  {name}.jpg  {size[0]}x{size[1]}")


def build_vignette(size: tuple[int, int], strength: float = 0.6) -> Image.Image:
    w, h = size
    sw, sh = max(2, w // 12), max(2, h // 12)
    alpha = Image.new("L", (sw, sh), 0)
    px = alpha.load()
    for y in range(sh):
        ny = (y + 0.5) / sh * 2 - 1
        for x in range(sw):
            nx = (x + 0.5) / sw * 2 - 1
            r = math.sqrt((nx * 0.92) ** 2 + (ny * 0.92) ** 2)
            edge = min(1.0, max(0.0, (r - 0.52) / 0.62))
            px[x, y] = int(255 * (edge ** 1.6) * strength)
    alpha = alpha.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(w // 80))
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    overlay.putalpha(alpha)
    return overlay


def make_video(
    stills: list[str],
    out_name: str,
    size: tuple[int, int] = (1440, 810),
    seg_frames: int = 34,
    fade_frames: int = 10,
    fps: int = 24,
    zoom: float = 0.08,
    tint: tuple[int, int, int] = (30, 20, 12),
    tint_alpha: float = 0.12,
) -> None:
    ffmpeg = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg not found — set FFMPEG=/path/to/ffmpeg")

    w, h = size
    plates = []
    for name in stills:
        im = Image.open(IMG / f"{name}.jpg").convert("RGB")
        plates.append(cover(im, (int(w * 1.5), int(h * 1.5))))

    vig = build_vignette((w, h))
    tint_layer = Image.new("RGB", (w, h), tint)

    def render(index: int, progress: float) -> Image.Image:
        plate = plates[index]
        z = 1 + zoom * progress
        cw, ch = int(plate.width / z), int(plate.height / z)
        # alternate the drift direction per shot so cuts read as camera moves
        direction = 1 if index % 2 == 0 else -1
        cx = plate.width / 2 + direction * 0.03 * plate.width * (progress - 0.5)
        cy = plate.height / 2 - 0.02 * plate.height * (progress - 0.5)
        left = int(min(max(0, cx - cw / 2), plate.width - cw))
        top = int(min(max(0, cy - ch / 2), plate.height - ch))
        frame = plate.crop((left, top, left + cw, top + ch)).resize((w, h), Image.LANCZOS)
        frame = Image.blend(frame, tint_layer, tint_alpha)
        return ImageEnhance.Brightness(frame).enhance(1 + 0.03 * math.sin(2 * math.pi * progress))

    frames: list[Image.Image] = []
    for i in range(len(plates)):
        for f in range(seg_frames):
            frames.append(render(i, f / seg_frames))
        if i < len(plates) - 1:
            end_a = render(i, 1.0)
            start_b = render(i + 1, 0.0)
            for f in range(fade_frames):
                frames.append(Image.blend(end_a, start_b, (f + 1) / (fade_frames + 1)))

    # ping-pong so the loop closes on itself
    sequence = frames + frames[-2:0:-1]

    tmpdir = Path(tempfile.mkdtemp())
    for i, frame in enumerate(sequence):
        noise = Image.effect_noise((w, h), 26).convert("L")
        grain = Image.merge("RGB", (noise, noise, noise))
        frame = ImageChops.blend(frame, grain, 0.04)
        frame = Image.alpha_composite(frame.convert("RGBA"), vig).convert("RGB")
        frame.save(tmpdir / f"f{i:04d}.jpg", quality=90)

    out = VID / out_name
    subprocess.run(
        [
            ffmpeg, "-y", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(tmpdir / "f%04d.jpg"),
            "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
            "-crf", "31", "-preset", "slow", "-g", "48",
            "-movflags", "+faststart", "-an",
            str(out),
        ],
        check=True,
    )
    shutil.rmtree(tmpdir, ignore_errors=True)
    secs = len(sequence) / fps
    print(f"  video  {out_name}  {out.stat().st_size / 1024:.0f} KB  {w}x{h}  {secs:.1f}s  {len(sequence)}f")


def build_posters() -> None:
    ffmpeg = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    for clip, poster in (("hero-loop.mp4", "hero-poster.jpg"), ("ritual-loop.mp4", "ritual-poster.jpg")):
        subprocess.run(
            [ffmpeg, "-y", "-loglevel", "error", "-i", str(VID / clip), "-frames:v", "1", "-q:v", "4", str(VID / poster)],
            check=True,
        )
        print(f"  poster {poster}")


def main() -> None:
    print("stills")
    build_stills()
    print("videos")
    # Three-shot opens that read as a sequence of camera moves, not one frozen frame.
    # The hero stays on dark frames so the headline keeps its contrast.
    make_video(["beans", "espresso", "americano"], "hero-loop.mp4", zoom=0.1, tint=(30, 18, 10), tint_alpha=0.1)
    make_video(["brewing", "latte", "americano"], "ritual-loop.mp4", zoom=0.07, tint=(28, 20, 12), tint_alpha=0.12)
    build_posters()
    print("done")


if __name__ == "__main__":
    sys.exit(main())
