"""Bake the optional ground layer. Run from the repo root with a Korea OSM PBF.
© OpenStreetMap contributors, ODbL 1.0. Distances are in the viewer's metres.
"""
from collections import Counter, defaultdict
import json
from pathlib import Path
import sys

import osmium
import shapely as sh
from shapely.affinity import translate, affine_transform
from shapely.ops import nearest_points
from schools import grounds, bounds

world = [88360, 0, 0, -111000, -88360 * 126.9035, 37.5552 * 111000]


def read(name):
    return json.loads(Path(name).read_bytes())


def survey(source):
    factory = osmium.geom.WKBFactory()
    areas = osmium.FileProcessor(source).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA))
    for area in areas.with_filter(osmium.filter.TagFilter(('amenity', 'school'), ('landuse', 'education'))):
        if 'building' in area.tags:
            continue
        try:
            poly = sh.from_wkb(factory.create_multipolygon(area))
        except RuntimeError:
            print('Invalid area skipped', area.id, area.tags.get('name'))
            continue
        poly = affine_transform(poly, world).buffer(0)
        if poly.intersects(bounds):
            yield ('w' if area.from_way() else 'r') + str(area.orig_id()), dict(area.tags), poly


def entrances(source):
    # Keep gate nodes, not similarly named transit stops or doors on buildings.
    points = {}
    for n in osmium.FileProcessor(source, osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('barrier', 'entrance')):
        x, z = (n.location.lon-126.9035)*88360, (37.5552-n.location.lat)*111000
        if not (-13010 < x < 25010 and -17010 < z < 15010):
            continue
        t = n.tags
        if t.get('public_transport') or t.get('highway') == 'bus_stop':
            continue
        gate = t.get('barrier') in ('gate', 'lift_gate', 'swing_gate', 'sliding_gate', 'kissing_gate')
        if gate or t.get('entrance') in ('yes', 'main', 'secondary', 'gate'):
            points[n.id] = (sh.Point(x, z), 10 if gate else 3, 4 if gate or t.get('entrance') == 'main' else 2.5)
    for w in osmium.FileProcessor(source, osmium.osm.WAY).with_filter(osmium.filter.KeyFilter('building')):
        for n in w.nodes:
            points.pop(n.ref, None)
    return points.values()


def geography(missing):
    # Use only linked teaching buildings and sports grounds for missing sites.
    sites = read('scripts/school-sites.json')
    origins = {'c': (0, 0), 'n': (0, -1), 's': (0, 1), 'w': (-1, 0), 'e': (1, 0),
               'nw': (-1, -1), 'ne': (1, -1), 'sw': (-1, 1), 'se': (1, 1)}
    for key in read('src/outer.json'):
        origins[key] = tuple(map(int, key[1:].split('z')))
    outlines = defaultdict(list)
    streets = []
    for key, (u, v) in origins.items():
        dx, dz = u*2000, v*2000
        tile = read('public/map.json' if key == 'c' else f'public/tiles/{key}.json')
        local = sites.get(key, {})
        for row in local.get('rows', []):
            for i in missing.intersection(row['schools']):
                ring = row.get('outline') or tile['buildings'][row['i']][0]
                outlines[i].append(translate(sh.Polygon(ring).buffer(0), dx, dz))
        for ring, _, _, _, ids in local.get('fields', []):
            for i in missing.intersection(ids):
                outlines[i].append(translate(sh.Polygon(ring).buffer(0), dx, dz))
        for i, (points, width, _, _, kind, *_) in enumerate(tile['roads']):
            if kind not in ('path', 'service', 'residential', 'living_street', 'footway', 'pedestrian', 'steps', 'cycleway'):
                continue
            if tile.get('roadLevels', {}).get(str(i), 0) or len(points) < 2:
                continue
            streets.append((sh.LineString([(x+dx,z+dz) for x,z in points]), width))
    return outlines, streets


