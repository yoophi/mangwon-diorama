"""Bake the reviewed 15+ floor commercial inventory. Run after scripts/terrain.js."""
import csv
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

from shapely import Polygon, union_all
from shapely.affinity import rotate, translate
from shapely.ops import polylabel

from building_footprint import footprint, ground, tiles


def read(name):
    with Path('scripts/'+name+'.tsv').open(encoding='utf8') as f:
        return list(csv.DictReader(f, delimiter='\t'))


def audit(path, records):
    # Retain long identifiers as strings. Shared groups have equal dimensions.
    with open(path, encoding='cp949', errors='replace') as f:
        registry = {r[14]: r for r in csv.reader(f) if len(r) > 36 and r[18] == '주건축물'
                    and int(r[34] or 0) >= 15 and ('근린생활' in r[27] or r[27] in
                    ('판매시설', '판매및영업시설', '업무시설', '숙박시설'))}
    assert set(registry) == {k for r in records for k in r['register'].split(',')}
    for r in records:
        for k in r['register'].split(','):
            t = registry[k]
            assert t[0][6:] == r['lot'], k
            if r.get('existing'):
                continue
            if r.get('object') == '34026510':
                assert (k, int(t[34]), float(t[36])) in [('10241100257772', 38, 183.48), ('1024112289', 33, 111.63)]
                continue
            assert t[27] == r['use'] and int(t[34]) == int(r['floors']), k
            if r.get('source') == 'register':
                assert float(t[36]) == float(r['height']), k
    print(len(registry), 'commercial main buildings in', len({r[1] for r in registry.values()}), 'districts')


def surveys(records):
    # Avoid caching the entire city when only a few rows in each tile are used.
    required = defaultdict(set)
    for r in records:
        for ref in r['rows'].split(','):
            tile, idx = ref.split(':')
            required[tile].add(int(idx))
        if r['gangnam']:
            required['gangnam'].update(map(int, r['gangnam'].split(',')))
    data = {}
    for tile, indices in required.items():
        path = 'map.json' if tile == 'c' else 'tiles/'+tile+'.json'
        raw = json.loads(Path('public/'+path).read_bytes())['buildings']
        selected = {i: raw[i] for i in indices}
        if tile == 'gangnam':
            terrain = json.loads(Path('public/'+path).read_bytes())['terrain']
        else:
            corrected = json.loads(Path('dist/'+path).read_bytes())
            assert all(corrected['buildings'][i][0] == v[0] for i,v in selected.items()), tile
            terrain = corrected['terrain']
        data[tile] = dict(buildings=selected, terrain=terrain)
    return data


def plant(p):
    pt = polylabel(p, tolerance=.24)
    return [round(u, 2) for u in (pt.x, pt.y, pt.distance(p.boundary))]


def ring(p):
    return [[round(x, 2), round(z, 2)] for x,z in list(p.exterior.coords)[:-1]]


def setback(p, fraction):
    # Estimate an inset tower for a broad retail podium. Erode the surveyed
    # outline so a re-entrant corner cannot leave upper floors floating.
    lo, hi = 0, math.sqrt(p.area)
    best = p
    for _ in range(14):
        d = (lo+hi)/2
        part = p.buffer(-d, join_style='mitre')
        if part.is_empty:
            hi = d
            continue
        if part.geom_type == 'MultiPolygon':
            part = max(part.geoms, key=lambda q:q.area)
        if abs(part.area/p.area-fraction) < abs(best.area/p.area-fraction):
            best = part
        if part.area < p.area*fraction:
            hi = d
        else:
            lo = d
    return best.simplify(.25)


def bake(r, source, parts):
    oid = r['object']
    m = footprint(dict(r, key=oid), source=source.__getitem__)
    m.update({k:r[k] for k in ['name','address','lot','profile','palette','source','use']})
    m['id'] = 'biz-'+oid
    p = Polygon(m['outline'])
    assert p.is_valid and p.area>60, oid
    def local(q):
        return rotate(translate(q,-m['x'],-m['z']),-m['angle'],origin=(0,0))
    original = []
    for t, indices in m['rows'].items():
        for i in indices:
            b = source[t]['buildings'][i]
            assert b[1] == int(r['raw']), (oid,t,i,b[1],r['raw'])
            original.append(translate(Polygon(b[0]).buffer(0), *tiles[t]))
    survey = local(union_all(original,grid_size=.05))
    assert survey.symmetric_difference(p).area < survey.area*.018, (oid,survey.area,p.area)
    if r['gangnam']:
        ids = list(map(int,r['gangnam'].split(',')))
        d = source['gangnam']
        pieces = [Polygon(d['buildings'][i][0]).buffer(0) for i in ids]
        shape = union_all(pieces)
        world = local(translate(shape,11095.12,6539.08))
        assert world.intersection(p).area > .90*world.area, oid
        levels = sorted(ground(d['terrain'],*piece.exterior.interpolate(j/32,normalized=True).coords[0])
                        for piece in pieces for j in range(32))
        y = levels[len(levels)//2]
        m['gangnam'] = [ids,round(y,2),max(3,math.ceil(y-levels[0])+2)]
    fraction = float(r['fraction'])
    tops = []
    if oid in parts:
        m['base'] = parts[oid]['base']
        for item in parts[oid]['towers']:
            q = local(Polygon(item['points']))
            assert q.is_valid and p.intersection(q).area >= .8*q.area, (oid,item['way'])
            q = p.intersection(q).simplify(.24)
            tops.append((q,item['floors'],item['height'] or m['height']))
    elif fraction < 1:
        m['base'] = 45 if oid=='33703636' else round(min(19, max(8, .15*m['height'])),1)
        tops.append((setback(p, fraction),m['floors'],m['height']))
    if tops:
        m['towers'] = []
        for q, floors, h in tops:
            if q.geom_type == "MultiPolygon":
                main = max(q.geoms,key=lambda g:g.area)
                assert main.area > q.area*.97, (oid,q.area,main.area)
                q = main
            points = ring(q)
            assert Polygon(points).is_valid and q.area > 40 and h > m['base'], oid
            m['towers'].append(dict(outline=points,plant=plant(q),height=h,floors=floors))
        assert max(t['height'] for t in m['towers']) == m['height'], oid
        if p.area > 1500:
            # Keep the planted mechanical deck clear of every upper volume.
            area = p.difference(union_all([q for q,_,_ in tops])).buffer(-1)
            if not area.is_empty:
                if area.geom_type == 'MultiPolygon':
                    area = max(area.geoms, key=lambda g:g.area)
                x,z,radius = plant(area)
                if radius > 4:
                    m['plazas'] = [[x,z,min(11,radius)]]
    else:
        m['plant'] = plant(p)
    return m


if __name__ == '__main__':
    records = read('commercial')
    if len(sys.argv)>1:
        audit(sys.argv[1], records+read('commercial-review'))
    parts = json.loads(Path('scripts/commercial-parts.json').read_text())
    source = surveys(records)
    models = [bake(r,source,parts) for r in records if not r['existing']]
    existing = {r['existing']:[r['address'],int(r['floors']),float(r['height'])] for r in records if r['existing']}
    def compact(v):
        return json.dumps(v,ensure_ascii=False,separators=(',',':'))
    Path('src/commercial-buildings.json').write_text('{"existing":'+compact(existing)+
        ',\n"models":[\n'+',\n'.join(map(compact,models))+'\n]}\n')
    print(len(models),'new,',len(existing),'preserved,',sum('towers' in s for s in models),'podiums')
