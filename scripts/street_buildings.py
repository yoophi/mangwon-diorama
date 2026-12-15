"""Bake reviewed building footprints and a street-facing entrance after terrain.js."""
import json
import math
from collections import defaultdict
from pathlib import Path

from shapely import LineString, Point, Polygon, union_all
from shapely.affinity import rotate, translate
from shapely.ops import nearest_points

from building_footprint import footprint, ground, tiles
from commercial import plant, surveys


def facade(m, roads):
    # Compare outward normals in world space. Prefer wide, nearby streets
    # and continuous walls long enough for a main entrance.
    ring = Polygon(m['outline'])
    world = translate(rotate(ring, m['angle'], origin=(0, 0)), m['x'], m['z'])
    sign = 1 if world.exterior.is_ccw else -1
    edges = list(world.exterior.coords)
    best = (-math.inf, max(range(len(edges)-1), key=lambda j: math.dist(edges[j], edges[j+1])))
    for i, ((x, z), (a, b)) in enumerate(zip(edges, edges[1:])):
        length = math.hypot(a-x, b-z)
        if length < 5:
            continue
        nx, nz = sign*(b-z)/length, sign*(x-a)/length
        mid = Point((x+a)/2, (z+b)/2)
        best = max(best, (min(length, 40)*.01, i))
        for line, width in roads:
            p = nearest_points(mid, line)[1]
            dist = mid.distance(p)
            facing = ((p.x-mid.x)*nx + (p.y-mid.y)*nz)/max(.01, dist)
            if facing < .48 or dist > 85 or LineString([mid, p]).intersection(world).length > .5:
                continue
            best = max(best, (facing*22 + min(width, 32)*.62 + min(length, 28)*.59 - dist*.48, i))
    return best[1]


def camera(m, neighbors):
    # Trace from three points on the facade toward the reader. Elevate the
    # camera or move slightly along the street when towers block the view.
    p = Polygon(m['outline'])
    edge = list(p.exterior.coords)[m['front']:m['front']+2]
    wall = translate(rotate(LineString(edge), m['angle'], origin=(0, 0)), m['x'], m['z'])
    (x,z),(u,v) = wall.coords
    sign = 1 if p.exterior.is_ccw else -1
    bearing = math.atan2(sign*(v-z), sign*(x-u))
    best = (math.inf, 0, 0)
    for turn in (.28, -.28, 0, .56, -.56):
        a = bearing+turn
        rise = .44
        for fraction in (.16, .5, .84):
            pt = wall.interpolate(fraction, normalized=True)
            ray = LineString([pt, (pt.x+350*math.sin(a), pt.y+350*math.cos(a))])
            for shape, height in neighbors:
                if not shape.intersects(ray):
                    continue
                distance = pt.distance(shape.intersection(ray))
                rise = max(rise, math.atan2(height+1, distance))
        best = min(best, (rise+.16*abs(turn-.28), turn, rise))
    _, turn, rise = best
    return [turn, round(min(1.08, rise), 3)]


def generate(records, attributes):
    source = surveys(records)
    models = []
    by_tile = defaultdict(list)
    for r in records:
        m = footprint(dict(r, key=r['name']), source=source.__getitem__)
        shape = Polygon(m['outline'])
        # Rounding a narrow notch to centimetres can make its sides cross.
        if not shape.is_valid:
            shape = shape.buffer(0).simplify(.02)
            m['outline'] = [[round(x, 5), round(z, 5)] for x, z in list(shape.exterior.coords)[:-1]]
            shape = Polygon(m['outline'])
        assert shape.is_valid and shape.area > 30, r
        uses, pieces = set(), []
        for tile, ids in m['rows'].items():
            for i in ids:
                row = source[tile]['buildings'][i]
                uses.add(row[4])
                pieces.append(translate(Polygon(row[0]).buffer(0), *tiles[tile]))
                assert row[1] == int(r['original']), r
                if r['source'] == 'map':
                    assert row[3] == m['height'], r
        assert len(uses) == 1, r
        original = union_all(pieces)
        world = translate(rotate(shape, m['angle'], origin=(0, 0)), m['x'], m['z'])
        assert original.symmetric_difference(world).area < .015*original.area, r
        use = uses.pop()
        m['layer'] = 'business' if '근린생활' in use or use in ('판매시설', '업무시설', '숙박시설') else 'other'
        m.update(**attributes(r), roof=plant(shape))
        for key in ('name', 'address', 'source', 'related'):
            m[key] = r[key]
        if r['gangnam']:
            d = source['gangnam']
            i = int(r['gangnam'])
            p = Polygon(d['buildings'][i][0])
            assert translate(p, 11095.12, 6539.08).intersection(world).area > .95*p.area
            levels = sorted(ground(d['terrain'], *p.exterior.interpolate(j/32, normalized=True).coords[0])
                            for j in range(32))
            y = levels[16]
            m['gangnam'] = [[i], round(y, 2), max(3, math.ceil(y-levels[0])+2)]
        models.append(m)
        for tile, (x, z) in tiles.items():
            if abs(x-m['x']) < 1420 and abs(z-m['z']) < 1420:
                by_tile[tile].append(m)
    streets, neighbors = defaultdict(list), defaultdict(list)
    for tile, group in by_tile.items():
        path = 'dist/map.json' if tile == 'c' else f'dist/tiles/{tile}.json'
        x, z = tiles[tile]
        d = json.loads(Path(path).read_bytes())
        for i, (ring, floors, _, height, *_) in enumerate(d['buildings']):
            # The raw row can have zero floors even for a 35-storey tower.
            apt = d.get('apartments', {}).get(str(i), {})
            h = apt.get('h') or height or (floors or 2)*3.18+.5
            for m in group:
                if i in m['rows'].get(tile, []):
                    continue
                distance = math.hypot(ring[0][0]+x-m['x'], ring[0][1]+z-m['z'])
                if distance > min(460, 2.2*h+110):
                    continue
                shape = translate(Polygon(ring).buffer(0), x, z)
                base = apt.get('y', ground(d['terrain'], *ring[0]))
                neighbors[m['id']].append((shape, h+base-m['ground']))
        for line, width, name, bridge, *_ in d['roads']:
            if bridge or width < 4 or len(line) < 2:
                continue
            street = LineString([(x+u, z+v) for u, v in line])
            for m in group:
                if street.distance(Point(m['x'], m['z'])) < 100:
                    streets[m['id']].append((street, width))
    for m in models:
        m['front'] = facade(m, streets[m['id']])
        m['view'] = camera(m, neighbors[m['id']])
        yield m
