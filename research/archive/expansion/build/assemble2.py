from ring2 import *
import time,sys,runpy,json
def write2(name,body):Path(name+'2.py').write_text(body)
s=Path('extract.py').read_text().replace('from fetch import center','from ring2 import center').replace("'regs.json'","'regs2.json'").replace("Path('../data')/k/'buildings.json'","Path(k)/'base.json'")
s=s.replace("underground={","underground={'공덕역','마포역','대흥역','애오개역','아현역','9호선 노들역','9호선 노량진역','여의도역','여의나루역','국회의사당역','영등포시장역','영등포구청역','오목교역','목동역','등촌역','염창역','증미역','새절역','증산역','응암역','홍제역','충정로역','이대역','신촌역','서대문역','당산역','가양역','신길역','대방역','발산역','우장산역','선유도역','문래역','신정역','도림천역','양평역','까치산역','신도림역',")
s=s.replace('if piece.area<3:continue','if piece.geom_type!="Polygon" or piece.area<3:continue')
s=s.replace('  if not g.intersects(R):continue','  if not g.intersects(R):continue')
s=s.replace(' assert houses',' assert houses or k.startswith("x-2z-2")').replace("max(a[1] for a in houses),max(a[3] or 0 for a in houses)","max([a[1] for a in houses] or [0]),max([a[3] or 0 for a in houses] or [0])")
write2('extract',s)
s=Path('osm.py').read_text().replace('from fetch import center','from ring2 import center').replace("open('../data/'+k+'/buildings.json')","open(k+'/base.json')").replace("if b[1]:continue","if b[1]:continue").replace("if bids[j] in (301605795,557469309):print(k,bids[j],ratio)","").replace("and bids[j]!=301605795","")
s=s.replace("  poly=Polygon([nodes[i]","  if len(r['nodes'])<4 or any(i not in nodes for i in r['nodes']):continue\n  poly=Polygon([nodes[i]")
write2('osm',s)
s=Path('supplement.py').read_text().replace("open('roads.json')","open('roads2.json')").replace("sorted(pathlib.Path('.').glob('*/osmfloors.json'))","[pathlib.Path(k)/'osmfloors.json' for k in sys.argv[1:]]").replace('import json,','import sys,json,').replace("original=path.parent","file.parent.mkdir(exist_ok=True,parents=True)\n original=path.parent").replace("open('results.json','w').write(json.dumps(stats))","for k,v in stats.items():(pathlib.Path(k)/'stats.json').write_text(json.dumps(v))")
s=s.replace("if k=='gangnam':","if k=='gangnam':")
write2('supplement',s)
from extract2 import extract
roads=json.load(open('roads2.json'))
body=Path('supplement2.py').read_text().replace("roads=json.load(open('roads2.json'));stats={}","stats={}")
def ready(k):
 p=Path('../geo')
 return (p/(k+'.json')).exists() or all((p/(k+'-'+str(i)+'.json')).exists() for i in range(4))
while not all((Path(k)/'stats.json').exists() for k in blocks):
 done=False
 for k in blocks:
  p=Path(k)
  if not (p/'downloaded').exists() or (p/'stats.json').exists():continue
  if not (p/'base.json').exists():extract(k)
  if not ready(k):continue
  sys.argv=['osm2.py',k]
  runpy.run_path('osm2.py')
  exec(body,{'roads':roads})
  done=True
 if not done:time.sleep(2)
