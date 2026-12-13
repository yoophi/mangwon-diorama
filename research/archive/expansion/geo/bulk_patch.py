from audit_bulk import *
from outer import files
from shutil import copy2
def save(k,d):
 p=Path('../data')/k
 backup=Path('unpatched')/k;backup.mkdir(exist_ok=True,parents=True)
 if not (backup/'base.json').exists():copy2(p/'base.json',backup/'base.json')
 put(p,'base',d)
def restore(k,wid,w,hw):
 x,z=coord(k)
 for f in files(k):
  data=json.load(open(f))['elements']
  target=next((v for v in data if v['type']=='way' and v['id']==wid),None)
  if not target:continue
  nodes={v['id']:(round((v['lon']-origin[1])*X,3)-x*2000,round((origin[0]-v['lat'])*Y,3)-z*2000)for v in data if v['type']=='node'}
  line=LineString([nodes[i]for i in target['nodes']]).intersection(box(-1000,-1000,1000,1000))
  assert 0<line.length<.5
  pts=[[round(a,1),round(b,1)]for a,b in line.coords]
  d=read(k,'base');row=[pts,w,'',False,hw]
  if row not in d['roads']:d['roads'].append(row)
  print('restore',k,wid,line.length,row)
  save(k,d);return
 raise AssertionError((k,wid))
def snap(k,side,mapping):
 d=read(k,'base')
 for path,*t in d['roads']:
  for p in [path[0],path[-1]]:
   if p[0]==side and p[1]in mapping:
    print('join',k,t,p,mapping[p[1]])
    p[1]=mapping[p[1]]
 save(k,d)
if __name__=='__main__':
 restore('x3z-3',848767987,1.6,'path')
 restore('x-3z-2',1036507408,5,'unclassified')
 restore('x3z1',256788902,3.5,'service')
 snap('x-4z-3',1000,{573.8:569,593:596.6})
 snap('x4z2',-1000,{294.4:292.3,308.7:307.7,344:343.8,349.6:352.6})