def build(source):
    records = read('src/school-directory.json')
    sites = grounds(records, survey(source))
    shapes = [poly for _, _, poly in sites]
    linked = {i for _, ids, _ in sites for i in ids}
    campuses = read('src/campuses.json')
    university = sh.union_all([sh.Polygon(r[0], r[1:]).buffer(0) for c in campuses for r in c['polygons']])
    shared = {i for i, (*_, x, z) in enumerate(records) if i not in linked and university.covers(sh.Point(x,z))}
    missing = set(range(len(records))) - linked - shared
    outlines, streets = geography(missing)
    for i, parts in sorted(outlines.items()):
        # Limit inferred boundaries to the vicinity of the recorded footprints.
        shapes.append(sh.union_all(parts).buffer(7, join_style='mitre', mitre_limit=2).buffer(-3))
    shapes.extend(sh.get_parts(university))
    print('Schools: OSM / campus / estimated / omitted', len(linked), len(shared), len(outlines), len(missing-set(outlines)))
    print('Campuses', len(campuses))
    shapes = [sh.set_precision(p.intersection(bounds).simplify(.35), .1) for p in shapes]
    # Dissolve overlaps for fill. Retain shared boundaries once, never create
    # artificial fences along 500 m rendering cell seams.
    areas = sh.get_parts(sh.union_all(shapes))
    edges = [p.exterior for s in shapes for p in sh.get_parts(s) if p.geom_type == 'Polygon' and p.area > 1]
    index = sh.STRtree(edges)
    gaps = defaultdict(list)
    for pt, tolerance, radius in entrances(source):
        j = index.nearest(pt)
        if edges[j].distance(pt) <= tolerance:
            gaps[j].append((nearest_points(edges[j], pt)[0], radius, 'gate'))
    # The south entrance next to the dedicated gatehouse, see docs/SCHOOLS.md.
    donggyo = sh.Point(-51.8, -254.5)
    j = index.nearest(donggyo)
    assert edges[j].distance(donggyo) < 3
    gaps[j].append((nearest_points(edges[j], donggyo)[0], 3.6, 'model'))
    roads = sh.STRtree([p for p, _ in streets])
    for j, edge in enumerate(edges):
        interior = sh.Polygon(edge).buffer(-3)
        for k in sorted(roads.query(edge, predicate='crosses')):
            line, width = streets[k]
            if not interior.intersects(line):
                continue
            for p in sh.get_parts(edge.intersection(line)):
                if p.geom_type == 'Point' and not any(p.distance(a) < r for a,r,_ in gaps[j]):
                    gaps[j].append((p, max(2.5, min(6, width/2+1)), 'path'))
        if not gaps[j]:
            # Last resort: an approach ending just before the perimeter.
            options = []
            for k in sorted(roads.query(edge, predicate='dwithin', distance=12)):
                line, width = streets[k]
                for end, prev in [(line.coords[0],line.coords[1]),(line.coords[-1],line.coords[-2])]:
                    p = sh.Point(end)
                    a = nearest_points(edge,p)[0]
                    if a.distance(p) <= 12 and a.distance(sh.Point(prev)) > a.distance(p)+1:
                        options.append((a.distance(p), a, width))
            if options:
                _, p, w = min(options, key=lambda v:v[0])
                gaps[j].append((p, max(2.5,min(5,w/2+1)), 'approach'))
    print('Rings',len(edges),'with openings',sum(bool(g) for g in gaps.values()))
    print('Openings before merging',Counter(t for g in gaps.values() for _,_,t in g))
    openings = [p.buffer(r,quad_segs=8) for g in gaps.values() for p,r,_ in g]
    holes = sh.STRtree(openings)
    def cut(edge):
        nearby = holes.query(edge, predicate='intersects')
        return edge.difference(sh.union_all([openings[k] for k in nearby])) if len(nearby) else edge
    lines = sh.line_merge(sh.union_all([cut(edge) for edge in edges]))
    def coords(g):
        return [[round(x,2),round(z,2)] for x,z in g.coords]
    data = dict(areas=[[coords(p.exterior), *map(coords,p.interiors)] for p in areas if p.geom_type=='Polygon' and p.area>1],
                edges=[coords(line) for line in sh.get_parts(lines) if line.length>.5])
    Path('src/education-areas.json').write_text(json.dumps(data,separators=(',',':'))+'\n')

if __name__ == '__main__':
    build(sys.argv[1])
