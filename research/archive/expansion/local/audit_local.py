"""Check every reported count against its original web output and OSM candidate list."""
from regional import *
from prepare import read_json,digest
from selection import observations,points,flow
def fields(rows,t,c):
 return [len(t),len(c),sum(v<.6 for v in c.values()),sum(q[0]=='주요 명소' for q in rows),sum(q[0]!='주요 명소' for q in rows)]
def audit(maxr):
 top=read_json(root/'shortnames.json');opts=read_json(root/'shortlists.json')
 assert set(top)==set(opts)==set(REGIONS)
 for i in REGIONS:
  assert top[i]==(opts[i][0]['name']if opts[i]else '')
  assert all(v['source'].startswith('https://')for v in opts[i])
 allchoices=read_json(workspace/'selected.json')
 cache,pos=observations()
 source_ids=set();dups=Counter();counts=Counter();sensors=set();sources=Counter()
 byring=[];nomatch=[];treenames=set();roadmaps=Counter();distances=[];empty=[]
 for r in range(4,maxr+1):
  ids=RINGS[r]
  docs=(root/f'LOCAL{r}.md').read_text().splitlines()
  rows={q.split('|')[1].strip():[x.strip()for x in q.split('|')[2:-1]] for q in docs if q.startswith('| x') or q.startswith('| 합계')}
  assert set(rows)==set(ids)|{'합계'},r
  meta=read_json(workspace/f'ring{r}.json')
  candidates=read_json(root/f'candidates{r}.json')
  assert set(candidates)==set(ids)
  subtotal=Counter();sensors_r=set()
  for i in ids:
   p=data/i
   t,c,f,extra=[read_json(p/f'{k}.json')for k in ('trees','canopy','flow','extra')]
   assert extra==candidates[i]==allchoices[i]==points(i),(i,'places')
   assert all(read_json(workspace/f'{i}.{k}.json')==v for k,v in zip(['trees','canopy','flow','extra'],[t,c,f,extra])),(i,'output')
   expected,dist=flow(i,cache,pos)
   assert f==expected,(i,'traffic')
   sensors_r.update(f['stations'])
   roadmaps.update(f['roadSensors'].keys())
   distances.append(dist[f['fallback']])
   treenames.update(v[2]for v in t)
   guide=read_json(p/'guide.json')
   for v in extra:
    assert v[-1]not in source_ids,(i,v[-1])
    source_ids.add(v[-1])
    links=[q[0]for q in guide if q[-1]==v[-1]]
    if links:dups[links[0]]+=1
    sources[v[0]]+=1
   if not extra:empty.append(i)
   numbers=fields(extra,t,c)
   assert [f'{x:,}'for x in numbers]==rows[i][:5],i
   fallback=f['fallback']
   assert rows[i][5]==f"{fallback} {f['stations'][fallback]['name']} · {dist[fallback]:,} m",i
   block=meta['blocks'][i]
   assert block['fallback']==fallback and block['stations']==dist,i
   if block['building_hash']!=digest((p/'buildings.json').read_bytes()):nomatch.append(i)
   expected=dict(zip(['trees','limits','hidden','landmarks','shops'],numbers))
   expected.update(empty_trees=int(not t),empty_landmarks=int(not numbers[3]))
   assert all(block[k]==n for k,n in expected.items()),(i,'summary')
   subtotal.update(expected)
  subtotal.update(tiles=len(ids),sensors=len(sensors_r))
  assert dict(subtotal)==meta['counts'],r
  assert rows['합계'][:5]==[f"{subtotal[k]:,}"for k in ['trees','limits','hidden','landmarks','shops']],r
  byring.append((r,subtotal))
  sensors.update(sensors_r);counts.update(subtotal)
 counts['sensors']=len(sensors)
 print('stale',nomatch)
 print('sources',sources,'overlap',dups,'empty',empty)
 print('total',counts,'species',len(treenames),'roads',len(roadmaps),sum(roadmaps.values()),'range',min(distances),max(distances))
 if maxr==12 and not nomatch:
  cols=['tiles','trees','limits','hidden','landmarks','shops','sensors']
  table=['| 단계 | 구역 | 가로수 | 수관 제한 | 생략 | 명소 | 가게 | 통행 관측소 |','|---|---:|---:|---:|---:|---:|---:|---:|']
  for label,summary in [*byring,('합계',counts)]:
   table.append(f"| {label} | "+' | '.join(f'{summary[k]:,}' for k in cols)+' |')
  docs=['# 망원 확장 4~12단계 지역 자료 교차 검증',
  '구역별 웹 출력 네 파일을 다시 읽고 해당 단계의 LOCAL 문서 표와 대조했다. 개별 행과 합계가 모두 일치한다. 가로수 기록과 수관 제한 자료는 색인별로 비교했다. 건물 파일의 SHA-256이 수관 계산에 사용한 파일과 일치함을 확인했다. 대표 장소와 가게는 후보 명단, 좌표, 주소, 원본 링크까지 비교했다. 교통량은 최종 도로명으로 관측소 연결을 다시 계산해 일치 여부를 확인했다.',
  '\n'.join(table),
  f"통행 관측소 합계는 단계 간 중복을 제거한 값이다. {len(roadmaps)}개 도로명에서 구역별로 {sum(roadmaps.values())}건을 인근 동명 도로의 측정소에 연결했다. 다른 도로에는 구역별 기준 지점에서 얻은 시간대별 통행 패턴을 적용했다. 구역 중심과 기준 측정소의 거리는 {min(distances):,}~{max(distances):,} m다. 서울시 외곽으로 갈수록 실제 도로별 통행량과 다를 수 있다.",
  f"가로수 수종 표기는 기타를 포함해 {len(treenames)}가지다. {counts['empty_trees']}구역에는 서울시 가로수 기록이 없다. 명소와 상점 링크는 총 {len(source_ids):,}개이며 extra 사이의 중복은 없다. guide에도 같은 URL로 나타난 지점은 {sum(dups.values())}개다. 카테고리를 합산할 때 중복 제거가 필요하다. OSM 자료에서 조건을 통과한 명소와 가게가 모두 없는 구역은 {', '.join(empty)}이다.",
  '선정 결과는 영업 여부나 현장 검증을 뜻하지 않는다. 구역 명칭 후보는 건물의 주소, 지도 지명과 역명, 행정경계 중 확인 가능한 정보를 이용했다. 지도에 최종 채택된 명칭은 별도 편집에서 달라질 수 있다.']
  (root/'REGIONAL_CHECK.md').write_text('\n\n'.join(docs)+'\n')
 return nomatch
if __name__=='__main__':audit(int(sys.argv[1]))
