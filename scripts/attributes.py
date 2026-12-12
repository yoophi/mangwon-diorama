"""Refresh per-building provenance and heights without repainting unchanged footprints."""
import json,sys
from pathlib import Path
for k in sys.argv[2:]:
 folder=Path(sys.argv[1])/k
 path=Path('public/tiles')/(k+'.json')
 def read(name):return json.loads((folder/(name+'.json')).read_text())
 d=json.loads(path.read_text())
 buildings=read('buildings')
 assert [b[0] for b in buildings]==[b[0] for b in d['buildings']],k
 d.update(buildings=buildings,origins=read('origins'),canopy=read('canopy'),flow=read('flow'),guide=read('extra')+read('guide'))
 assert all(0<=int(i)<len(buildings) for i in d['origins'])
 path.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
