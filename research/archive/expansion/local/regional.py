"""Rings 4 to 12. Keep all previous local outputs intact."""
import math,time,hashlib,datetime,re,sys,os
from local import root,research,data,save,json,Counter,defaultdict,openpyxl
REGIONS={f'x{x}z{z}':(x,z) for z in range(-8,8) for x in range(-6,13) if max(abs(x),abs(z))>=4}
RINGS={r:{i:(x,z) for i,(x,z) in REGIONS.items() if max(abs(x),abs(z))==r} for r in range(4,13)}
assert len(REGIONS)==255 and list(map(len,RINGS.values()))==[32,40,48,41,30,16,16,16,16]
workspace=root/'atlas'
workspace.mkdir(exist_ok=True)
def locate(lon,lat):
 try:x,z=round((float(lon)-126.9035)*88360,2),round((37.5552-float(lat))*111000,2)
 except (ValueError,TypeError):return
 if not (-13000<=x<25000 and -17000<=z<15000):return
 dx,dz=math.floor((x+1000)/2000),math.floor((z+1000)/2000)
 if max(abs(dx),abs(dz))<4:return
 return f'x{dx}z{dz}',round(x-2000*dx,2),round(z-2000*dz,2)
def write(p,obj):
 tmp=p.with_suffix('.tmp')
 tmp.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')))
 tmp.replace(p)
def street():
 w=openpyxl.load_workbook(research/'street.xlsx',read_only=True,data_only=True)
 trees=defaultdict(dict);conflicts=Counter();omitted=Counter();duplicates=Counter()
 for sheet in w:
  for row in sheet.iter_rows(min_row=4,values_only=True):
   if len(row)<7:continue
   _,name,s,a,b,lon,lat,*_=row
   hit=locate(lon,lat)
   if not hit:continue
   i,x,z=hit
   if not s or s.strip() in ['공분',''] or '그늘막' in s:omitted[i]+=1;continue
   t=[x,z,s.strip(),(name or '').strip()]
   if (x,z) in trees[i]:
    duplicates[i]+=1
    if trees[i][x,z][2]!=t[2]:
     conflicts[i]+=1;trees[i][x,z][2]='기타'
    continue
   trees[i][x,z]=t
  print(sheet.title,sum(map(len,trees.values())),flush=True)
 species=Counter()
 for r,ids in RINGS.items():
  for i in ids:
   rows=list(trees[i].values())
   species.update(a[2] for a in rows)
   write(workspace/f'{i}.trees.json',rows)
  print('R',r,len(ids),sum(len(trees[i])for i in ids),flush=True)
 write(workspace/'tree-sources.json',dict(species=species,omitted=omitted,duplicates=duplicates,conflicts=conflicts))
 print(species,flush=True)
if __name__=='__main__':street()
