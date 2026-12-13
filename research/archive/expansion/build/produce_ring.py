from load_ring import ring,center
from origins import origins
from pathlib import Path
import json,sys,runpy,time
import extract2
extract2.center=center
extract2.underground.update({'명지대입구역','불광역','녹번역','역촌역','영등포역(지하)','신풍역','보라매역','보라매공원역','보라매병원역','보라매역(7호선)','장승배기역','상도역','숭실대입구역','노들역','흑석역','신대방삼거리역','가산디지털단지역','양천구청역','신정네거리역','화곡역','방화역','마곡역','마곡나루역','양천향교역','신목동역','당곡역','대림역','구로디지털단지역','도림사거리역','숙대입구역','삼각지역','효창공원앞역','서울역(지하)','독립문역','무악재역','경복궁역','영등포시장역','용산역(지하)','신용산역','이촌역(지하)','여의도역(9호선)','샛강역','9호선 샛강역'})
extract_src=Path('extract2.py').read_text().replace("from ring2 import center","from load_ring import center").replace(" or k.startswith(\"x-2z-2\")"," or not rows")
extract_src=extract_src[extract_src.index('def extract(k):'):extract_src.index("if __name__")]
exec(extract_src,extract2.__dict__)
osm=Path('osm2.py').read_text().replace("from ring2 import center","from load_ring import center").replace("glob(k+'*.json')","glob(k+'*.json')")
supplement=Path('supplement2.py').read_text().replace("roads=json.load(open('roads2.json'));stats={}","stats={}")
roads=json.load(open('roads2.json'))
outside=Path('outside.py').read_text().replace("for k in sys.argv[1:]:fill(k)","")
context={}
exec(outside,context)
def ready(k):
 p=Path('../geo')
 return (p/(k+'.json')).exists() or all((p/(k+'-'+str(i)+'.json')).exists() for i in range(4))
def run(k):
 p=Path(k)
 if not (p/'base.json').exists():extract2.extract(k)
 if not ready(k):return False
 sys.argv=['osm2.py',k]
 exec(osm,{})
 exec(supplement,{'roads':roads})
 context['fill'](k)
 origins(k)
 return True
if __name__=='__main__':
 blocks=ring(int(sys.argv[1]))
 start=time.time()
 while time.time()-start<1800:
  todo=[k for k in blocks if not (Path('../data')/k/'origins.json').exists()]
  if not todo:break
  count=sum(run(k) for k in todo if (Path(k)/'downloaded').exists())
  if not count:time.sleep(2)
