"""python3 scripts/borough-boundaries.py HangJeongDong_ver20261001.geojson
SGIS (KOGL 1) via vuski/admdongkor (CC BY 4.0). See docs/BOROUGH-DIORAMAS.md.
"""
import collections
import hashlib
import json
import pathlib
import sys

source = pathlib.Path(sys.argv[1]).read_bytes()
if hashlib.sha256(source).hexdigest() != '843ece3a0b3429742cd4a1b699cc13987a88b5e5401f382e7fdaaa194ea5e605':
    raise ValueError('Unexpected boundary release')
geo = json.loads(source)
assert geo['crs']['properties']['name'].endswith('CRS84')
groups = collections.defaultdict(set)
names = {}
dongs = set()
for feature in geo['features']:
    p = feature['properties']
    if p['sido'] != '11':
        continue
    code = p['sgg']
    assert names.setdefault(code, p['sggnm']) == p['sggnm']
    assert p['adm_cd2'] not in dongs
    dongs.add(p['adm_cd2'])
    edges = groups[code]
    assert feature['geometry']['type'] == 'MultiPolygon'
    for poly in feature['geometry']['coordinates']:
        for ring in poly:
            # Same local axes as src/geography.js, rounded to centimetres.
            pts = [(round((x-126.9035)*88360, 2), round((37.5552-y)*111000, 2)) for x,y in ring]
            assert pts[0] == pts[-1]
            for a,b in zip(pts, pts[1:]):
                if a == b:
                    continue
                if (b,a) in edges:
                    edges.remove((b,a))
                else:
                    assert (a,b) not in edges
                    edges.add((a,b))

assert len(dongs) == 427 and len(groups) == 25
rows = []
for code,edges in sorted(groups.items()):
    # Cancel shared dong edges, retaining all closed rings, including holes.
    outgoing = dict(edges)
    assert len(outgoing) == len(edges)
    rings = []
    while outgoing:
        start = a = min(outgoing)
        ring = []
        while a in outgoing:
            ring.append(a)
            a = outgoing.pop(a)
        assert len(ring) >= 3 and a == start
        rings.append(ring)
    rows.append(dict(code=code, name=names[code], rings=rings))
print(len(dongs), 'dong ->', len(rows), 'gu')
pathlib.Path('src/boroughs.json').write_text(json.dumps(rows, ensure_ascii=False, separators=(',',':'))+'\n')
