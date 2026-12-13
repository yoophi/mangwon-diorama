from validate import *
def num(x):return f'{x:,}'
def row(k,d):
 return '| '+k+' | '+' | '.join(num(d.get(key,0)) for key in ['all','register','floors','unknown','osmOther','ovOther'])+' |\n'
def generate(r):
 size=r*2+1
 data=json.load(open(f'results{r}.json'))
 summary=json.load(open(f'summary{r}.json'))
 initial=Path(f'initial{r}.json')
 before=len(json.loads(initial.read_text())['different']) if initial.exists() else 0
 tot=summary['counts']
 assert len(data)==8*r and len(summary['different'])==0
 text=f'''# 망원 {size}×{size} 확장 구역의 건물 검증

2026년 12월 13일 기준. 이번 외곽 {8*r}개 구역만 집계했다. 각 칸은 중심에서 사방 1km 범위다. 칸 이름의 x는 동쪽, z는 남쪽으로 이동한 칸 수다. 중앙은 북위 37.5552°, 동경 126.9035°다. 예를 들어 x{-r}z{-r}은 중앙에서 서쪽과 북쪽으로 각각 {2*r}km 이동한 구역이다.

## 구역별 결과

건물 수는 칸 경계에서 잘린 조각을 각각 포함한다. 대장, 층수 추정, 층수 미상은 높이 정보의 구분이다. OSM과 Overture는 서울시 자료 밖에서 보완한 외곽선 수이며 합계에 이미 포함했다.

| 구역 | 건물 조각 | 대장 높이 | 층수 추정 | 층수 미상 | OSM 외곽 | Overture 외곽 |
|---|---:|---:|---:|---:|---:|---:|
'''
 text+=''.join(row(k,v)for k,v in data.items())+row('**합계**',tot)
 text+=f'''
## 대조 기준과 검사

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 건물 외곽선과 [서울시 건축물대장 표제부](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do)를 대조했다. [국토교통부 전국 법정동](https://www.data.go.kr/data/15063424/fileData.do)으로 법정동 코드를 확인했다. 건물의 필지번호, 층수, 사용승인연도(있을 경우), 연면적 차이 0.15㎡ 미만을 확인하고, 일치하는 후보가 양쪽에 하나만 있을 때 층수 n에 대해 2.2n~6n+2m 안의 높이를 채택했다. 미확인 건물은 층당 3.18m에 0.5m를 더한 모형 높이로 표시하고, 층수 미상은 2층을 가정한다.

층수 미상인 서울시 외곽선은 [OpenStreetMap](https://www.openstreetmap.org/copyright) 건물과 비교했다. 서로의 도형 중심을 포함하고 교집합/합집합 면적비가 0.73 이상인 경우를 선별했다. {num(tot.get('osm',0))}개에 OSM 층수를 보완했다. 별도 {num(tot.get('road',0))}개는 도로명주소의 대장 후보가 하나이며 준공연도 일치, 높이 차이 1m 이내, 층수 차이 1개 층 이내를 확인해 대장 값으로 반영했다.

고유한 원본 객체는 {num(summary['unique'])}개다. 외곽선 유효성, 좌표 범위, 방향, 층별 높이 범위를 검사했다. 이웃 칸과 공유하는 {num(summary['shared'])}개 객체 중 최초 속성 불일치 {before}개를 발견했다. 경계를 걸친 동일 건물의 대장 높이가 다를 경우 기존 칸의 판정을 따르고, 이번 외곽끼리 판정이 다른 경우 대장 높이를 비워 양쪽 모두 추정으로 표시했다. 재검사에서 속성 불일치는 0개였다. 지형과 모형 표현에서 생기는 경계 이음새까지 검사한 수치는 아니다.

## 서울시 외곽의 보완과 한계

서울시 외곽의 자료 공백은 서울시 경계 밖에 대표점이 있는 건물 중 기존 외곽과 겹치지 않는 [OSM](https://www.openstreetmap.org/copyright) 도형으로 우선 보완했다. 북서쪽 일대에서는 [Overture Maps](https://overturemaps.org/attribution/) 2026-11-18.0의 [Shi 등, 동아시아 건물 데이터](https://doi.org/10.5281/zenodo.8174931)도 대조했다. 이 자료는 원도형 30㎡ 이상이며 건물·주요 차도·수면과 겹치지 않는 후보만 포함했다. 해당 원자료는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)으로 공개됐다. 좌표 변환, 범위 자르기 및 중복 제거를 거쳤다. 위성영상에서 추출한 이 도형들은 실제와 다를 수 있고 전체 지역을 덮지 않는다. 위치와 제작 시점이 달라 누락·중복·철거 건물이 있을 수 있다. 서울시 밖은 서울시 대장 높이를 적용하지 않았다. OSM 파생 자료는 © OpenStreetMap 기여자, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따른다.
'''
 if r==2:text+='''
## 여의도 복합시설

여의도 x1z2에서 같은 필지의 여러 동에 대표 건물의 층수가 반복된 문제가 있었다. 도로명주소와 대장 동명을 [파크원 타워1](https://www.openstreetmap.org/way/874639189), [타워2](https://www.openstreetmap.org/way/874639190), [더현대 서울](https://www.openstreetmap.org/way/874639191), [호텔](https://www.openstreetmap.org/way/874639192), [One IFC](https://www.openstreetmap.org/way/621752526), [Two IFC](https://www.openstreetmap.org/way/621752527), [Three IFC](https://www.openstreetmap.org/way/621752528), [콘래드 서울](https://www.openstreetmap.org/way/500362301)의 각각 대응하는 외곽과 비교했다. 여의대로 108과 국제금융로 10의 대장 동별 기록으로 높이 8개를 정정했다. 파크원 타워1은 69층 317.7m, 타워2는 53층 245.7m다. IFC몰 남북 출입 시설에는 몰의 지상 1층을 적용하고 높이는 추정으로 남겼다. 다른 복합시설에서도 필지별 대표 층수가 반복될 수 있다.
'''
 if r==3:text+="""
## 경계와 지하 시설

북서 네 칸은 서울시 건물 레이어가 두 번 모두 빈 결과를 반환해 OSM과 Overture로 보완했다. 사각형 전체가 서울 행정구역에 속하지 않는다. 경기도 쪽은 외곽 자료가 성긴 곳이 있다. 남부는 관악구와 서초구 표제부도 추가로 대조했다.

광화문역·경복궁역 등 선로와 겹친 긴 역 도형이 지상 2층 건물로 솟는 현상을 피하기 위해 지하철 통합 도형을 선별해 제외했다. 동작역 4호선처럼 고가 승강장과 연결 통로가 섞이는 곳은 역사의 입체 구조가 생략될 수 있다. 지하철역이나 고가 선로를 정밀하게 재현한 모형으로 해석하면 안 된다.
"""
 Path(f'BUILDINGS{r}.md').write_text(text)
generate(int(sys.argv[1]))
