from post_bulk import report
from pathlib import Path
import json
def emit(r,text):
 p=Path(f'GEOGRAPHY{r}.md');s=p.read_text()
 s=s.replace('녹지 수목은 공원과 숲을 표현한 모형이다.','녹지 수목은 공원과 숲을 표현한 모형이다. 표의 수목 수는 지도 파일로 묶기 전의 후보 수다. 최종 지도는 건물 3m 이내의 후보를 추가로 제외한다.')
 if text.strip():s+='\n'+text.strip()+'\n'
 p.with_suffix('.part').write_text(s)
 p.with_suffix('.part').replace(p)
info={r:json.load(open(f'audit{r}.json'))for r in range(1,13)}
assert not any(row['errors'] for row in info.values())
for r in (2,3):
 p=Path(f'GEOGRAPHY{r}.md')
 s=p.read_text()
 for row in info[r]['rows']:
  start=s.index(f'| {row[0]} |')
  end=s.index('\n',start)
  s=s[:start]+'| '+' | '.join(map(str,row))+' |'+s[end:]
 if r==3:
  s=s.replace('연결판의 안쪽 세 블록에 아래 패치를 적용하면 2단계 도로 묶음은 두 개 늘어 17,837개가 된다.', '연결판의 안쪽 세 블록에 아래 패치를 적용해 2단계 도로 묶음은 두 개 늘어 17,837개가 됐다.')
  if '형제봉능선' not in s:s+='\n4단계 연결 시 형제봉능선과 행주산성로 부근, 용산의 도로 조각 3개를 추가했다. 이 문서의 개수에는 해당 변경을 포함했다.\n'
 if r==2 and '도림로112길' not in s:s+='\n3단계 연결 시 보도 접점 하나를 복원하고 보도와 도림로112길 두 조각을 추가했다. 이 문서의 개수에는 해당 변경을 포함했다.\n'
 p.write_text(s)
notes={4:'''
## 이전 지도와 닿는 길 확인

앞선 블록은 OSM API 원본을 사용했고 이번 단계부터는 일괄 다운로드한 자료를 썼다. 첫 비교에서 다섯 경계가 맞지 않아 다음과 같이 조정했다.

| 기존 블록 | 출처 | 복원한 조각 |
|---|---|---|
| x3z-3 | [형제봉능선](https://www.openstreetmap.org/way/848767987) | (938.3, −999.9)에서 (938.4, −1000)까지 약 0.146m |
| x-3z-2 | [행주산성로 인근 도로](https://www.openstreetmap.org/way/1036507408) | (−999.7, −818.4)에서 (−1000, −818.2)까지 약 0.351m |
| x3z1 | [용산 진입로](https://www.openstreetmap.org/way/256788902) | (1000, −209.5)에서 (999.7, −209.5)까지 약 0.253m |

세 곳은 경계에서 잘린 0.5m 미만의 선분이 최초 생성 때 제외된 경우였다. 길이는 반올림하기 전의 지역 좌표 기준이다. 나머지 두 곳은 두 원자료의 도로 굴곡이 다르다. x-4z-3 자유로의 두 차도와 x4z2 강변북로의 네 차도·연결로에서 새 블록의 경계 접점만 기존 블록에 맞췄다. 위치 보정 폭은 0.2~4.8m였다.

x4z0 상업지와 정원 네 면은 반올림으로 인해 자기교차가 생겨 더 정밀한 좌표로 복원했다.
''',5:'x-3z5의 작은 수면 일부가 면적 필터에 걸려 경계에서 약 0.7m 차이가 났다. 해당 도형의 원본 경계점을 복구했다.',
6:'x-5z-3에서 한강 다각형을 단순화할 때 경계점 하나가 빠져 약 466.9m 길이의 지도가 맞닿는 선에서 수면이 일치하지 않았다. 해당 점을 원본 좌표로 복구해 재검사했다.',
8:'x8z3 탄천 수면의 조각을 원본 경계에 맞춰 보완했다.',
11:'x11z-6 왕숙천 수면과 x11z2 수림지를 보완했다. 반올림으로 도형이 무효가 된 곳은 원본의 더 정밀한 좌표를 사용했다.',
12:'x12z-7, x12z-5, x12z-4의 수림지 세 면이 반올림으로 무효가 되어 더 정밀한 좌표로 복원했다.'}
for r in range(4,13):
 report(r);emit(r,notes.get(r,''))
def totals(start):
 group=[v for k,v in info.items() if k>=start]
 p=sum(v['count']for v in group)
 print(start,sum(len(v['rows'])-1 for v in group),p,p*129,sum(v['matched'] for v in group),[sum(v['rows'][-1][j]for v in group)for j in range(1,11)])
totals(4);totals(1)
