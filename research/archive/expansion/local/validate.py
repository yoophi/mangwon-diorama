from rings import *
import shapely as sh
species=(root/'species.js').read_text()+(root.parent.parent/'mangwon-diorama'/'src'/'botany.js').read_text()
docs=[f'# 망원역 {(2*R+1)*2} × {(2*R+1)*2} km 확장 지도 지역 정보',f'{R}단계의 바깥 {8*R}개 구역만 집계했다. x는 동쪽, z는 남쪽으로 증가하며 좌표의 한 칸은 2 km다.','| 구역 | 서울시 가로수 | 수관 제한 | 3D 생략 | 주요 명소 | 일반 도로 기준 지점 |\n|---|---:|---:|---:|---:|---|']
total=Counter();ids=set();all_species=set();world=set();counts={};checks={}
assert len(grid)==8*R
assert os.environ.get('RADIUS') or R==2
for i,(dx,dz) in grid.items():
 def read(name):return json.load(open(data/i/(name+'.json')))
 while not all((data/i/(n+'.json')).exists() for n in ('trees','canopy','extra','flow','buildings')):
  time.sleep(2)
 rows,caps,extra,f,b=[read(n) for n in ('trees','canopy','extra','flow','buildings')]
 assert all(-1000<=x<1000 and -1000<=z<1000 and name!='공분' and "'"+name+"':" in species for x,z,name,road in rows)
 all_species.update(row[2] for row in rows)
 for x,z,*_ in rows:
  pt=x+2000*dx,z+2000*dz
  assert pt not in world;world.add(pt)
 assert all(0<=int(j)<len(rows) and 0<=gap<6 for j,gap in caps.items())
 assert len(extra)>0 and len({v[1] for v in extra})==len(extra) and all(len(v)==7 and v[0]=='주요 명소' and v[-1].startswith('https://www.openstreetmap.org/') and -1000<=v[2]<1000 and -1000<=v[3]<1000 for v in extra)
 assert f['fallback'] in f['stations'] and all(k in f['stations'] for k in f['roadSensors'].values())
 assert all(len(v['rate'])==len(v['samples'])==24 and min(v['rate'])>0 and min(v['samples'])>=25 for v in f['stations'].values())
 ids.update(f['stations'])
 fallback=f['fallback']
 if b:
  tree=sh.STRtree([sh.Polygon(row[0]).buffer(0) for row in b])
  pts=sh.points([[x,z] for x,z,*_ in rows]) if rows else []
  if rows:
   gaps=sh.distance(pts,tree.geometries[tree.nearest(pts)])
   expected={str(j):round(max(0,float(g)-.2),2) for j,g in enumerate(gaps) if g<6}
   if expected!=caps:
    print(i,'수관 갱신',len(expected));save(i,'canopy',expected);caps=expected
  checks[i]={}
  for v in extra:
   pt=sh.Point(*v[2:4]);j=tree.nearest(pt)
   checks[i][v[1]]=[round(pt.distance(tree.geometries[j]),2),b[j][1:]]
 n=Counter(trees=len(rows),caps=len(caps),hidden=sum(v<.6 for v in caps.values()),landmarks=len(extra))
 total.update(n)
 docs[-1]+=f"\n| {i} | {len(rows):,} | {len(caps):,} | {n['hidden']:,} | {len(extra)} | {fallback} {f['stations'][fallback]['name']} |"
 print(i,len(rows),len(caps),len(extra),[v[1] for v in extra])
docs[-1]+=f"\n| 합계 | {total['trees']:,} | {total['caps']:,} | {total['hidden']:,} | {total['landmarks']} | |"
docs.append(f"""## 집계 방법과 한계

[서울시 가로수 위치정보](https://data.seoul.go.kr/dataList/OA-23040/F/1/datasetView.do)의 수종 표기 {len(all_species)}가지를 반영했다. 공분과 수종 정보가 없는 기록은 제외했다. 경계에서 서쪽과 북쪽 변을 포함하고 반대 변은 제외한 뒤 소수점 둘째 자리까지 미터로 환산한 위치로 중복을 검사했다. 서울 밖의 가로수는 이 자료로 확인할 수 없다. 0건은 서울시에서 제공한 좌표가 없다는 뜻이다. 별도의 숲과 공원에 그린 수목은 연출이다.

가로수와 건축물 외곽선 사이 거리가 6 m 미만이면 그 거리에서 20 cm를 뺀 값을 수관 크기에 반영한다. 이 값이 60 cm 미만인 나무는 3D 모형에서 생략할 수 있도록 원래 좌표를 보존했다. 경계 밖 건물과 나무의 실제 수관은 확인하지 않았다.

[서울 TOPIS](https://topis.seoul.go.kr/refRoom/openRefRoom_2.do)의 2026년 11월 관측소 {len(ids)}곳을 사용했다. 같은 날과 시각에 양방향이 모두 양수인 값만 합산해 시간대별 평균을 구했다. 각 시간당 적어도 25일의 자료를 확보한 지점 중 같은 도로명의 가까운 지점과 연결 도로의 지점을 우선했다. flow.json의 roadSensors는 적용한 도로명, fallback은 직접 대응하는 자료가 없는 도로에 사용하는 기준 지점이다. 실제 측정 위치와 화면의 차량 위치가 다르며 차량 수는 시각별 추이를 설명하는 모형이다.

[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 대표 장소를 구역별로 선별했다. 같은 이름의 버스 정류소와 자전거 대여소는 제외했다. 등록 지점 또는 부지 내부 대표점에 표시하며 출입구와 운영 여부는 확인하지 않았다. 동일한 명소가 도서관·공원 등 생활시설 범주에도 포함될 수 있다. 서울시 화장실은 생활시설 쪽에서 별도 집계한다. OSM 파생 데이터에는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)이 적용된다.""")
if R==3:docs.append('서울시 가로수 원본의 폭염그늘막 한 건을 제외했다. [경복궁 근정전](https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaAsno=0002230000000&ccbaCpno=1111102230000&ccbaCtcd=11&ccbaKdcd=11&ccbaLcto=11&culPageNo=1&header=region&pageNo=1_1_3_1&s_ctcd=11&sngl=Y)의 명칭과 사직로 161 주소를 국가유산포털에서 확인했다. 고양시 방향 세 구역의 가로수 등 서울 밖의 자료가 부족하며 x-3z-3의 일반 도로에는 중심에서 약 5.1 km 떨어진 수색로 지점의 패턴을 적용했다.')
(root/f'LOCAL{R}.md').write_text('\n\n'.join(docs)+'\n')
(root/f'checks{R}.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
print('검증',total,len(ids),len(all_species))
