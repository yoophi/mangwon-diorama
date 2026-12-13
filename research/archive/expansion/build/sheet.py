from totals import *
import hashlib,contextlib,io
def report(r):
 data={}
 with contextlib.redirect_stdout(io.StringIO()):
  counts=totals(r)
 keys=[('all','조각'),('register','대장 높이'),('floors','층수 추정'),('unknown','층수 미상')]
 txt='''# 건물 데이터 점검 요약

망원 지도에 포함된 칸을 합산했다. 강남대로 374 단독 지도는 제외했다. 같은 건물이 여러 칸에 걸치거나 여러 도형으로 표현된 경우 각 조각을 따로 센다.

| 확장 단계 | 추가 칸 | 건물 조각 | 대장 높이 | 층수 추정 | 층수 미상 | 대장 비율 |
|---|---:|---:|---:|---:|---:|---:|
'''
 def row(label,n,d):return '| '+label+' | '+str(n)+' | '+' | '.join(f'{d[k]:,}' for k,_ in keys)+' | '+f"{100*d['register']/d['all']:.1f}%"+' |\n'
 core=json.load(open('../../mangwon-diorama/public/map.json'))['buildings']
 txt+=row('중앙',1,{'all':len(core),'register':sum(bool(b[3]) for b in core),'floors':sum(bool(b[1]) and not b[3] for b in core),'unknown':sum(not b[1] for b in core)})
 for j in range(1,r+1):
  layer=json.load(open('results.json' if j==1 else f'results{j}.json'));layer.pop('gangnam',None)
  txt+=row(str(j),len(layer),sum((Counter(d)for d in layer.values()),Counter()))
  data.update(layer)
 txt+=row('**전체**',len(data)+1,counts)
 txt+=f"""
전체 {counts['all']:,}개 중 {counts['register']:,}개에 [서울시 건축물대장](https://data.seoul.go.kr/dataList/OA-22424/S/1/datasetView.do) 높이를 적용했다. 그 외에는 기록된 층수에 기반해 높이를 계산하거나, 층수가 없을 때 2층으로 가정했다. 건물 대장과 외곽선의 작성 시점 및 복합건물의 대표 층수 때문에 개별 건물과 불일치할 수 있다.

[서울도시공간포털](https://urban.seoul.go.kr/view/map/main.html) 외곽을 우선했다. 서울시 경계 밖에서 [OpenStreetMap](https://www.openstreetmap.org/copyright) 자료 {counts['osmOther']:,}조각과 [Overture Maps](https://overturemaps.org/attribution/)의 [Shi 등 동아시아 건물 자료](https://doi.org/10.5281/zenodo.8174931) {counts['ovOther']:,}조각으로 보완했다. 데이터의 좌표 변환, 중복 검사와 경계 분할을 수행했다. © OpenStreetMap 기여자, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 및 Qian Shi 등 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

대장 비율은 지도의 각 조각에 높이값이 직접 연결된 비율이다. 지상의 실제 건물 중 몇 퍼센트를 수집했는지는 나타내지 않는다. 특히 서울 밖 산지와 개발지는 공개 건물 자료의 시점 차이와 누락 가능성이 크다.
"""
 Path('BUILDINGS-ALL.md').write_text(txt)
 print(len(data)+1,counts)
if __name__=='__main__':report(int(sys.argv[1]))
