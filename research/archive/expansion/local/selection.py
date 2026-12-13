"""Deterministic ranking for nearby points, without sales or popularity claims."""
from regional import *
from named import normalize
def read_json(p):return json.loads(p.read_text())
def distance(a,b):return math.hypot(a[2]-b[2],a[3]-b[3])
def useful(n,tag):
 if n in {'상가','석탑','샘터','마당','중정','본관','보루','철봉','공원계단','휴식공간','구조물','조망쉼터','능선쉼터','중앙광장','중앙광장, 휴게소','다목적광장','보도블럭광장','제1전망대','제1공학관','100주년 기념비','삼각점','Mirror','휴게소','후문','식물원','음악관','조형물','일주문','터널','정자','광장','장대지'}:return False
 if tag=='university' and not n.endswith(('교정','학교','대학','캠퍼스','연구원','대학원','학습관')):return False
 if tag=='spring' or re.search(r'부적합|부접합|음용불가|수질|약수 -|스탬프|아파트상가$|동아리방|제[0-9]+생활관|대형구조실험동',n):return False
 return True
def points(i):
 d=read_json(workspace/(i+'.inventory.json'))
 candidates=d['pois']
 def score(r):
  priority,n,x,z,kind,addr,ty,oid,stamp,tag,size=r
  # Never infer popularity from a chain name or an unverified opening claim.
  if kind=='주요 명소':
   return (-priority,-min(3,math.log10(1+size)/1.5),math.hypot(x,z),oid)
  return (-int(stamp[:4]),math.hypot(x,z),-int(ty!='node'),oid)
 ordered=sorted(candidates,key=score)
 chosen=[];names=set();groups=Counter()
 for min_gap,cap in [(275,2),(140,3),(45,5)]:
  for p in ordered:
   if len(chosen)>=5:break
   _,n,x,z,kind,addr,ty,oid,stamp,tag,size=p
   if kind!='주요 명소' or groups[tag]>=cap or not useful(n,tag):continue
   canonical=normalize(n)
   if not canonical or canonical in names or any(distance(p,q)<min_gap for q in chosen):continue
   chosen.append(p);groups[tag]+=1;names.add(canonical)
  if len(chosen)>=4:break
 guides=chosen[:]
 # Prefer several kinds of addresses, not many branches of the same name.
 kinds=['빵집','디저트','중고 의류','중고 매장','사진 부스','서점','카페','음식점','과자점','아이스크림','커피 전문점']
 seen_addr=set()
 for maximum in (1,2):
  for c in kinds:
   if len(chosen)-len(guides)>=8:break
   if groups[c]>=maximum:continue
   for p in ordered:
    _,n,x,z,kind,addr,ty,oid,stamp,tag,size=p
    if kind!=c:continue
    canonical=normalize(n)
    if not addr or not canonical or canonical in names or addr in seen_addr:continue
    if any(distance(p,q)<35 for q in chosen):continue
    chosen.append(p);names.add(canonical);seen_addr.add(addr);groups[c]+=1;break
 result=[]
 for _,n,x,z,kind,addr,ty,oid,stamp,tag,size in chosen:
  annot='OpenStreetMap '+('등록 지점' if ty=='node' else '윤곽 내 대표점')
  if kind!='주요 명소':annot+=' · 영업 여부 미확인'
  source=f'https://www.openstreetmap.org/{ty}/{oid}'
  result.append([kind,n,x,z,addr,annot,source])
 return result
def observations():
 cache=read_json(root/'station_cache.json');stations=cache['stations']
 wb=openpyxl.load_workbook(research/'traffic.xlsx',read_only=True,data_only=True)
 pos={}
 for row in wb.worksheets[2].iter_rows(values_only=True,min_row=2):
  k=row[0]
  if not k or k not in stations or min(stations[k]['samples'])<25:continue
  try:x,z=round((float(row[5])-126.9035)*88360),round((37.5552-float(row[4]))*111000)
  except (ValueError,TypeError):continue
  if not(-55000<=x<=55000 and -55000<=z<=55000):continue
  pos[k]=(x,z)
 return cache,pos
def flow(i,cache,pos):
 x,z=REGIONS[i];st=cache['stations']
 distances={k:math.hypot(px-2000*x,pz-2000*z) for k,(px,pz) in pos.items()}
 nearest=sorted(pos,key=distances.get)
 # Select a nearby non-motorway urban street for unmeasured roads. Where all
 # such stations are distant, prefer the nearest valid two-way counter.
 close=[k for k in nearest if distances[k]<=distances[nearest[0]]+1200 and k[:1] in ('D','B','A') and not re.search('터널|고속도로|강변북로|올림픽대로',st[k]['name'])]
 fallback=close[0] if close else nearest[0]
 inventory=read_json(workspace/(i+'.inventory.json'))
 roads=set(inventory['roads'])
 base=data/i/'base.json'
 if base.is_file():
  try:roads.update(row[2] for row in read_json(base)['roads'] if len(row)>2 and row[2])
  except json.decoder.JSONDecodeError:pass
 roadSensors={}
 for road in sorted(roads):
  if not road or len(road)<3:continue
  station=next((k for k in nearest if distances[k]<=7500 and road==st[k]['name'].split('(')[0].strip()),None)
  if station:roadSensors[road]=station
 ids=list(dict.fromkeys([fallback,*roadSensors.values()]))
 out=dict(period=cache['period'],source=cache['source'],stations={k:st[k] for k in ids},fallback=fallback,roadSensors=roadSensors)
 return out,{k:round(distances[k]) for k in ids}
def select():
 cache,pos=observations();allchoices={};sales=Counter()
 for r,ids in RINGS.items():
  summary={}
  for i in ids:
   places=points(i)
   d,dist=flow(i,cache,pos)
   summary[i]=dict(stations=dist,features=len(places))
   allchoices[i]=places
   sales.update(row[0] for row in places)
   write(workspace/(i+'.flow.json'),d);write(workspace/(i+'.extra.json'),places)
  write(workspace/f'flow{r}.json',summary)
  print('prepared',r,sum(x['features'] for x in summary.values()),flush=True)
 write(workspace/'selected.json',allchoices)
 print('all categories',sales)
if __name__=='__main__':select()
