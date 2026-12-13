from local import *
import shapely as sh
total=Counter()
for i in blocks:
 def read(name):return json.load(open(data/i/(name+'.json')))
 t,c,p,f,b=[read(name) for name in ['trees','canopy','extra','flow','buildings']]
 assert all(-1000<=x<1000 and -1000<=z<1000 and name!='공분' for x,z,name,road in t)
 assert len(t)==len(set((x,z) for x,z,*_ in t))
 assert all(0<=int(j)<len(t) and 0<=x<6 for j,x in c.items())
 assert all(len(v)==7 and -1000<=v[2]<1000 and -1000<=v[3]<1000 and v[1] and v[-1].startswith('https://') for v in p)
 assert f['fallback'] in f['stations'] and all(v in f['stations'] for v in f['roadSensors'].values())
 assert all(len(v['rate'])==24 and min(v['samples'])>=25 and min(v['rate'])>0 for v in f['stations'].values())
 g=read('guide')
 wc=[r for r in g if r[0]=='화장실']
 assert len(set(tuple(r[2:4]) for r in wc))==len(wc)
 assert not any(r[1] in ['신설동역(2)','신정제7동주민센터'] for r in wc)
 assert len(set(r[1] for r in p))==len(p)
 counts=Counter(r[0] for r in p+wc);counts.update(dict(trees=len(t),caps=len(c),hidden=sum(x<.6 for x in c.values()),stations=len(f['stations'])))
 total.update(counts)
 print(i,dict(counts))
 btree=sh.STRtree([sh.Polygon(row[0]).buffer(0) for row in b])
 for v in p:
  if v[0]!='주요 명소':continue
  point=sh.Point(*v[2:4]);ix=btree.nearest(point);dist=point.distance(btree.geometries[ix])
  print(' ',v[1],round(dist,1),b[ix][1:])
  if v[1]=='강남대로 374':assert dist==0 and b[ix][5]=='강남대로 374'
print('합계',total)
