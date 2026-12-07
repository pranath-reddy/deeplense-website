"""Projected brightness of the site's credited Webb image of RX J1131-1231."""
import numpy as np
from pathlib import Path
from PIL import Image,ImageFilter,ImageDraw
import sys
out=Path(sys.argv[1])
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

for mode,palette in [('light',['#f4f6f2','#e6efe8','#a1c9ab','#517b65','#173c39','#102120']),('dark',['#0b1110','#172922','#224e3b','#468365','#91e3ae','#edf4f0'])]:
 pal=np.array([list(bytes.fromhex(c[1:])) for c in palette]);im=Image.new('RGB',(1640,H),tuple(pal[0]));d=ImageDraw.Draw(im);bg=pal[0]
 for j in range(1,n,3):
  for i in range(n-1):
   f=fade[j,i]
   if f<.015: continue
   shade=np.clip(.13+height[j,i]*.74+gy[j,i]*13-gx[j,i]*7,0,1)*f
   color=np.array([np.interp(shade,np.linspace(0,1,6),pal[:,c]) for c in range(3)])
   pts=[(px[j-1,i],py[j-1,i]),(px[j-1,i+1],py[j-1,i+1]),(px[min(j+2,n-1),i+1],py[min(j+2,n-1),i+1]),(px[min(j+2,n-1),i],py[min(j+2,n-1),i])]
   d.polygon(pts,fill=tuple(color.astype(int)))
   lc=color*(1-.45*f)+pal[-1]*.45*f
   d.line((pts[2],pts[3]),fill=tuple(lc.astype(int)),width=1)
 im.save(out/f'arc-{mode}.webp',quality=82,method=6)
 print(mode,im.size)
