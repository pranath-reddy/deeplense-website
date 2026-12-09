"""Projected brightness of the site's credited Webb image of RX J1131-1231."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
import re

import numpy as np
from PIL import Image, ImageFilter, ImageDraw

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("assets", type=Path, help="Directory containing webb-jewelled-ring.jpg")
parser.add_argument("--index", type=Path, help="Also refresh the inline light and dark previews in index.html")
args = parser.parse_args()
out = args.assets

source=Image.open(out/'webb-jewelled-ring.jpg').convert('L').crop((355,346,704,695)).resize((420,420)).filter(ImageFilter.GaussianBlur(2.2))
n=425
u,v=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,n))
angle=.48
x=u*np.cos(angle)+v*np.sin(angle); y=-u*np.sin(angle)+v*np.cos(angle)
col=np.clip(((x+1)*209).astype(int),0,419); row=np.clip(((y+1)*209).astype(int),0,419)
im=np.array(source)/255.
density=im[row,col]**.8
# Edges taper into the paper; brightness alone determines the elevation.
fade=np.clip((1-u**4)*(1-v**4),0,1)
height=density*fade
gx,gy=np.gradient(height)
px=820+u*810;py=30+(v+1)*165-height*415
py-=py.min()-10
H=int(py.max()+16)
# The hover mask follows the visible mesh edges in the same back-to-front order.
# Clearing each facet first keeps ridges on the far side of a peak occluded.
contours = Image.new("L", (1640, H))
pen = ImageDraw.Draw(contours)
strength = np.clip((height - .025) * 3, 0, 1) * fade
for j in range(1, n, 3):
    front = min(j + 2, n - 1)
    for i in range(n - 1):
        if fade[j, i] < .015:
            continue
        face = [(px[j-1, i], py[j-1, i]), (px[j-1, i+1], py[j-1, i+1]),
                (px[front, i+1], py[front, i+1]), (px[front, i], py[front, i])]
        pen.polygon(face, fill=0)
        if (j - 1) % 6 == 0:
            pen.line(face[2:], fill=round(strength[j, i] * 15) * 17, width=2)
mask = Image.new("RGBA", contours.size, "white")
mask.putalpha(contours)
mask.save(out / "arc-ridges.webp", lossless=True, method=6)

palettes = {
    "light": ["#f5f5fa", "#e3e9f7", "#b6bfdf", "#7c79ac", "#354970", "#14213e"],
    "dark": ["#0c1222", "#192744", "#374c7e", "#7888bf", "#cdc6ef", "#f6f6ff"],
}
previews = {}
for mode, palette in palettes.items():
    pal = np.array([list(bytes.fromhex(c[1:])) for c in palette])
    stops = np.linspace(0, 1, len(pal))
    im = Image.new("RGB", (1640, H), tuple(pal[0]))
    draw = ImageDraw.Draw(im)
    for j in range(1, n, 3):
        front = min(j + 2, n - 1)
        for i in range(n - 1):
            f = fade[j, i]
            if f < .015:
                continue
            shade = np.clip(.13 + height[j, i] * .74 + gy[j, i] * 13 - gx[j, i] * 7, 0, 1) * f
            color = np.array([np.interp(shade, stops, channel) for channel in pal.T])
            pts = [(px[j-1, i], py[j-1, i]), (px[j-1, i+1], py[j-1, i+1]),
                   (px[front, i+1], py[front, i+1]), (px[front, i], py[front, i])]
            draw.polygon(pts, fill=tuple(color.astype(int)))
            line = color * (1 - .45 * f) + pal[-1] * .45 * f
            draw.line(pts[2:], fill=tuple(line.astype(int)), width=1)

    # A limited palette keeps the edges flush with the page without lossy WebP artifacts.
    rendered = im.quantize(colors=96, method=Image.Quantize.MEDIANCUT,
                           dither=Image.Dither.NONE).convert("RGB")
    rendered.save(out / f"arc-{mode}.webp", lossless=True, method=6)
    print(mode, im.size)
    if args.index:
        buffer = BytesIO()
        im.resize((256, 100), Image.Resampling.LANCZOS).save(buffer, "WEBP", quality=42, method=6)
        previews[mode] = base64.b64encode(buffer.getvalue()).decode("ascii")

if args.index:
    html = args.index.read_text()
    for mode, preview in previews.items():
        selector = '.relief-screen' if mode == 'light' else ':root[data-theme="dark"] .relief-screen'
        prefix = selector + ' { --relief-preview: url("data:image/webp;base64,'
        html, count = re.subn(r'(?m)^([ \t]*' + re.escape(prefix) + r')[^"]+', r'\g<1>' + preview, html)
        if count != 1:
            raise ValueError(f"Expected one {mode} relief preview in {args.index}")
    args.index.write_text(html)
