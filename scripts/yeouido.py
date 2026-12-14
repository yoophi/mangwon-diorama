"""Bake reviewed Yeouido footprints. Optionally audit the OA-22424 snapshot."""
import csv
import json
import sys
from pathlib import Path

from shapely import Polygon, geometry
from shapely.affinity import affine_transform, rotate, translate
from shapely.ops import polylabel

from building_footprint import footprint, load, tiles


def verify_ledger(records, path):
    required = {(r['register'], r['address'], int(r['floors']), float(r['height'])) for r in records
                if r['register'] != '-'}
    found = set()
    with open(path, encoding='cp949', errors='replace') as f:
        for row in csv.reader(f):
            if len(row) < 37 or row[2] != '여의도동' or row[18] != '주건축물' or int(row[34] or 0) < 15:
                continue
            address = row[9]+' '+row[12]+('-'+row[13] if row[13] not in ('', '0') else '')
            found.add((row[14], address, int(row[34]), float(row[36] or 0)))
    heights = {v[:3]: v[3] for v in found}
    if heights.keys() != {v[:3] for v in required} or any(
            heights[v[:3]] not in (0, v[3]) for v in required):
        raise ValueError('Reconcile register changes with yeouido.tsv before rebaking')
    print(len(found), 'register entries matched including those with no height')


def verify_boundary(records, path):
    region = next(f for f in json.loads(Path(path).read_text())['features']
                  if f['properties']['adm_cd2'] == '1156054000')
    area = affine_transform(geometry.shape(region['geometry']),
                            [88360, 0, 0, -111000, -126.9035*88360, 37.5552*111000])
    expected = {k for r in records if int(r['raw']) >= 15 for k in r['rows'].split(',')}
    actual = set()
    for tile, (x, z) in tiles.items():
        if not area.intersects(geometry.box(x-1000, z-1000, x+1000, z+1000)):
            continue
        for i, (ring, floors, *_) in enumerate(load(tile)['buildings']):
            if floors >= 15 and area.covers(translate(Polygon(ring).representative_point(), x, z)):
                actual.add(f'{tile}:{i}')
    if actual != expected:
        raise ValueError(f'Check footprint coverage for {sorted(actual ^ expected)}')
    print(len(actual), 'tile rows verified in Yeoui-dong')


def bake(row, parts):
    ref = row['rows']
    profile = row['profile']
    key = 'yd-'+row['object']
    geometry = footprint(dict(row, key=key))
    model = dict(id=key, name=row['name'], address=row['address'], profile=profile, palette=row['palette'],
                 layer=row['layer'], source=row['heightSource'], **geometry)
    if ref in parts:
        group = parts[ref]
        model.update(base=group['base'], towers=[])
        for item in group['towers']:
            world = Polygon(item['points'])
            p = rotate(translate(world, -model['x'], -model['z']), -model['angle'], origin=(0, 0))
            assert p.is_valid and p.intersection(Polygon(model['outline'])).area > p.area*.7, ref
            ring = [[round(x, 2), round(z, 2)] for x, z in list(p.exterior.coords)[:-1]]
            model['towers'].append(dict(outline=ring, height=item.get('height', model['height']),
                                        floors=item.get('floors', model['floors'])))
    # Keep plant rooms on the roof even for concave wings and shared podiums.
    if profile not in ('annex', 'bundle', 'acro', 'angsana', 'tp'):
        for tower in model.get('towers', [model]):
            shape = Polygon(tower['outline'])
            point = polylabel(shape, tolerance=.3)
            tower['plant'] = [round(v, 2) for v in (point.x, point.y, point.distance(shape.boundary))]
    return model


if __name__ == '__main__':
    records = list(csv.DictReader(Path('scripts/yeouido.tsv').open(), delimiter='\t'))
    parts = json.loads(Path('scripts/yeouido-parts.json').read_text())
    if len(sys.argv) > 1:
        verify_ledger(records, sys.argv[1])
    if len(sys.argv) > 2:
        verify_boundary(records, sys.argv[2])
    for r in records:
        for ref in r['rows'].split(','):
            tile, index = ref.split(':')
            assert load(tile)['buildings'][int(index)][1] == int(r['raw']), ref
    models = [bake(r, parts) for r in records if r['profile'] != 'existing']
    assert len(models) == len({m['id'] for m in models})
    print(len(models), 'models including', len(parts), 'separate podiums')
    existing = {r['name']: dict(floors=int(r['floors']), height=float(r['height']),
                                address=r['address'], source=r['heightSource'])
                for r in records if r['profile'] == 'existing' and int(r['floors']) >= 15}

    def compact(item):
        return json.dumps(item, ensure_ascii=False, separators=(',', ':'))

    Path('src/yeouido-buildings.json').write_text(
        '{"existing":'+compact(existing)+',\n"models":[\n'+',\n'.join(map(compact, models))+'\n]}\n')
