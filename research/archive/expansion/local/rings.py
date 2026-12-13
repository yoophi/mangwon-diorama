import os,math,time
from local import *
R=int(os.getenv('RADIUS','2'))
assert 2<=R<100
grid={f'x{dx}z{dz}':(dx,dz) for dz in range(-R,R+1) for dx in range(-R,R+1) if max(abs(dx),abs(dz))==R}
blocks={k:(37.5552-dz*2000/111000,126.9035+dx*2000/88360)for k,(dx,dz) in grid.items()}
def locate(lon,lat):
 try:x,z=round((float(lon)-126.9035)*88360,2),round((37.5552-float(lat))*111000,2)
 except (ValueError,TypeError):return
 if not math.isfinite(x+z):return
 dx,dz=math.floor((x+1000)/2000),math.floor((z+1000)/2000)
 if max(abs(dx),abs(dz))!=R:return
 return f'x{dx}z{dz}',round(x-2000*dx,2),round(z-2000*dz,2)
def landmarks():
 names=json.load(open(root/f'select{R}.json'))
 assert set(names)==set(grid)
 for i in blocks:
  inventory=json.load(open(root/'inventory'/(i+'.json')))['pois']
  chosen=[]
  for name in names[i]:
   ty,ref,x,z,t=inventory[name]
   addr=' '.join([str(t[k]) for k in ['addr:street','addr:housenumber']]) if all(t.get(k) for k in ['addr:street','addr:housenumber']) else ''
   url=f'https://www.openstreetmap.org/{ty}/{ref}'
   title='경복궁 근정전' if (ty,ref)==('way',170199428) else name
   chosen.append(['주요 명소',title,x,z,addr,'OpenStreetMap 등록 지점' if ty=='node' else 'OpenStreetMap 윤곽 내 대표점',url])
   print(i,name,x,z,addr,t.get('amenity',t.get('tourism',t.get('leisure',''))))
  save(i,'extra',chosen)
def flow():
 cache=json.load(open(root/'station_cache.json'));st=cache['stations']
 # Match an available counter on the named road or its nearest continuation.
 manual={'서부간선도로':'C-04','서부간선로':'C-04','선유로':'C-04','가양대로':'C-03','서강로':'C-06','마포대로':'C-07','원효로':'C-08','자유로':'B-36','제2자유로':'B-36','월드컵북로':'D-14','신월여의지하도로':'F-10','서부간선지하도로':'F-09','여의대로':'C-07','오목로':'D-25','여의교지하차도':'D-29','여의2교지하차도':'D-27','양화대교':'C-04','경인고속도로':'B-28','한강대로':'C-09','노량진로':'D-41','현충로':'C-10'}
 controls=openpyxl.load_workbook(research/'traffic.xlsx',read_only=True,data_only=True)
 pos={}
 for row in controls.worksheets[2].iter_rows(values_only=True,min_row=2):
  k=row[0]
  if k not in st or min(st[k]['samples'])<25:continue
  try:x,z=round((float(row[5])-126.9035)*88360),round((37.5552-float(row[4]))*111000)
  except:continue
  pos[k]=(x,z)
 for i,(dx,dz) in grid.items():
  dist=lambda k:math.hypot(pos[k][0]-dx*2000,pos[k][1]-dz*2000)
  nearest=sorted(pos,key=dist)
  # Prefer nearby arterial signals over tunnel/freeway sensors for unidentified roads.
  fallback=next(k for k in nearest if k.startswith(('D-','B-')) and not any(word in st[k]['name'] for word in ['순환','고속','대로(','강변북로','터널','시계']))
  override={'x-2z-2':'B-35','x-1z-2':'B-35','x-2z-1':'C-03','x2z-1':'A-01','x-2z0':'D-21','x2z0':'D-16','x-2z1':'D-20','x2z1':'C-07','x-2z2':'D-25','x2z2':'D-30'}
  override.update({'x-3z-3':'B-35','x-2z-3':'B-35','x-1z-3':'B-35','x0z-3':'B-34','x1z-3':'D-15','x2z-3':'D-01','x3z-3':'D-02','x-3z-2':'C-01','x3z-2':'A-03','x-3z-1':'D-21','x3z-1':'A-14','x3z0':'A-13','x3z1':'A-13','x3z2':'C-09','x3z3':'D-31','x-3z3':'D-22','x-2z3':'D-22','x-1z3':'D-23','x0z3':'D-26','x1z3':'D-29','x2z3':'D-30'})
  fallback=override.get(i,next((k for k in nearest if k.startswith('D-') and '터널' not in st[k]['name']),fallback))
  roads=json.load(open(root/'inventory'/(i+'.json')))['roads']
  roadSensors={}
  for name in roads:
   exact=next((k for k in nearest if dist(k)<=8500 and st[k]['name'].split('(')[0].strip()==name),None)
   k=exact or manual.get(name)
   if k:roadSensors[name]=k
  ids=list(dict.fromkeys([fallback,*roadSensors.values()]))
  stations={k:st[k] for k in ids}
  assert all(len(v['rate'])==24 and min(v['samples'])>=25 and min(v['rate'])>0 for v in stations.values())
  save(i,'flow',dict(period=cache['period'],source=cache['source'],stations=stations,fallback=fallback,roadSensors=roadSensors))
  print(i,st[fallback]['name'],round(dist(fallback)),roadSensors)
def trees():
 import local
 local.locate=locate;local.blocks=blocks;local.street()
 for i in blocks:
  t=json.load(open(data/i/'trees.json'))
  valid=[r for r in t if '그늘막' not in r[2]]
  if len(valid)!=len(t):save(i,'trees',valid)
def caps():
 from canopy import make
 todo=set(blocks)
 while todo:
  for i in list(todo):
   if (data/i/'buildings.json').exists() and (data/i/'trees.json').exists():
    try:
     if json.load(open(data/i/'buildings.json')):make(i)
     else:save(i,'canopy',{})
    except json.decoder.JSONDecodeError:continue
    todo.remove(i)
  if todo:time.sleep(5)
if __name__=='__main__':
 for op in sys.argv[1:]:globals()[op]()
