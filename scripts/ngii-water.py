"""Build Seoul river vectors locally from the two NGII 1:5,000 SHP archives."""
import argparse
import gzip
import json
import subprocess
from collections import Counter
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import pyproj
import shapefile
import shapely as sh
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parents[1]
AREA = 'N3A_E0032111'
LINE = 'N3L_E0020000'
FIELDS = {AREA: 'UFID SCLS FMTA', LINE: 'UFID RVNU NAME DIVI TYPE STAT SCLS FMTA'}
CRS = pyproj.Transformer.from_crs(5179, 4326, always_xy=True)


def project(x, y):
    lon, lat = CRS.transform(x, y)
    return (lon-126.9035)*88360, (37.5552-lat)*111000


def load(folder, key, grid, city):
    x, z, u, v = grid.bounds
    bounds = pyproj.Transformer.from_crs(4326, 5179, always_xy=True).transform_bounds(
        126.9035+x/88360, 37.5552-v/111000, 126.9035+u/88360, 37.5552-z/111000)
    path = folder/(key+'.zip')
    initial = path.stat()
    with ZipFile(path) as archive:
        if archive.testzip() or initial.st_size != path.stat().st_size or initial.st_mtime != path.stat().st_mtime:
            raise ValueError(f'{key} download is incomplete')
        epsg = pyproj.CRS.from_wkt(archive.read(key+'.prj').decode()).to_epsg()
        if epsg != 5179:
            raise ValueError(f'{key} CRS {epsg}')
        reader = shapefile.Reader(**{k: BytesIO(archive.read(key+'.'+k)) for k in ('shp', 'shx', 'dbf')},
                                  encoding='cp949')
        if (reader.shapeType != (5 if key == AREA else 3) or len(reader) != reader.numShapes
                or [f[0] for f in reader.fields[1:]] != FIELDS[key].split()):
            raise ValueError(f'{key} SHP/DBF schema changed')
        geoms, rows = [], []
        for item in reader.iterShapeRecords(bbox=bounds):
            geoms.append(shape(item.shape.__geo_interface__))
            rows.append(item.record.as_dict())
        data = dict(records=len(reader), epsg=epsg, fields=FIELDS[key].split())
    geoms = sh.transform(geoms, project, interleaved=False)
    selected = np.flatnonzero(sh.intersects(geoms, grid))
    geoms, rows = geoms[selected], [rows[i] for i in selected]
    if not sh.is_valid(geoms).all() or not len(rows):
        raise ValueError(key+' invalid or missing vectors')
    for name, indices in [('grid', range(len(rows))), ('seoul', np.flatnonzero(sh.intersects(geoms, city)))]:
        records = [rows[i] for i in indices]
        count = len(records)
        ids = [r['UFID'] for r in records]
        data[name] = dict(count=count, duplicateIds=count-len(set(ids)),
                          duplicateShapes=count-len(set(sh.to_wkb(sh.normalize(geoms[list(indices)])))),
                          blank={k: sum(r[k] in ('', None) for r in records) for k in data['fields']},
                          codes={k: Counter(r[k] for r in records) for k in ['DIVI','TYPE','STAT','SCLS'] if k in records[0]})
        if not all(ids) or data[name]['duplicateIds']:
            raise ValueError(key+' ambiguous identifiers')
    return geoms, rows, data


def parts(g, kind):
    if g.is_empty:
        return
    if g.geom_type == kind:
        yield g
    elif hasattr(g, 'geoms'):
        for item in g.geoms:
            yield from parts(item, kind)


def lakes(regions, rivers):
    # Keep detached OSM ponds and lakes, not a second set of river banks.
    polygons = []
    for q in regions:
        path = 'map.json' if q['id']=='c' else 'tiles/'+q['id']+'.json'
        tile = json.loads((ROOT/'dist'/path).read_bytes())
        areas = tile['areas']
        if q['id']=='c':
            areas.append([tile['water'], 'water'])
        for ring, kind, *_ in areas:
            if kind == 'water' and len(ring) >= 3:
                p = sh.Polygon([(x+q['x'], z+q['z']) for x,z in ring])
                polygons.extend(parts(sh.make_valid(p), 'Polygon'))
    candidates = sh.get_parts(sh.union_all(polygons, grid_size=.1))
    candidates = candidates[(sh.area(candidates) > 8) & (sh.area(candidates) > .009*sh.length(candidates)**2)]
    sh.prepare(rivers)
    return candidates[sh.disjoint(rivers, candidates)]


def path(g):
    return np.round(sh.get_coordinates(g), 2).tolist()


def rings(g):
    return [[path(r)[:-1] for r in sh.get_rings(p)] for p in parts(g, 'Polygon')]


