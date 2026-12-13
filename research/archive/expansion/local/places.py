from local import *
import shapely as sh
geo=root.parent/'geo'
D={}
for i in blocks:
 for p in sorted(geo.glob(i+'*.json')):
  if p.stem.rstrip('0123')!=i:continue
  for a in json.load(open(p))['elements']:D[(a['type'],a['id'])]=a
choices=[
'한국영화박물관','한국영상자료원','박정희대통령기념관','서울월드컵경기장','문화비축기지','마포농수산물시장','모래내시장','서대문 자연사박물관','서대문문화체육회관','연희예술극장','강서꿈꾸는어린이도서관','염창동 주민센터','염창동주민센터','염창초등학교','서울염창초등학교','서울목원초등학교','염창중학교','홍익대학교','홍익대학교박물관','연세대학교','연세대학교김대중도서관','KT&G 상상마당 빌딩 (SangSang Madang)','마포평생학습관','목동야구장','서울 양천도서관','시립목동청소년센터','선유도 수생식물원','절두산순교성지','선유정보문화도서관','국회도서관','국회박물관','대한민국 국회의사당','국회의사당','여의도 물빛무대','국기원','국립어린이청소년도서관','삼성전자 서초사옥','GT타워','강남파이낸스센터','교보타워','강남씨어터','역삼도서관','서초청소년도서관','강남N타워']
def position(e):
 if e['type']=='node':return e['lon'],e['lat']
 if e['type']=='relation':
  parts=[D.get(('way',m['ref'])) for m in e['members'] if m['type']=='way' and m.get('role')=='outer']
 else:parts=[e]
 polys=[]
 for part in parts:
  if not part:continue
  pts=[D.get(('node',n)) for n in part['nodes']]
  if None in pts or len(pts)<4 or pts[0]!=pts[-1]:continue
  polys.append(sh.Polygon([(q['lon'],q['lat']) for q in pts]).buffer(0))
 if not polys:return None
 return max(polys,key=lambda p:p.area).representative_point().coords[0]
candidates=defaultdict(list)
for (ty,id),a in D.items():
 t=a.get('tags',{})
 n=t.get('name','')
 if n not in choices:continue
 pos=position(a)
 if not pos:continue
 hit=locate(*pos)
 if not hit:continue
 i,x,z=hit
 addr=' '.join([str(t.get(k,'')) for k in ['addr:street','addr:housenumber']]).strip() if t.get('addr:street') and t.get('addr:housenumber') else ''
 source='https://www.openstreetmap.org/'+ty+'/'+str(id)
 candidates[i].append(['주요 명소',n,x,z,addr,'OpenStreetMap 등록 지점' if ty=='node' else 'OpenStreetMap 윤곽 내 대표점',source])
if __name__=='__main__':
 for i in blocks:
  for v in sorted(candidates[i],key=lambda x:choices.index(x[1])): print(i,*v[1:5],v[-1].split('.org/')[-1])

def landmarks():
 for i in blocks:
  address=[]
  if i=='gangnam':
   address=[['주요 명소','강남대로 374',0,0,'강남구 강남대로 374 · 역삼동 826','지도 중심 · 도로명주소 기준점','https://findby.co.kr/details/06241-116802102001-st-652b050a8c641f9e388486ff']]
  best={}
  for v in candidates[i]:
   ty,id=v[-1].split('/')[-2:]
   t=D[ty,int(id)]['tags']
   if t.get('public_transport') or t.get('highway')=='bus_stop' or t.get('amenity')=='bicycle_rental':continue
   if v[1] in best and ty=='node':continue
   if v[1] in ['서울목원초등학교','염창중학교','역삼도서관']:continue
   best[v[1]]=v
  chosen=sorted(best.values(),key=lambda x:choices.index(x[1]))
  for v in chosen:
   if v[1].startswith('KT&G 상상마당'):v[1]='KT&G 상상마당'
   if v[1].startswith('연세대학교김대중도서관'):v[1]='연세대학교 김대중도서관'
  save(i,'extra',address+chosen)
if __name__=='__main__':landmarks()
