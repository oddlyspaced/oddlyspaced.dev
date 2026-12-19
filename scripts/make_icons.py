"""Generate the site icons: the letters "os" in Inter with a wide gap.

Run: uv run --with fonttools --with brotli --with pillow scripts/make_icons.py
Writes public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png,
icon-512.png. The source font is the self-hosted Inter Variable (latin).
"""

import io
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"
OUT = ROOT / "public"

BG = "#1c1c1c"  # site text color in light mode, so the tile matches the site
FG = "#f2f2ef"
WEIGHT = 640
SIZE = 128  # SVG viewBox
RADIUS = 28
GAP = 0.24  # gap between the letters, as a share of the font's em


def load_font() -> TTFont:
    font = TTFont(SRC)
    font.flavor = None
    return instantiateVariableFont(font, {"wght": WEIGHT})


def glyph_layout(font: TTFont):
    """Return [(glyph name, x offset)] for "o" and "s" in font units, and the total bounds."""
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    names = [cmap[ord("o")], cmap[ord("s")]]
    em = font["head"].unitsPerEm
    layout, x = [], 0.0
    for i, name in enumerate(names):
        layout.append((name, x))
        x += gs[name].width + (GAP * em if i == 0 else 0)
    bp = BoundsPen(gs)
    for name, dx in layout:
        gs[name].draw(TransformPen(bp, (1, 0, 0, 1, dx, 0)))
    return gs, layout, bp.bounds  # xmin, ymin, xmax, ymax


def svg_path(gs, layout, bounds, box: float, inset: float) -> str:
    xmin, ymin, xmax, ymax = bounds
    w, h = xmax - xmin, ymax - ymin
    scale = (box - 2 * inset) / max(w, h)
    # Center, and flip y (font units go up, SVG goes down).
    ox = (box - w * scale) / 2 - xmin * scale
    oy = (box + h * scale) / 2 + ymin * scale
    pen = SVGPathPen(gs)
    for name, dx in layout:
        gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, ox + dx * scale, oy)))
    return pen.getCommands()


def main() -> None:
    font = load_font()
    gs, layout, bounds = glyph_layout(font)

    d = svg_path(gs, layout, bounds, SIZE, inset=14)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}">'
        f'<rect width="{SIZE}" height="{SIZE}" rx="{RADIUS}" fill="{BG}"/>'
        f'<path fill="{FG}" d="{d}"/></svg>\n'
    )
    (OUT / "favicon.svg").write_text(svg)

    # Raster icons: render the instanced font with Pillow, with the same layout.
    buf = io.BytesIO()
    font.save(buf)

    def raster(px: int, rounded: bool = True) -> Image.Image:
        scale_up = 4
        big = px * scale_up
        img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        if rounded:
            draw.rounded_rectangle((0, 0, big - 1, big - 1), radius=big * RADIUS / SIZE, fill=BG)
        else:
            draw.rectangle((0, 0, big, big), fill=BG)
        # Size the font so the letter pair fills the same share as the SVG.
        em = font["head"].unitsPerEm
        xmin, ymin, xmax, ymax = bounds
        target = big * (SIZE - 2 * 14) / SIZE
        fsize = target / (max(xmax - xmin, ymax - ymin) / em)
        buf.seek(0)
        f = ImageFont.truetype(buf, size=round(fsize))
        k = fsize / em
        ox = (big - (xmax - xmin) * k) / 2 - xmin * k
        baseline = (big + (ymax - ymin) * k) / 2 + ymin * k
        ascent = f.getmetrics()[0]
        for name, dx in layout:
            ch = "o" if name == layout[0][0] else "s"
            draw.text((ox + dx * k, baseline - ascent), ch, font=f, fill=FG)
        return img.resize((px, px), Image.LANCZOS)

    raster(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
    raster(192).save(OUT / "icon-192.png")
    raster(512).save(OUT / "icon-512.png")
    ico = raster(64)
    ico.save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("wrote", sorted(p.name for p in OUT.iterdir()))


if __name__ == "__main__":
    main()