def validate(features):
    # Test the serialised coordinates, not just the full-precision inputs.
    wet = [sh.Polygon(outer, holes) for t in features.values()
           for group in t[:2] for outer, *holes in group]
    lines = [sh.LineString(p) for t in features.values() for group in t[2:] for p in group]
    if not sh.is_valid(wet).all() or not sh.is_valid(lines).all():
        raise ValueError('Invalid geometry after rounding')
    union = sh.union_all(wet)
    network = sh.union_all(lines)
    duplicate = abs(sum(sh.length(lines))-network.length)
    overlap = union.intersection(network).length
    stats = dict(polygons=len(wet), lines=len(lines), duplicateM=round(duplicate, 3),
                 overlapM=round(overlap, 3), duplicateM2=round(abs(sum(sh.area(wet))-union.area), 3))
    print(stats, flush=True)
    if max(stats['duplicateM'],stats['overlapM'],stats['duplicateM2']) > .01:
        raise ValueError('Repeated linework or overlapping water')
    return stats


def build(folder, out):
    regions = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e',
        "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"
    ], cwd=ROOT))
    boxes = [sh.box(q['x']-1000,q['z']-1000,q['x']+1000,q['z']+1000) for q in regions]
    grid = sh.union_all(boxes)
    city = sh.Polygon(json.loads((ROOT/'scripts/seoul-ring.json').read_bytes()))
    polys, _, meta = load(folder, AREA, grid, city)
    lines, rows, info = load(folder, LINE, grid, city)
    if any(r['TYPE'] not in ['RCT001','RCT002'] or r['STAT'] != 'RCS000' for r in rows):
        raise ValueError('Check new types and dry channels before drawing')
    report = {AREA:meta, LINE:info}
    water = sh.intersection(sh.union_all(polys), grid)
    report['overlappingAreaM2'] = round(max(0.,sum(sh.area(sh.intersection(polys, grid)))-water.area), 3)
    still = lakes(regions, water)
    report['isolatedLakeCandidates'] = len(still)
    lake_tree, network = sh.STRtree(still), sh.STRtree(lines)
    # Intersect once per cell. The client draws butt caps across shared edges.
    segments = []
    features = {}
    tiles = {}
    for q, box in zip(regions, boxes):
        wet = sh.clip_by_rect(water, *box.bounds)
        if not wet.is_valid:
            wet = sh.make_valid(wet)
        ponds = sh.union_all(still[lake_tree.query(box)]).intersection(box)
        # Cut with a three-centimetre margin so quantisation to centimetres
        # cannot push a line back into a polygon. Use one owner for any
        # segments lying exactly along the east/south edge.
        wet, ponds = sh.set_precision(wet,.01), sh.set_precision(ponds,.01)
        mask = wet.union(ponds).buffer(.03, quad_segs=2)
        left, top, right, bottom = box.bounds
        border = sh.LineString([(left,bottom),(right,bottom),(right,top)])
        ii = network.query(box)
        all_lines = sh.intersection(lines[ii], box)
        main = np.array([rows[i]['TYPE']=='RCT001' for i in ii], dtype=bool)

        def cut(group):
            geometry = sh.union_all(group, grid_size=.01)
            clipped = sh.difference(geometry, mask, grid_size=.01)
            unique = sh.difference(clipped, border, grid_size=.01)
            return sh.union_all(sh.get_parts(unique), grid_size=.01)

        a = cut(all_lines[main])
        b = sh.difference(cut(all_lines[~main]), a, grid_size=.01)
        uncovered = [list(parts(sh.line_merge(g),'LineString')) for g in (a,b)]
        segments.extend(uncovered[0]+uncovered[1])
        features[q['id']] = [rings(wet), rings(ponds), *[[path(g) for g in group] for group in uncovered]]
        tiles[q['id']] = dict(areaM2=round(wet.area,2), extraM=round(a.length+b.length,2),
                              seoulM2=round(box.intersection(city).area),
                              inSeoul=not wet.intersection(city).is_empty or
                              any(not line.intersection(city).is_empty for line in (a,b)))
    report['tiles'] = tiles
    report['geometry'] = validate(features)

    for name, outline in [('grid',grid),('seoul',city)]:
        inside = sh.intersection(lines, outline)
        raw = sh.length(inside).sum()
        merged = sh.union_all(inside).length
        extra = sh.union_all(sh.intersection(segments,outline)).length
        report[name] = dict(areaKm2=round(water.intersection(outline).area/1e6,4),
                            rawKm=round(raw/1000,3),sameLineM=round(max(0.,raw-merged),3),
                            supplementalKm=round(extra/1000,3))
        print(name, report[name], flush=True)
    out.mkdir(parents=True, exist_ok=True)
    payload = dict(source='VWorld · 국토지리정보원 연속수치지형도 · CC BY', version=1, tiles=features)
    (out/'vectors.bin').write_bytes(gzip.compress(json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
    (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--folder',type=Path,default=Path.home()/'Downloads')
    parser.add_argument('--out',type=Path,default=ROOT/'dist/hydro')
    args = parser.parse_args()
    build(args.folder,args.out)
