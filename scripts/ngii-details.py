"""Attach local public road inventories to NGII UFIDs. Never import legacy road rows."""
import argparse
import gzip
import json
import subprocess
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import pyproj
import shapefile
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]


def project(crs):
    transform = pyproj.Transformer.from_crs(crs, 4326, always_xy=True)

    def world(x, y):
        lon, lat = transform.transform(x, y)
        return (lon - 126.9035) * 88360, (37.5552 - lat) * 111000

    return world


def shape(z, name):
    return shapefile.Reader(**{k: BytesIO(z.read(name+'.'+k)) for k in ('shp', 'shx', 'dbf')},
                            encoding='cp949', encodingErrors='replace')


def city(folder, name):
    with ZipFile(folder/'cross.zip') as f:
        with ZipFile(BytesIO(f.read(next(n for n in f.namelist() if n.startswith(name))))) as z:
            if pyproj.CRS.from_wkt(z.read(name+'.prj').decode()).to_epsg() != 5186:
                raise ValueError('Unexpected Seoul CRS')
            return shape(z, name)


def topis(folder):
    # Read only the four columns of the archived service link workbook.
    with ZipFile(folder/'vertex.xlsx') as z:
        strings = [''.join(s.itertext()) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        sheet = ET.fromstring(z.read('xl/worksheets/sheet1.xml')).find('{*}sheetData')
    groups = defaultdict(list)
    for i, row in enumerate(sheet):
        fields = [strings[int(c[0].text)] if c.get('t') == 's' else c[0].text for c in row if len(c)]
        if not i:
            if fields != ['LINK_ID', 'VER_SEQ', 'GRS80TM_X', 'GRS80TM_Y']:
                raise ValueError(fields)
        elif fields and fields[0]:
            uid, seq, x, y = fields
            groups[uid].append((int(seq), float(x), float(y)))
    xy = project(5181)
    for uid, points in groups.items():
        if len(points) >= 2:
            yield uid, 0, '', sh.LineString([xy(x, y) for _, x, y in sorted(points)])


def its(folder):
    # Seoul and surrounding grid. Validate the link orientation against both nodes.
    with ZipFile(folder/'its.zip') as z:
        wkt = z.read('MOCT_LINK.prj')
        if z.read('MOCT_NODE.prj') != wkt:
            raise ValueError('ITS node and link CRS differ')
        xy = project(pyproj.CRS.from_wkt(wkt.decode()))
        bounds = (170000, 530000, 225000, 575000)
        nodes = {s.record.NODE_ID: s.shape.points[0] for s in
                 shape(z, 'MOCT_NODE').iterShapeRecords(bbox=bounds, fields=['NODE_ID'])}
        cols = ['F_NODE', 'T_NODE', 'LINK_ID', 'ROAD_USE', 'ROAD_NAME', 'LANES']
        for s in shape(z, 'MOCT_LINK').iterShapeRecords(bbox=bounds, fields=cols):
            r, line = s.record, s.shape
            if r.ROAD_USE != '0' or not r.LANES or len(line.parts) != 1:
                continue
            a, b = nodes.get(r.F_NODE), nodes.get(r.T_NODE)
            if not a or not b or a == b:
                continue
            u, v = line.points[0], line.points[-1]
            if (v[0]-u[0])*(b[0]-a[0])+(v[1]-u[1])*(b[1]-a[1]) <= 0:
                continue
            yield r.LINK_ID, int(r.LANES), r.ROAD_NAME, sh.LineString([xy(x, y) for x, y in line.points])


def tangent(lines, dist):
    a = sh.line_interpolate_point(lines, np.maximum(0, dist-2))
    b = sh.line_interpolate_point(lines, dist+2)
    dx, dz = sh.get_x(b)-sh.get_x(a), sh.get_y(b)-sh.get_y(a)
    length = np.maximum(1e-8, np.hypot(dx, dz))
    return dx/length, dz/length


def match_links(lines, widths, links):
    # Direction is relative to vertex order, not a claim about legal driving direction.
    ids, lanes, names, paths = zip(*links)
    paths = np.array(paths)
    tree = sh.STRtree(paths)
    length = sh.length(lines)
    valid = np.flatnonzero((length >= 12) & (widths >= 4))
    for start in range(0, len(valid), 12000):
        ix = valid[start:start+12000]
        mid = sh.line_interpolate_point(lines[ix], length[ix]/2)
        i, j = tree.query(mid, predicate='dwithin', distance=10)
        a, b = lines[ix[i]], paths[j]
        size = length[ix[i]]
        pts = sh.line_interpolate_point(a[:, None], size[:, None]*[.15, .5, .85])
        distances = sh.distance(b[:, None], pts)
        pos = sh.line_locate_point(b[:, None], pts)
        delta = pos[:, 2]-pos[:, 0]
        u, v = tangent(a, size/2)
        c, s = tangent(b, pos[:, 1])
        limit = np.minimum(10, widths[ix[i]]*.5+1)
        ok = ((distances.max(axis=1) <= limit) & (np.abs(delta) >= .56*size)
              & (np.abs(delta) <= 1.15*size) & ((c*u+s*v)*np.sign(delta) >= .94))
        scores = distances.mean(axis=1)
        choices = defaultdict(list)
        for k in np.flatnonzero(ok):
            choices[ix[i[k]], int(delta[k] < 0)].append((scores[k], j[k]))
        for (index, reverse), candidates in choices.items():
            candidates.sort()
            if len(candidates) > 1 and candidates[1][0]-candidates[0][0] < 2:
                continue
            k = candidates[0][1]
            yield index, reverse, ids[k], lanes[k], names[k]


def load_roads(folder, regions):
    seen, paths, widths, lanes, one, tiles = {}, [], [], [], [], {}
    for q in regions:
        name = q['id']
        rows = json.loads(gzip.decompress((folder/(name+'.bin')).read_bytes()))
        tiles[name] = [r[8] for r in rows]
        for p, w, _, direction, _, n, _, _, uid in rows:
            if uid in seen:
                continue
            seen[uid] = len(paths)
            paths.append(sh.LineString([(x+q['x'], z+q['z']) for x, z in p]))
            widths.append(w)
            lanes.append(n)
            one.append(direction)
    return np.array(paths), np.array(widths), lanes, one, list(seen), tiles


def links_for(folder, lines, widths, lanes, one, ids, stats):
    # [TOPIS along, against, ITS along, against]. Never replace RVWD or RDLN.
    result = defaultdict(lambda: [None]*4)
    for name, source in [('topis', topis), ('its', its)]:
        unique = set()
        for i, rev, link, n, road in match_links(lines, widths, source(folder)):
            result[ids[i]][rev+(2 if n else 0)] = [link, n, road] if n else link
            unique.add(link)
        stats[name] = dict(links=len(unique), roads=sum(bool(a or b) for a, b in
                            (r[:2] if name == 'topis' else r[2:] for r in result.values())))
        print(name, stats[name], flush=True)
    counts = Counter()
    for uid, n, single in zip(ids, lanes, one):
        if uid not in result:
            continue
        a, b = result[uid][2:]
        if not a and not b:
            continue
        if bool(a and b) == single:
            counts['incompleteOrDirectionConflict'] += 1
        elif sum(r[1] for r in (a, b) if r) == n:
            counts['agreed'] += 1
        else:
            counts['disagreed'] += 1
    stats['its'].update(counts)
    return result


def candidates(points, tree, lines, radius):
    i, j = tree.query(points, predicate='dwithin', distance=radius)
    dist = sh.line_locate_point(lines[j], points[i])
    nearest = sh.line_interpolate_point(lines[j], dist)
    x, z = sh.get_x(nearest), sh.get_y(nearest)
    u, v = tangent(lines[j], dist)
    dx, dz = sh.get_x(points[i])-x, sh.get_y(points[i])-z
    return i, j, x, z, u, v, dx*u+dz*v, dz*u-dx*v


def ordered(j, score, valid):
    eligible = np.flatnonzero(valid & np.isfinite(score))
    return eligible[np.lexsort((j[eligible], score[eligible]))]


def crossings(folder, tree, lines, widths, ids, stats):
    rd = city(folder, 'A004_A')
    keys, polys = [], []
    for s in rd.iterShapeRecords(fields=['MGRNU', 'STAT_CDE', 'EVE_CDE']):
        r = s.record
        if r.STAT_CDE != '001' or r.EVE_CDE != '001' or len(s.shape.parts) != 1:
            continue
        poly = sh.Polygon(s.shape.points)
        if poly.is_valid and poly.area > 3:
            polys.append(poly)
            keys.append(r.MGRNU)
    polys = sh.transform(polys, project(5186), interleaved=False)
    centers = sh.centroid(polys)
    i, j, x, z, u, v, along, across = candidates(centers, tree, lines, 6)
    # Project the polygon onto the road tangent and its normal. Reject a parallel
    # footpath, an intersection corner, or a mismatched road across a median.
    coords, owners = sh.get_coordinates(polys, return_index=True)
    starts = np.flatnonzero(np.diff(owners, prepend=-1))[i]
    lengths = np.bincount(owners)[i]
    begin = np.cumsum(lengths)-lengths
    group = np.repeat(np.arange(len(i)), lengths)
    dx, dz = coords[starts[group]+np.arange(len(group))-begin[group]].T
    dx -= x[group]
    dz -= z[group]

    def span(t):
        return np.maximum.reduceat(t, begin)-np.minimum.reduceat(t, begin)

    a = span(dx*u[group]+dz*v[group])
    b = span(dz*u[group]-dx*v[group])
    w = widths[j]
    valid = ((a >= 1.6) & (a <= 10) & (b >= 2.5) & (b >= .46*w) & (b <= 1.65*w)
             & (sh.area(polys)[i] >= .58*a*b) & (np.abs(along) <= .6)
             & (np.abs(across) <= np.minimum(4, .27*w)) & (np.hypot(u, v) > .99))
    score = np.abs(across)+np.abs(along)+.21*np.abs(w-b)+.12*np.abs(a-4)
    matched, rows = set(), []
    # Deduplicate after snapping, including source records in neighbouring tiles.
    near = defaultdict(list)
    for k in ordered(j, score, valid):
        key = keys[i[k]]
        if not key or key in matched:
            continue
        matched.add(key)
        point = complex(x[k], z[k])
        bin_x, bin_z = int(x[k]//3), int(z[k]//3)
        if any(abs(p-point) < 2.5 for m in range(bin_x-1, bin_x+2)
               for n in range(bin_z-1, bin_z+2) for p in near.get((m, n), ())):
            continue
        near[bin_x, bin_z].append(point)
        rows.append([round(x[k], 2), round(z[k], 2), round(u[k], 6), round(v[k], 6),
                     round(min(w[k], b[k]+.6), 2), key, round(a[k], 2), ids[j[k]]])
    stats['crossings'] = dict(raw=len(rd), usable=len(keys), matched=len(matched), placed=len(rows))
    return rows


def signals(folder, tree, lines, widths, ids, stats):
    rd = city(folder, 'A057_L')
    # The CSV contains unquoted SDO_GEOMETRY commas. Only use the validated
    # fields preceding XGEO in the SHP/DBF, with A062 as the shared pole key.
    inventory = defaultdict(list)
    for s in rd.iterShapeRecords(fields=['STAT_CDE', 'EVE_CDE', 'A062_MGRNU', 'SNLP_KND_C', 'XCE', 'YCE']):
        r = s.record
        if (r.STAT_CDE != 1 or r.EVE_CDE != 1 or not r.A062_MGRNU or not r.SNLP_KND_C
                or r.XCE is None or r.YCE is None):
            continue
        a, b = s.shape.points[0]
        if abs(a-r.XCE)+abs(b-r.YCE) < .1:
            inventory[r.A062_MGRNU].append((a, b, r.SNLP_KND_C))
    keys = [key for key, rows in inventory.items()
            if all(abs(a-rows[0][0])+abs(b-rows[0][1]) < 1 for a, b, _ in rows)]
    points = sh.transform(sh.points([inventory[k][0][:2] for k in keys]), project(5186), interleaved=False)
    i, j, x, z, u, v, along, across = candidates(points, tree, lines, 40)
    r = widths[j]/2+.62
    err = np.abs(np.abs(across)-r)
    score = err+np.abs(along)
    valid = (err < 3) & (np.abs(along) < 1.2) & (r >= 2.5) & (np.hypot(u, v) > .99)
    # Exclude points embedded in an intersecting carriageway after the move.
    choices = ordered(j, score, valid)
    direction = np.sign(across[choices])
    u, v = u[choices]*direction, v[choices]*direction
    x, z = x[choices]-r[choices]*v, z[choices]+r[choices]*u
    pts = sh.points(x, z)
    pi, ri = tree.query(pts, predicate='dwithin', distance=widths.max()/2)
    blocked = set(pi[sh.distance(pts[pi], lines[ri]) < widths[ri]/2])
    placed, rows, coordinates = set(), [], {}
    for t, k in enumerate(choices):
        key = keys[i[k]]
        if t in blocked or key in placed:
            continue
        placed.add(key)
        kinds = sorted(set(q[2] for q in inventory[key]))
        point = (round(x[t], 2), round(z[t], 2))
        if point in coordinates:
            prev = coordinates[point]
            prev[4] = sorted(set(prev[4]+kinds))
            continue
        rows.append([*point, round(u[t], 6), round(v[t], 6),
                     kinds, key, ids[j[k]]])
        coordinates[point] = rows[-1]
    stats['signals'] = dict(raw=len(rd), usablePoles=len(keys), matched=len(placed), placed=len(rows))
    return rows


def build(folder, root):
    regions = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e',
        "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"
    ], cwd=ROOT))
    lines, widths, lanes, one, ids, tiles = load_roads(root, regions)
    stats = dict(roads=len(ids))
    tree = sh.STRtree(lines)
    cross = crossings(folder, tree, lines, widths, ids, stats)
    poles = signals(folder, tree, lines, widths, ids, stats)
    print(stats, flush=True)
    links = links_for(folder, lines, widths, lanes, one, ids, stats)
    out = root/'details'
    out.mkdir(exist_ok=True)
    cross_tree = sh.STRtree([sh.box(x-(w+a)/2, z-(w+a)/2, x+(w+a)/2, z+(w+a)/2)
                             for x, z, _, _, w, _, a, _ in cross])
    pole_tree = sh.STRtree([sh.Point(x, z) for x, z, *_ in poles])
    for q in regions:
        square = sh.box(q['x']-1000, q['z']-1000, q['x']+1000, q['z']+1000)
        tile = q['id']

        def local(rows, index):
            for i in sorted(index.query(square)):
                x, z, *rest = rows[i]
                a, b = round(x-q['x'], 2), round(z-q['z'], 2)
                if index is pole_tree and not (-1000 <= a < 1000 and -1000 <= b < 1000):
                    continue
                yield [a, b, *rest]

        data = dict(crossings=list(local(cross, cross_tree)), poles=list(local(poles, pole_tree)),
                    links={uid: links[uid] for uid in tiles[tile] if uid in links})
        packed = json.dumps(data, separators=(',', ':'), ensure_ascii=False, allow_nan=False)
        (out/(tile+'.bin')).write_bytes(gzip.compress(packed.encode(), mtime=0))
    (out/'report.json').write_text(json.dumps(stats, indent=2)+'\n')
    print(stats)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--folder', type=Path, default=ROOT/'.openai/roads')
    parser.add_argument('--root', type=Path, default=ROOT/'dist/ngii-roads')
    args = parser.parse_args()
    build(args.folder, args.root)
