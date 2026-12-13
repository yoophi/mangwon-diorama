from city import *
from shapely import Point
from verify_batch import inspect,report
k='x9z2';src=Path(k);file=Path('../data')/k/'buildings.json'
bs=json.loads(file.read_text())
ids=json.load(open(src/'metadata.json'))['ids']
assert [(i,ids[i]) for i in [917,1367,1574]]==[(917,34050266),(1367,34108978),(1574,34050267)]
pnu='1171010200100290000'
records={r[1]:r for r in db.execute('SELECT floors,height,yr,structure,usage,area,base FROM registers WHERE pnu=? AND road=?',(pnu,'올림픽로 300'))}
assert set(records)=={4.67,60.55,76.25,78.0,555.0}
q=Point(-400.54,733.74)
assert [i for i in (917,1367,1574) if Polygon(bs[i][0]).contains(q)]==[1367]
assert records[555.0][5]==420309.54 and records[555.0][0]==123
for i,ht,name in [(1367,555.0,'롯데월드타워'),(917,60.55,'에비뉴엘 월드타워점'),(1574,78.0,'롯데월드몰 · 두 동 중 최고 높이')]:
 n,h,yr,material,use,area,base=records[ht]
 bs[i][1:]=[n,material,h,use,name]
assert [i for i,b in enumerate(bs) if b[1]==123]==[1367]
save(file,bs)
stats=json.load(open(src/'stats.json'))
stats.update(register=sum(bool(b[3])for b in bs),floors=sum(bool(b[1]) and not b[3] for b in bs),manual=3)
save(src/'total.json',stats)
data,summary=inspect(9)
assert not summary['different']
save(Path('results9.json'),data);save(Path('summary9.json'),summary)
report(9,data,summary)
with open('BUILDINGS9.md','a') as f:f.write('''
## 잠실 올림픽로 300 동별 대조

서울시 건물 원본의 신천동 29번지 세 도형에는 모두 지상 123층, 연면적 420,309.54㎡가 반복됐다. [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)에서 같은 필지의 주건축물 5건을 동명·건축면적·높이·주용도로 나눴다. 지상 1층인 변전소동은 아래 세 도형에 적용하지 않았다. 2017년 2월 9일 승인 대장과 [롯데월드몰의 OSM 도형](https://www.openstreetmap.org/way/357630219) 및 [백화점 OSM 도형](https://www.openstreetmap.org/way/357630220)을 대조했다. 아래 번호는 x9z2 타일에서 0부터 시작한다.

| 인덱스 | 적용 대상 | 층수 | 높이 | 대조 내용 |
|---|---|---:|---:|---|
| 1367 | 월드타워동 | 123 | 555.00m | 업무시설. 세 도형 중 유일하게 타워 지점 (−400.54, 733.74)을 포함하고 대장의 123층과 연면적이 일치한다. |
| 917 | 에비뉴엘동 | 10 | 60.55m | 판매시설. 백화점 도형과 약 8,493㎡가 겹친다. OSM 11층·61m와 대장이 달라 대장 수치를 적용했다. |
| 1574 | 캐주얼동과 엔터테인먼트동 | 12 | 최고 78.00m | 판매시설. 하나의 도형에 두 동이 연결되며 대장의 캐주얼동은 12층 76.25m, 엔터테인먼트동은 12층 78.00m다. 단일 도형에 높이 한 개만 부여할 수 있어 높은 동의 값으로 대표했다. |

12층의 자동 대조 상한은 74m이므로 1574는 자동 대조 대상에서 제외됐다. 두 동의 대장 원자료를 직접 확인한 뒤 이 도형 한 곳에 한해 수동으로 반영했다. 도형 순서와 외곽선은 유지했다. 높이를 연결한 수에는 이 세 건이 포함된다. 1574는 두 동 사이의 세부 단차를 표현하지 못한다.
''')
print(summary)
