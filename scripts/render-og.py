#!/usr/bin/env python3
"""Generate the site's share card and raster icons with owned assets.

The vector source of the icon is the exact shared SVG. Pillow supersamples it for
browsers and devices that consume PNG. The checked-in font's license is in
assets/fonts/LICENSE.txt. Run python3 scripts/render-og.py after design edits.
"""
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
FONT = ROOT / "assets/fonts/Pretendard-Medium.otf"
PAPER, INK, MUTED = "#F7F7F5", "#171715", "#626260"
S = 2
circle = ElementTree.parse(PUBLIC / "favicon.svg").getroot()[0]
coral = circle.attrib["fill"]


def text(draw, x, y, value, size, color=INK):
    draw.text((x * S, y * S), value, font=ImageFont.truetype(str(FONT), size * S),
              fill=color, anchor="lt")


def render_og():
    width, height = 1200, 630
    image = Image.new("RGB", (width * S, height * S), PAPER)
    draw = ImageDraw.Draw(image)
    draw.ellipse((76 * S, 79 * S, 104 * S, 107 * S), fill=coral)
    text(draw, 123, 79, "pyospect", 27)
    text(draw, 76, 253, "pyospectui", 28, MUTED)
    text(draw, 76, 321, "한국어 제품을 위한", 64)
    text(draw, 76, 397, "디자인 시스템", 64)
    text(draw, 76, 533, "ui.pyospect.com", 24, MUTED)
    return image.resize((width, height), Image.Resampling.LANCZOS)


def render_icon(size, opaque=False):
    side = size * 4
    image = Image.new("RGBA", (side, side), PAPER if opaque else (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    x, y, r = (float(circle.attrib[k]) * side / 64 for k in ("cx", "cy", "r"))
    draw.ellipse((x - r, y - r, x + r, y + r), fill=coral)
    return image.resize((size, size), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    render_og().save(PUBLIC / "og.png", optimize=True)
    for name, size, opaque in [("favicon-32.png", 32, False), ("apple-touch-icon.png", 180, True), ("icon-512.png", 512, False)]:
        render_icon(size, opaque).save(PUBLIC / name, optimize=True)
