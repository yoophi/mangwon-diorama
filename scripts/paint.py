import json,math,sys
import numpy as np
land="--land" in sys.argv
layers="--layers" in sys.argv
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
tile=Path(sys.argv[2]) if '--tile' in sys.argv else None
if layers and (land or tile):sys.exit('Use --layers separately from --land or --tile')
base=tile or Path('public')
out=Path('public/tiles')/(tile.name+'.webp') if tile else Path('public/land.webp' if land else 'public/ground.webp')
center=tile and tile.name=='c'
D=json.load(open(out.with_suffix('.json') if tile and not center else 'public/map.json'))
if center:base=Path('public')
L=json.load(open((tile or base)/'land.json'))
s=1.5 if tile else 3
parcels=[] if tile and not center else json.load(open('public/parcels.json'))
palette=['#c8c0b1','#c9b6a5','#bdb8ad','#8ea875','#799d68','#969593','#babaaf','#477d83','#b6b4a4','#c5b5a5'] if not land else [q[1] for q in L['classes']]
a=Image.new('RGB',(int(s*2000),)*2,palette[8])
d=ImageDraw.Draw(a)
def xy(p):return [(round((x+1000)*s),round((y+1000)*s)) for x,y in p]
def draw(p,c,w=1):d.line(xy(p),c,max(1,round(s*w)),joint='curve')
for index,use in L['lots'].items():
 d.polygon(xy(parcels[int(index)][1]),palette[use])
for i,p in L['polygons']:
 d.polygon(xy(p),palette[i])
# Keep mapped water and sports surfaces visible over a broader parcel.
for k,p in parcels:
 if layers and k=='도':continue
 if land:
  if k!='천':draw(p+[p[0]],'#93867c',.32)
 elif k in ['도','임','공','차','학','전','답','제']:
  d.polygon(xy(p),{'도':'#a9a7a1','임':'#739261','공':'#91ad79','차':'#999792','학':'#c8c0ad','전':'#a2ad7d','답':'#9da977','제':'#a4ab82'}[k])
if not land:
 for i,p in L['polygons']:
  if i in (4,7):d.polygon(xy(p),palette[i])
 rng=np.random.default_rng(11)
 for size,strength in [(95,5),(310,3),(1100,3),(3000,3)]:
  mask=Image.fromarray(np.clip(rng.normal(0, strength,(size,size)),0,255).astype('uint8')).resize(a.size,Image.Resampling.BILINEAR)
  a.paste((47,64,44),(0,0,*a.size),mask)
if not tile:draw(D['water'][:-1],'#e0d7b1',3)
if layers:
 # A clean surface has no shadows from removable buildings or trees.
 a.resize((2048,2048),Image.Resampling.LANCZOS).save('public/earth.webp',quality=92)
 a=Image.new('RGBA',a.size)
 d=ImageDraw.Draw(a)
for i in range(2):
 for p,w,n,ow,k in sorted(D['roads'],key=lambda x:x[1]):
  if i==0:draw(p,'#e2d9cc' if w>6 else '#c0b8ab',w+(6 if w>6 else 1))
  else:draw(p,'#626971' if w>=6 else '#888886' if w>3 else '#c89073' if k=='cycleway' else '#e8d7be',w)
if not tile:
 colors={'edge':'#eee1ba','center':'#fac05f','dash':'#eee7de','curb':'#bfbdb3'}
 for _,kind,path in json.load(open(base/'markings.json'))['paths']:
  if kind in colors:draw(path,colors[kind],.26)
else:
 for p,w,n,ow,k in D['roads']:
  if w<6:continue
  for (x,y),(X,Y) in zip(p,p[1:]):
   l=math.hypot(X-x,Y-y)
   if not l:continue
   u=(X-x)/l;v=(Y-y)/l
   def stroke(i,j,t,c):draw([(x+u*i-v*t,y+v*i+u*t),(x+u*j-v*t,y+v*j+u*t)],c,.26)
   for t in [-1,1]:stroke(0,l,(w/2-.3)*t,'#d8cc99')
   if not ow:stroke(0,l,0,'#fac05f')
   if w>=11:
    for t in [-1,1]:
     for j in range(1,int(l),8):stroke(j,min(l,j+3.6),t*w/4,'#eee7de')
if layers:
 a.resize((4096,4096),Image.Resampling.BILINEAR).save('public/network.webp',lossless=True)
 sys.exit()
# ambient occlusion under eaves
mask=Image.new('L',a.size); m=ImageDraw.Draw(mask)
for p,*_ in D['buildings']:m.polygon(xy(p),130 if not land else 40)
caps=json.load(open(base/'canopy.json'))
if not land:
 for index,(x,y,*_) in enumerate(json.load(open(base/'trees.json'))+D['trees']):
  limit=caps.get(str(index),3)
  if limit<.6:continue
  r=min(8,round(limit*s))
  i,j=xy([(x,y)])[0];m.ellipse((i-r,j-r,i+r,j+r),95)
a.paste((60,55,57),(0,0,*a.size),mask.filter(ImageFilter.GaussianBlur(s*2)))
temp=out.with_suffix(".tmp")
a.resize((2048,2048) if tile else (4096,4096),Image.Resampling.LANCZOS).save(temp,format='WEBP',quality=89 if tile else 92)
temp.replace(out)

# Approximate contact shadow inside the roof parapets, sampled in map coordinates.
if not tile and not land:
 rim=Image.new('L',a.size,255)
 pen=ImageDraw.Draw(rim)
 for p,*_ in D['buildings']:
  pen.line(xy(p+[p[0]]),0,3,joint='curve')
 rim.filter(ImageFilter.GaussianBlur(1.6)).resize((2048,2048),Image.Resampling.LANCZOS).save('public/rim.webp',quality=90)
