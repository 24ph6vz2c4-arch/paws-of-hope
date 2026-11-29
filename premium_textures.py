from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
P=Path(__file__).resolve().parents[1]/'assets/textures';P.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(119); W,H=2048,1792

def noise(w,h,gw,gh):
 return np.asarray(Image.fromarray(rng.integers(0,256,(gh,gw),dtype=np.uint8)).resize((w,h),Image.Resampling.BICUBIC),dtype=np.float32)/255-.5
x,z=np.meshgrid(np.linspace(-15,15,W,dtype=np.float32),np.linspace(-13,13,H,dtype=np.float32));n=noise(W,H,18,16);n2=noise(W,H,85,72);n3=noise(W,H,320,280);fine=noise(W,H,1024,896)
# Golden olive grass, irregular worn earth at edges and beneath trees.
g=np.empty((H,W,3),np.float32); shade=48*n+24*n2+13*n3+9*fine
for i,c in enumerate([99,120,67]):g[:,:,i]=c+shade*(1 if i!=2 else .72)

def seg(ax,az,bx,bz):
 t=np.clip(((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2),0,1);return np.sqrt((x-ax-t*(bx-ax))**2+(z-az-t*(bz-az))**2)
d=np.minimum(seg(-10,5,10,5)-.90,seg(0,-7,0,5)-.99)
for q in [-1,1]:d=np.minimum(d,seg(0,-5,6*q,-4.1)-.53)
d=d+.25*n2+.12*n3;blend=np.clip((.14-d)/.31,0,1); soil=np.stack([169+shade*.64,149+shade*.61,112+shade*.53],axis=-1); edge=np.exp(-((d+.02)/.19)**2)*.18
out=g*(1-blend[:,:,None])+soil*blend[:,:,None];out*=1-edge[:,:,None];
# Local ground occlusion, feathered into surrounding grass.
for cx,cz,rx,rz in [(-6,-6,2.7,2.1),(6,-6,2.7,2.1),(-6,-.8,1.3,.95),(0,-.8,1.3,.95),(6,-.8,1.3,.95),(-12,-8,2,2),(12,-8,2,2),(-12,3,1.8,1.8),(12,3,1.8,1.8)]:out*=1-.24*np.exp(-((x-cx)/rx)**2-((z-cz)/rz)**2)[:,:,None]
im=Image.fromarray(np.uint8(np.clip(out,0,255)));draw=ImageDraw.Draw(im,'RGBA')
# Short painted grass strokes and pebbles, all deterministic.
for _ in range(83000):
 xx=int(rng.integers(2,W-3));yy=int(rng.integers(5,H-3));b=blend[yy,xx];
 if b>.5:
  c=[(97,82,61,65),(238,219,172,78),(125,106,82,90)][int(rng.integers(3))];a=int(rng.integers(1,5));draw.ellipse((xx,yy,xx+a,yy+max(1,a//2)),fill=c)
 else:
  c=[(48,66,34,72),(164,177,99,68),(207,192,116,48),(67,91,46,90)][int(rng.integers(4))];draw.line((xx,yy,xx+int(rng.integers(-2,3)),yy-int(rng.integers(2,7))),fill=c,width=1)
# Hand-laid irregular stone path in the central lane; grass/dirt joints remain visible.
for row,zz in enumerate(np.arange(-4.75,4.0,.38)):
 for col,xx in enumerate(np.arange(-.66,.85,.39)):
  if rng.random()<.14:continue
  xx+=rng.uniform(-.045,.045)+(row%2-.5)*.11;zz1=zz+rng.uniform(-.06,.06);px=(xx+15)/30*W;py=(zz1+13)/26*H;rw=rng.uniform(9,14);rh=rng.uniform(8,12);pts=[(px+np.cos(t)*rw*rng.uniform(.8,1.1),py+np.sin(t)*rh*rng.uniform(.8,1.1)) for t in np.arange(8)*np.pi/4];v=int(rng.integers(151,192));draw.polygon([(a+1,b+2) for a,b in pts],fill=(77,66,48,140));draw.polygon(pts,fill=(v,v-8,v-25,235));draw.line(pts[:4],fill=(220,207,172,165),width=1)
im.save(P/'sanctuary-ground.jpg',quality=92,subsampling=0);im.resize((820,718)).save(P.parent.parent/'ground-preview.jpg',quality=88)
# Neutral material detail: micrograin with softly painted grain, stone and clay variation.
for name,base,vertical in [('timber',220,True),('masonry',223,False),('clay',224,False)]:
 w=h=512;a=noise(w,h,32,5 if vertical else 30);b=noise(w,h,140,12 if vertical else 130);c=noise(w,h,512,512);v=np.clip(base+a*31+b*23+c*12,155,250).astype(np.uint8);img=Image.fromarray(v).convert('RGB');d2=ImageDraw.Draw(img,'RGBA');
 if vertical:
  for _ in range(170):
   xx=int(rng.integers(w));yy=int(rng.integers(h));d2.line((xx,yy,xx+int(rng.integers(-1,2)),yy+int(rng.integers(10,95))),fill=(95,90,84,35),width=1)
 else:
  for _ in range(850):
   xx=int(rng.integers(w));yy=int(rng.integers(h));d2.ellipse((xx,yy,xx+int(rng.integers(1,4)),yy+2),fill=(88,85,78,25))
 img.save(P/(name+'.jpg'),quality=92)
