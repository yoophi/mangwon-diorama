import json,math
from PIL import Image,ImageDraw,ImageFilter
D=json.load(open('public/map.json'))
L=json.load(open('public/land.json'))
s=3
a=Image.new('RGB',(s*2000,)*2,L['classes'][-1][1])
d=ImageDraw.Draw(a)
def xy(p):return [(round((x+1000)*s),round((y+1000)*s)) for x,y in p]
def draw(p,c,w=1):d.line(xy(p),c,max(1,round(s*w)),joint='curve')
for i,p in L['polygons']:
 d.polygon(xy(p),L['classes'][i][1])
draw(D['water'][:-1],'#e0d7b1',3)
for i in range(2):
 for p,w,n,ow,k in sorted(D['roads'],key=lambda x:x[1]):
  if i==0:draw(p,'#e2d9cc' if w>6 else '#c0b8ab',w+(6 if w>6 else 1))
  else:draw(p,'#626971' if w>=6 else '#888886' if w>3 else '#c89073' if k=='cycleway' else '#e8d7be',w)
for p,w,n,ow,k in D['roads']:
 if w<6:continue
 for (x,y),(X,Y) in zip(p,p[1:]):
  l=math.hypot(X-x,Y-y);u=(X-x)/l;v=(Y-y)/l
  def stroke(i,j,t,c):draw([(x+u*i-v*t,y+v*i+u*t),(x+u*j-v*t,y+v*j+u*t)],c,.26)
  for t in [-1,1]:stroke(0,l,(w/2-.3)*t,'#d8cc99')
  if not ow:stroke(0,l,0,'#fac05f')
  if w>=11:
   for t in [-1,1]:
    for j in range(1,int(l),8):stroke(j,min(l,j+3.6),t*w/4,'#eee7de')
# ambient occlusion under eaves
mask=Image.new('L',a.size); m=ImageDraw.Draw(mask)
for p,f,k in D['buildings']:m.polygon(xy(p),150)
for x,y,*_ in D['trees']+json.load(open('public/trees.json')):
 i,j=xy([(x,y)])[0];m.ellipse((i-8,j-8,i+8,j+8),95)
a.paste((60,55,57),(0,0,*a.size),mask.filter(ImageFilter.GaussianBlur(6)))
a.resize((4096,4096),Image.Resampling.LANCZOS).save('public/ground.webp',quality=93)
