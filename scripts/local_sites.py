"""Mapo and Seonyudo manual matches. Terrain is the post-build grid."""
import csv
import json
import sys
from pathlib import Path
from shapely import Polygon
from shapely.affinity import rotate, translate
from commercial import read, surveys, footprint, plant, ring

records = read('local-sites')
parts = json.loads(Path('scripts/blenheim-parts.json').read_text())
if len(sys.argv)>1:
    ids = {i for r in records for i in r['register'].split(',') if i}
    with open(sys.argv[1], encoding='cp949', errors='replace') as f:
        reg = {r[14]:r for r in csv.reader(f) if r[14] in ids}
    for r in records:
        if not r['register']:
            assert r['source']=='estimate' and r['raw']==r['floors']=='0'
            continue
        entries = [reg[i] for i in r['register'].split(',')]
        assert all(t[9] in r['address'] for t in entries)
        dims = {(int(t[34]),float(t[36])) for t in entries}
        expected = {(int(r['floors']),0 if r['source']=='estimate' else float(r['height']))}
        if r['profile']=='blenheim':
            expected = {(q['floors'],q['height']) for q in parts}
        assert dims==expected, r['rows']
source = surveys([dict(r,gangnam='') for r in records])
models = []
for r in records:
    m = footprint(dict(r,key=r['object']),source=source.__getitem__)
    t,i = r['rows'].split(':')
    b = source[t]['buildings'][int(i)]
    assert b[1] == int(r['raw']) and b[3] in (None,m['height'])
    p = Polygon(m['outline'])
    assert p.is_valid and abs(p.area-Polygon(b[0]).area)<p.area*.015
    m.update({k:r[k] for k in ['name','address','layer','profile','palette','source']})
    m.update(id='local-'+r['object'],plant=plant(p))
    if r['profile']=='blenheim':
        # Three mapped upper volumes belong to two registered buildings.
        m['towers'] = []
        for part in parts:
            block = translate(Polygon(part['points']),-m['x'],-m['z'])
            block = rotate(block,-m['angle'],origin=(0,0))
            top = block.intersection(p)
            assert top.geom_type=='Polygon' and top.area>.9*block.area
            m['towers'].append(dict(outline=ring(top),floors=part['floors'],height=part['height']))
        assert max(q['height'] for q in m['towers'])==m['height']
    if r['profile']=='visitor':
        # Place the whole terrace above the highest corner of the filter bed.
        m['ground'] = 13.94
        m['depth'] = 5
    models.append(m)
Path('src/local-buildings.json').write_text('[\n'+',\n'.join(json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in models)+'\n]\n')
