from collections import Counter, defaultdict
from pathlib import Path
import csv, json, statistics, sys
import openpyxl
root=Path(__file__).resolve().parent
research=root.parent.parent/'research'
data=root.parent/'data'
blocks={i:(37.5552-dz*2000/111000,126.9035+dx*2000/88360) for dz,row in enumerate([['nw','n','ne'],['w','','e'],['sw','s','se']],-1) for dx,i in enumerate(row,-1) if i}
blocks['gangnam']=(37.4962895,127.0290672)
def locate(lon,lat):
 try:lon=float(lon);lat=float(lat)
 except (ValueError,TypeError):return
 for id,(cy,cx) in blocks.items():
  x,z=round((lon-cx)*88360,2),round((cy-lat)*111000,2)
  if -1000<=x<1000 and -1000<=z<1000:return id,x,z
def save(i,name,obj):
 path=data/i
 path.mkdir(exist_ok=True,parents=True)
 p=path/(name+'.json')
 tmp=p.with_suffix('.tmp')
 tmp.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')))
 tmp.replace(p)
def street():
 w=openpyxl.load_workbook(research/'street.xlsx',read_only=True,data_only=True)
 trees=defaultdict(dict)
 conflicts=Counter()
 omitted=Counter()
 for sheet in w:
  for row in sheet.iter_rows(min_row=4,values_only=True):
   if len(row)<7:continue
   _,name,s,a,b,lon,lat,*_=row
   hit=locate(lon,lat)
   if not hit:continue
   i,x,z=hit
   if not s or s.strip() in ['공분','']:omitted[i]+=1;continue
   t=[x,z,s.strip(),(name or '').strip()]
   if (x,z) in trees[i] and trees[i][x,z][2]!=t[2]:
    conflicts[i]+=1
    trees[i][x,z][2]='기타'
    continue
   trees[i][x,z]=t
 for i in blocks:
  t=list(trees[i].values());print('가로수',i,len(t),Counter(r[2] for r in t),'공분',omitted[i],'충돌',conflicts[i]);save(i,'trees',t)
def toilets():
 extra=defaultdict(dict)
 for r in csv.reader(open(research/'22586.csv',encoding='cp949',errors='replace')):
  if len(r)<10:continue
  loc=locate(r[3],r[4])
  if not loc:continue
  i,x,z=loc
  addr=(r[1].strip() or r[2].strip()).replace('서울특별시 ','')
  name=r[5].strip()
  if not name or not addr or '�' in name or '�' in addr:continue
  info=' · '.join(t.strip().strip('|').replace('|',' ') for t in r[8:10] if t.strip().strip('|'))
  extra[i][(x,z,name)]=['화장실',name,x,z,addr,info,'https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do']
 for i in blocks:
  rows=list(extra[i].values())
  print('화장실',i,len(rows),Counter(r[4].split()[0] for r in rows))
  # Retain this independent audit count only. The area extractor packages its own toilets in guide.json.
def traffic():
 w=openpyxl.load_workbook(research/'traffic.xlsx',read_only=True,data_only=True)
 raw={}
 for date,day,kind,name,id,direction,label,*v in w.worksheets[1].iter_rows(values_only=True,max_col=31,min_row=2):
  if not id: continue
  row=raw.setdefault(id,dict(name=name,days={}))
  row['days'].setdefault(date,{})[direction]=v
 for id,row in raw.items():
  days=list(row.pop('days').values())
  byhour=[[d['유입'][h]+d['유출'][h] for d in days if all(f in d and type(d[f][h]) in (int,float) and d[f][h]>0 for f in ['유입','유출'])] for h in range(24)]
  row['samples']=list(map(len,byhour))
  row['rate']=[round(statistics.mean(v)) if v else None for v in byhour]
  if id in ['B-35','B-36','C-02','C-04','C-05','C-06','C-07','D-14','D-16','D-17','D-27','D-35','D-36','D-37','D-38','D-41','D-42','D-43','D-46','F-06']:print(id,row['name'],min(row['samples']),max(row['samples']))
 (root/'station_cache.json').write_text(json.dumps(dict(period=w.sheetnames[1],source='https://topis.seoul.go.kr/refRoom/openRefRoom_2.do',stations=raw),ensure_ascii=False))
if __name__=='__main__':
 for step in sys.argv[1:]:globals()[step]()
