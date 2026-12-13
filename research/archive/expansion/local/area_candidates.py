from regional import *
import gzip,csv
build=root.parent/'build'
codes={r[0]:(r[2],r[3]) for r in csv.reader(open(build/'codes.csv',encoding='utf-8-sig')) if r[1]=='서울특별시' and r[3]}
matcher=re.compile(rb'"ADDRESS":"([0-9]{10})[0-9]{9}"[^}]*},"geometry":\{"rings":\[\[\[(12[67]\.[0-9]+),(37\.[0-9]+)\]')
def legal(i):
 p=build/i/'city.gz';dx,dz=REGIONS[i]
 if not p.is_file():return None
 local=[]
 with gzip.open(p,'rb')as file:raw=file.read()
 for m in matcher.finditer(raw):
  code=m[1].decode()
  if code not in codes:continue
  x=(float(m[2])-126.9035)*88360-dx*2000
  z=(37.5552-float(m[3]))*111000-dz*2000
  if max(abs(x),abs(z))>1000:continue
  local.append((math.hypot(x,z),codes[code]))
 if not local:return []
 local.sort()
 candidates=[]
 for area,count in Counter(area for _,area in local[:80]).most_common(4):
  minimum=round(next(d for d,a in local if a==area))
  district,name=area
  candidates.append(dict(name=name,district=district,method='서울시 건물 외곽 첫 꼭짓점 · 가까운 80개 법정동',count=count,nearest_m=minimum,total=min(len(local),80),source='https://urban.seoul.go.kr/view/map/main.html'))
 return candidates
def collect_once():
 for i in REGIONS:
  out=workspace/(i+'.official.json')
  if out.exists():continue
  rows=legal(i)
  if rows is not None:write(out,rows)
# Prioritize an existing verified feature where a duplicate or relative title is ambiguous.
preferred={
 'x-2z-6':'서삼릉','x2z-6':'원효봉','x-2z-5':'흥도동','x1z-5':'구파발역',
 'x3z-5':'중성문','x4z-3':'국민대학교','x9z0':'광장동','x12z4':'남한산성',
 'x-4z6':'은계호수공원','x1z5':'서울대벤처타운역'}
def update():
 # Keep previously selected names only if still present in verifiable sources.
 if '--preserve' in sys.argv and (root/'shortnames.json').exists():
  preferred.update(json.load(open(root/'shortnames.json')))
 admin=workspace/'admin.json'
 admin=json.load(open(admin)) if admin.is_file() else {}
 choices={};details={};names=workspace/'toponyms.json';tops=json.load(open(names)) if names.is_file() else {}
 for i in REGIONS:
  off=workspace/(i+'.official.json')
  legal_rows=json.load(open(off)) if off.exists() else []
  opts=tops.get(i,[])
  for v in legal_rows:
   if v['count']>=3 and v['nearest_m']<=780:
    rank=(max(1,6-v['nearest_m']/160) +v['count']/v['total']*4)
    opts.append((rank,v))
  osm=workspace/(i+'.inventory.json')
  if osm.exists():
   inv=json.load(open(osm))
   for quality,n,x,z,kind,addr,ty,oid,stamp,tag,size in inv['pois']:
    if kind!='주요 명소' or not 2<=len(n)<=14 or not re.search('[가-힣]',n):continue
    if tag not in ('station','viewpoint','park','nature_reserve','marketplace','stadium','garden','town','village','suburb','neighbourhood','peak','university','museum','castle','city_gate','arts_centre','island','square','townhall','theme_park','zoo'):continue
    if re.search('놀이터|어린이|쌈지|근린생활|마을마당|소공원|조형물|[0-9]단지|아파트|중앙공원$|문화공원$|운동기구|기숙사|공사중|시설물|동상|주차장|청소년|회관$|야외|펌프|화장실|체력|부설|놀이터|아동|쉼터|택지개발|흡연|광장$|오거리$|그린벨트|사거리$|교차로$',n):continue
    if n in ('대학교','도시공원','생태공원','중앙공원','근린공원','산책로','전망대','마을공원','문화공원','호수공원','공원','중앙시장','체육공원','전통시장','예술공원','시민공원','공원녹지'):continue
    if tag=='station' and not n.endswith('역'):continue
    if tag=='viewpoint' and n!=preferred.get(i):continue
    if tag=='university' and not n.endswith(('학교','대학','캠퍼스','대학원')):continue
    if tag=='garden' and not n.endswith(('정원','식물원','수목원')):continue
    if tag=='marketplace' and not n.endswith(('시장','상가')):continue
    if tag in ('park','city_gate','castle') and re.search('동문지$|남문지$|북문지$|집터$|장대지$|잔디밭',n):continue
    dist=math.hypot(x,z)
    base=13 if tag=='station' else 10 if tag in ('peak','town','village','suburb','neighbourhood','marketplace','castle','stadium','city_gate','island') else 8.5
    rank=base-dist/185+int(size>30000)+int(size>100000)+int(quality>9)-max(0,len(n)-7)*.45
    if rank<3.2 and (tag!="park" or not n.endswith("공원")):continue
    opts.append((rank,dict(name=n,x=x,z=z,nearest_m=round(dist),method=tag,source=f'https://www.openstreetmap.org/{ty}/{oid}')))
  opts=[(s,v)for s,v in opts if not re.search(r'\d+통$|^뒷동산$|^철봉$',v['name'])]
  # Administrative relations are not legal dong labels. Expose verified source separately.
  if len(admin.get(i,[]))==1:opts.append((2,admin[i][0]))
  best={}
  for score,v in opts:
   if v['method']=='station' and v['nearest_m']<900:score+=2.5
   if v['method']=='townhall':score-=2
   if v['name'] not in best or best[v['name']][0]<score:best[v['name']]=(score,v)
  opts=[v for score,v in sorted(best.values(),key=lambda x:-x[0])]
  opts.sort(key=lambda v:v['name']!=preferred.get(i))
  opts=opts[:8]
  details[i]=opts
  choices[i]=opts[0]['name'] if opts else ''
 write(root/'shortlists.json',details);write(root/'shortnames.json',choices)
 print('names',sum(bool(v)for v in choices.values()),'unconfirmed',sum(not v for v in choices.values()),flush=True)
if __name__=='__main__':
 collect_once();update()
