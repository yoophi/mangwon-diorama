from ov import *
import numpy as np,shapely as sh
random.seed(621)
a=np.asarray(Image.open('dem.png'),dtype=float)
h=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
H=Image.fromarray(h.astype('float32')).crop((0,0,264,264)).resize((129,129),Image.Resampling.BILINEAR)
R=box(-1000,-1000,1000,1000)
water=[(-1000,-96),(-930,-51),(-851,1),(-774,76),(-685,143),(-629,196),(-514,292),(-361,416),(-263,506),(-135,640),(0,758),(137,867),(293,1000),(-1000,1000)]
river=Polygon(water)
P=[];B=[];A=[];roads=[];exclude=[];hard=[];Trees=[];rail=[]
def pts(q):
 return [[round(x,1),round(y,1)] for x,y in q]
def outline(g):return pts(list(g.exterior.coords)[:-1])
def parts(o):return [x for x in sh.get_parts(o) if not x.is_empty]
def add(g,f,k):
 if g.area<22:return
 g=g.simplify(.48)
 c=g.centroid
 if abs(c.x-590)<36 and abs(c.y+81)<51:f=4 if c.x<580 else 5
 B.append([outline(g),int(f or max(2,min(6,round(1.6+math.sqrt(g.area)/7+random.uniform(-1.3,1.3))))),k])
 P.append(g)
widths=dict(motorway=14,trunk=13,primary=13,secondary=12,tertiary=8,residential=5.2,living_street=4.1,service=3.5,pedestrian=4,footway=1.7,cycleway=3,path=1.6,steps=1.4,track=2)
for t,p in W:
 if len(p)<2:continue
 n=t.get('name','');k=t.get('highway','');g=LineString(p)
 if not R.intersects(g):continue
 if t.get('railway')=='subway' and n=='6호선' and not rail:rail=pts(g.intersection(R).coords)
 if k in widths or k.endswith('_link'):
  w=widths.get(k,5.5)
  if t.get('lanes','').isdigit() and w>=8:w=max(6,int(t['lanes'])*3.2+.6)
  if n=='월드컵로13길' and k=='residential':w=6
  for l in parts(g.intersection(R)):
   if l.length<.5:continue
   roads.append([pts(l.simplify(.35).coords),w,n if w>=5 else '',t.get('oneway')=='yes',k])
   exclude.append(l.buffer(w*.5+1.4,quad_segs=2))
   if w>=5:hard.append(l.buffer(w*.5+.5,quad_segs=2))
 if len(p)<4 or p[0]!=p[-1]:continue
 for q in parts(Polygon(p).buffer(0).intersection(R)):
  if q.geom_type!='Polygon' or q.area<6:continue
  if 'building' in t and q.area<12000:
   add(q,float(t.get('building:levels',0)) or float(t.get('height','0').split()[0])/3,t['building']);continue
  if n=='망원시장':exclude.append(q.buffer(2))
  kind=t.get('leisure') or t.get('natural') or t.get('landuse')
  if t.get('amenity')=='school':kind='school'
  if kind in ['park','forest','scrub','wood','grass','water','pitch','playground','garden','school','recreation_ground','swimming_pool','cemetery']:
   A.append([outline(q),kind]);exclude.append(q)
   if kind in ['park','forest','scrub','wood','garden','cemetery']:
    x,y,X,Y=q.bounds
    for _ in range(int((X-x)*(Y-y)/(34 if kind=='forest' else 105))):
     r=Point(random.uniform(x,X),random.uniform(y,Y))
     if q.contains(r):Trees.append(r)
print('OSM',len(P),flush=True)
tree=sh.STRtree(P+hard+[river])
for g,h,f,s in O:
 if s=='OpenStreetMap':continue
 for q in parts(proj(g).buffer(0).intersection(R)):
  if q.geom_type=='Polygon' and q.area>32 and len(tree.query(q.buffer(-.6),predicate='intersects'))==0:add(q,f,'sat')
print('Overture total',len(P),flush=True)
# Fill unmapped parcels only within the developed area seen in the aerial reference
zone=Polygon([(-663,-496),(-583,-590),(-345,-744),(387,-1000),(1000,-1000),(1000,844),(714,796),(142,536),(-521,-26),(-624,-159)])
tree=sh.STRtree(exclude+P+[river])
mask=Image.open('air.png').resize((1000,1000)).convert('RGB')
for i in range(42000):
 x=random.uniform(-660,1000);y=random.uniform(-1000,830)
 if not zone.contains(Point(x,y)):continue
 r,g,b=mask.getpixel((int((x+1000)/2),int((y+1000)/2)))
 if b<54 or b+g+r<215:continue
 w=random.uniform(8,15);d=random.uniform(8,16)
 ang=-15 if x<440+.5*y else -11
 if y < -350 or x>620 and y>260:ang=-31
 q=affinity.rotate(box(x-w/2,y-d/2,x+w/2,y+d/2),ang)
 if not len(tree.query(q.buffer(.9),predicate='intersects')) and R.contains(q):
  if all(not q.intersects(other) for other in P[tail:]) if 'tail' in globals() else True:
   if 'tail' not in globals():tail=len(P)
   add(q,0,'fill')
   if len(P)-tail>=80: tree=sh.STRtree(exclude+P+[river]);tail=len(P)
tree=sh.STRtree(P+hard+[river])
T=pts([(r.x,r.y) for r in Trees if not len(tree.query(r.buffer(1.2),predicate='intersects'))])
print(len(B),len(roads),len(T))
a=Image.new('RGB',(920,920),'#ede8db');d=ImageDraw.Draw(a)
def xy(p):return [((x+1000)*.46,(y+1000)*.46) for x,y in p]
for p,k in A:d.polygon(xy(p),'#81bfca' if k=='water' else '#abcdef' if k=='school' else '#91ba82')
d.polygon(xy(water),'#7abcca')
for p,w,*_ in roads:d.line(xy(p),'#87898a',max(1,round(.46*w)))
for p,f,k in B:d.polygon(xy(p),'#bf886d' if k=='fill' else '#718f92' if k=='sat' else '#877d72')
a.save('draft2.png')
json.dump(dict(terrain=np.array(H).round(1).tolist(),buildings=B,roads=roads,areas=A,water=water,trees=T,rail=rail),open('../mangwon/dist/map.json','w'),separators=(',',':'),ensure_ascii=False)
