from audit_bulk import *
def fit(r):
 missing=[];changed={};checked=0
 for k in blocks(r):
  p=Path('../data')/k
  if not (p/'buildings.json').exists():
   missing.append(k);continue
  d=read(k,'base');n=protect(d,k);checked+=1
  if n:
   changed[k]=n;put(p,'base',d)
 print('fitted',r,checked,'missing',missing,'changed',changed,flush=True)
 return missing,changed
def report(r):
 values=json.load(open(f'audit{r}.json'))
 rows=values['rows']
 lines=[f'# 망원권 확장 {r}단계',f'신규 {len(rows)-1}개 구역 기준이다. 좌표는 기존 망원 지도의 중심에서 동쪽과 남쪽으로 각각 몇 칸 이동했는지 나타낸다. 한 칸은 2km다. 표고는 약 {values["min"]}~{values["max"]}m다. 도로는 구역 경계에서 잘린 보도와 차도를 포함한다. 녹지 수목은 공원과 숲을 표현한 모형이다. 가이드에는 별도로 선정한 명소를 포함하지 않았다.','| 구역 | 도로 | 토지 다각형 | 녹지 연출 수목 | 가이드 | 역 | 공원 | 화장실 | 편의점 | 대여소 | 공공시설 |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
 lines[-1]+='\n'+'\n'.join('| '+' | '.join(map(str,row))+' |'for row in rows)
 count=values['count'];n=values['matched']
 lines.append(f'신규 경계 {count}곳에서 표고 {129*count:,}쌍과 도로 종점 {n:,}쌍을 확인했다. 같은 좌표를 공유하는 종점은 하나로 세었다. 수면은 경계 양쪽에서 물로 분류된 선분의 대칭 차이로 비교했다.')
 lines.append('[Geofabrik 한국 추출본](https://download.geofabrik.de/asia/south-korea.html)의 2026년 12월 11일자 [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) 자료를 사용했다. OSM 파생 자료는 ODbL 1.0으로 제공한다. 표고는 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium 14레벨에서 보간했다. 음수 이상값과 국소적인 돌출점을 완화했으나 건물이 표고에 미치는 영향이 남을 수 있다. 공중·개방화장실 정보는 [서울시 자료](https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do)에서 같은 위치를 합쳤다. 서울 밖의 지역이나 미등록 시설까지 포괄하지 않으며 실제 개방 여부는 달라질 수 있다.')
 if values['errors']:
  lines.append('추가 확인이 필요한 경계는 다음과 같다.')
  lines.extend(f'- {k}와 {j} 사이의 높이차 최대 {dt:.3f}m, 수면 경계 차이 {dw:.3f}m, 도로 끝점 불일치 {len(a)+len(b)}건' for k,j,axis,side,dt,dw,a,b in values['errors'])
 else:lines.append('검사한 경계에서 높이와 도로 끝점이 일치했다. 수면 구간의 차이는 경계마다 1cm 미만이었다.')
 out=Path(f'GEOGRAPHY{r}.md')
 tmp=out.with_suffix('.part');tmp.write_text('\n\n'.join(lines)+'\n');tmp.replace(out)
if __name__=='__main__':
 for r in map(int,sys.argv[1:]):
  if not os.getenv('REPORT_ONLY'):
   fit(r);audit(r)
  report(r)
