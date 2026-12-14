"""Mapo and Seonyudo manual matches. Terrain is the post-build grid."""
import csv
import json
import sys
from pathlib import Path
from shapely import Polygon
from commercial import read, surveys, footprint, plant

records = read('local-sites')
if len(sys.argv)>1:
    ids = {r['register'] for r in records}
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        reg = {r[14]:r for r in csv.reader(f) if r[14] in ids}
    for r in records:
        t = reg[r['register']]
        assert t[9] in r['address'] and int(t[34]) == int(r['floors']) and float(t[36])==float(r['height'])
source = surveys([dict(r,gangnam='') for r in records])
models = []
for r in records:
    m = footprint(dict(r,key=r['object']),source=source.__getitem__)
    t,i = r['rows'].split(':')
    b = source[t]['buildings'][int(i)]
    assert b[1] == int(r['raw']) and b[3] in (None,m['height'])
    p = Polygon(m['outline'])
    assert p.is_valid and abs(p.area-Polygon(b[0]).area)<p.area*.015
    m.update({k:r[k] for k in ['name','address','layer','profile','palette']})
    m.update(id='local-'+r['object'],plant=plant(p))
    if r['profile']=='visitor':
        # Place the whole terrace above the highest corner of the filter bed.
        m['ground'] = 13.94
        m['depth'] = 5
    models.append(m)
Path('src/local-buildings.json').write_text('[\n'+',\n'.join(json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in models)+'\n]\n')
