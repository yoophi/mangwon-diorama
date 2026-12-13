from finish_outer import *
from shapely.geometry import box,LineString
import math
def resolve(base,k,j,axis,miss):
 # Match only sub-metre OSM pieces eliminated by the length threshold.
 for src,side in [(k,1000),(j,-1000)]:
  dest=j if src==k else k
  targets={tuple(p):t for path,*t in base[src]['roads'] for p in [path[0],path[-1]] if p[axis]==side and p[1-axis] in miss}
  if not targets:continue
  if dest not in outer:
   for key,t in targets.items():
    near=[p[1-axis]for path,*tt in base[dest]['roads'] for p in (path[0],path[-1]) if p[axis]==-side and abs(p[1-axis]-key[1-axis])<.5]
    if near:
     for path,*tt in base[src]['roads']:
      if tt==t:
       for p in [path[0],path[-1]]:
        if tuple(p)==key:p[1-axis]=min(near,key=lambda a:abs(a-p[1-axis]))
   continue
  for f in files(dest):
   objects=json.load(open(f))['elements']
   dx,dz=outer[dest]
   nodes={o['id']:(round((o['lon']-origin[1])*X,3)-2000*dx,round((origin[0]-o['lat'])*Y,3)-2000*dz)for o in objects if o['type']=='node'}
   for o in objects:
    if o['type']!='way' or o.get('tags',{}).get('highway') not in [q[-1]for q in targets.values()]:continue
    pp=[nodes[i]for i in o['nodes']]
    if min(p[axis] for p in pp)>-side or max(p[axis]for p in pp)<-side:continue
    if o['tags'].get('oneway')=='-1':pp.reverse()
    for l in sh.get_parts(LineString(pp).intersection(box(-1000,-1000,1000,1000))):
     if l.is_empty or l.geom_type!='LineString' or l.length>=.501:continue
     coords=[]
     for x,z in l.coords:
      p=[round(a,3) if 999.95<abs(a)<1000 else round(a,1) for a in (x,z)]
      if not coords or p!=coords[-1]:coords.append(p)
     for pt in [coords[0],coords[-1]]:
      key=pt.copy();key[axis]*=-1;key=tuple(key)
      if key in targets and targets[key][-1]==o['tags']['highway']:
       print('clip',src,dest,o['id'],key,coords,targets[key])
       if len(coords)>1:
        row=[coords,*targets[key]]
        if row not in base[dest]['roads']:base[dest]['roads'].append(row)
def run():
 base={k:staged(k,'base') if k in outer else (ref if k=='c' else read(k,'base')) for k in allkeys}
 for k,(x,z) in allkeys.items():
  for j,(a,b) in allkeys.items():
   if k not in outer and j not in outer:continue
   if (a-x,b-z) not in [(0,1),(1,0)]:continue
   axis=int(a==x)
   def roads(q,side):return {p[1-axis]for path,*_ in base[q]['roads']for p in [path[0],path[-1]] if p[axis]==side}
   miss=roads(k,1000)^roads(j,-1000)
   if miss:resolve(base,k,j,axis,miss)
   miss=roads(k,1000)^roads(j,-1000)
   if miss:print('unmatched',k,j,miss)
 # Way 446786085 ends at z=-999.9859 m. Rounding to a decimetre
 # would imply a continuation across the block edge into a tunnel.
 if radius==3:
  for path,*t in base['x3z-1']['roads']:
   for q in [path[0],path[-1]]:
    if q==[230.6,-1000.0]:q[:]=[230.573,-999.986]
 for k in outer:
  (Path('work')/k/'base.json').write_text(json.dumps(base[k],separators=(',',':'),ensure_ascii=False))
if __name__=='__main__':run()
