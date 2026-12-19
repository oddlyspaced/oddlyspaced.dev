"""Generate public/og.png, the 1200x630 social preview card.

Run: uv run --with fonttools --with brotli --with pillow scripts/make_og.py
"""

import io
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"
W, H, PAD = 1200, 630, 88
BG, FG, MUTED = "#1c1c1c", "#f2f2ef", "#9a9a96"


def inter(weight: int, size: int) -> ImageFont.FreeTypeFont:
    font = TTFont(SRC)
    font.flavor = None
    buf = io.BytesIO()
    instantiateVariableFont(font, {"wght": weight}).save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size=size)


def main() -> None:
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((PAD, 250), "Hardik Srivastava", font=inter(600, 92), fill=FG, anchor="ls")
    d.text((PAD, 330), "Senior Engineer at Swish. Experiments, learnings", font=inter(400, 38), fill=MUTED, anchor="ls")
    d.text((PAD, 382), "and open source work.", font=inter(400, 38), fill=MUTED, anchor="ls")
    d.text((PAD, H - PAD), "oddlyspaced.dev", font=inter(500, 34), fill=FG, anchor="ls")
    mark = Image.open(ROOT / "public/icon-192.png").convert("RGBA").resize((96, 96), Image.LANCZOS)
    img.paste(mark, (W - PAD - 96, H - PAD - 96 + 22), mark)
    img.save(ROOT / "public/og.png", optimize=True)
    print("wrote public/og.png")


if __name__ == "__main__":
    main()
