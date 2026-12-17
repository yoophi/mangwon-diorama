"""Build a local, independent NGII road layer. Requires numpy, pyproj and Shapely 2.1+."""
import argparse
import collections
import gzip
import json
import struct
import subprocess
import zipfile
from pathlib import Path

import numpy as np
import pyproj
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = 'UFID RDNU NAME RDDV STPT EDPT PVQT DVYN RDLN RVWD ONSD REST RDNM SCLS FMTA'.split()
CRS = pyproj.Transformer.from_crs(5179, 4326, always_xy=True)


def project(x, y):
    lon, lat = CRS.transform(x, y)
    return (lon - 126.9035) * 88360, (37.5552 - lat) * 111000


def read_part(folder, part, bounds, extent):
    path = folder / f'(연속수치지형도)도로중심선_{part:03}.zip'
    key = f'N3L_A0020000_{part:03}'
    with zipfile.ZipFile(path) as z, z.open(key + '.dbf') as db:
        epsg = pyproj.CRS.from_wkt(z.read(key + '.prj').decode()).to_epsg()
        header = db.read(32)
        n, offset, size = struct.unpack_from('<IHH', header, 4)
        fields = db.read(offset - 32)
        columns = [(fields[p:p+11].rstrip(b'\0').decode(), fields[p+16])
                   for p in range(0, len(fields)-1, 32)]
        if epsg != 5179 or [k for k, _ in columns] != REQUIRED or size != 1 + sum(w for _, w in columns):
            raise ValueError(f'{key}: unexpected CRS or DBF schema')
        with z.open(key + '.shp') as f:
            hdr = f.read(100)
        kind, west, south, east, north = struct.unpack_from('<i4d', hdr, 32)
        if kind != 3 or z.getinfo(key + '.shx').file_size != 100 + 8*n:
            raise ValueError(f'{key}: expected PolyLine and matching SHX/DBF counts')
        meta = dict(part=part, records=n, epsg=epsg, bbox=[west, south, east, north])
        xmin, ymin, xmax, ymax = bounds
        if xmax < west or xmin > east or ymax < south or ymin > north:
            return meta, [], []
        raw = z.read(key + '.shp')
        idx = np.frombuffer(z.read(key + '.shx'), dtype='>i4', offset=100).reshape(-1, 2)
        # PolyLine records have even 16-bit word offsets. Read unaligned
        # little-endian bounding boxes first, without unpacking the entire DBF.
        if np.any(idx[:, 0] % 2):
            raise ValueError(f'{key}: unexpected record alignment')
        base = idx[:, 0].astype(np.int64) // 2
        words = np.frombuffer(raw, dtype='<u4')

        def doubles(delta):
            return (words[base+delta].astype('<u8') + (words[base+delta+1].astype('<u8') << 32)).view('<f8')

        keep = ((words[base+2] == 3) & (doubles(3) <= xmax) & (doubles(5) <= ymax)
                & (doubles(7) >= xmin) & (doubles(9) >= ymin))
        lines, attributes = [], []
        for first in range(0, n, 20000):
            buf = db.read(size * min(20000, n-first))
            for i in np.flatnonzero(keep[first:first+20000]):
                row = buf[i*size:(i+1)*size]
                if row[0] == 42:
                    continue
                pos = int(base[first+i]) * 4
                parts, count = struct.unpack_from('<ii', raw, pos+44)
                starts = struct.unpack_from(f'<{parts}i', raw, pos+52) + (count,)
                coords = np.frombuffer(raw, '<f8', count*2, pos+52+4*parts).reshape(-1, 2)
                data = {}
                start = 1
                for name, width in columns:
                    # Some STPT fields outside Seoul end with a truncated byte.
                    data[name] = row[start:start+width].strip().decode('cp949', 'replace')
                    start += width
                for a, b in zip(starts, starts[1:]):
                    if b-a >= 2:
                        lines.append(sh.LineString(coords[a:b]))
                        attributes.append(data)
        db.read()  # finish the zip CRC check
        lines = sh.transform(lines, project, interleaved=False)
        selected = np.flatnonzero(sh.intersects(lines, extent))
        return meta, lines[selected], [attributes[i] for i in selected]


def dump(path, value):
    data = json.dumps(value, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode()
    path.write_bytes(gzip.compress(data, compresslevel=5, mtime=0))


def build(folder, out):
    regions = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e',
        "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"
    ], cwd=ROOT))
    cells = np.array([sh.box(q['x']-1000, q['z']-1000, q['x']+1000, q['z']+1000) for q in regions])
    extent = sh.union_all(cells)
    seoul = sh.Polygon(json.loads((ROOT/'scripts/seoul-ring.json').read_bytes()))
    x0, z0, x1, z1 = extent.bounds
    bounds = pyproj.Transformer.from_crs(4326, 5179, always_xy=True).transform_bounds(
        126.9035+x0/88360, 37.5552-z1/111000, 126.9035+x1/88360, 37.5552-z0/111000)
    out.mkdir(exist_ok=True, parents=True)
    report = {'parts': [], 'tiles': {}, 'fields': REQUIRED}
    roads, data = [], []
    for part in range(1, 9):
        meta, paths, rows = read_part(folder, part, bounds, extent)
        meta.update(grid=len(paths), seoul=int(sh.intersects(paths, seoul).sum()) if len(paths) else 0)
        report['parts'].append(meta)
        print(meta, flush=True)
        roads.extend(paths)
        data.extend(rows)
    roads = np.array(roads)
    if len({r['UFID'] for r in data}) != len(data):
        raise ValueError('Check repeated identifiers or multipart data before publishing')
    if len(set(sh.to_wkb(sh.normalize(roads)))) != len(data):
        raise ValueError('Duplicate geometry')
    widths = np.array([float(r['RVWD']) for r in data])
    if not np.all(np.isfinite(widths) & (widths > 0)):
        raise ValueError('Missing width')
    city = sh.intersection(roads, seoul)
    mask = ~sh.is_empty(city)
    selected = [data[i] for i in np.flatnonzero(mask)]
    report.update(grid=len(data), seoul=len(selected), km=round(sh.length(city).sum()/1000, 3),
                  minWidth=float(widths[mask].min()), maxWidth=float(widths[mask].max()),
                  attributes={k: collections.Counter(r[k] for r in selected)
                              for k in ['RDDV', 'ONSD', 'PVQT', 'DVYN', 'RDLN']},
                  blanks={k: sum(not r[k] for r in selected) for k in REQUIRED},
                  decodeErrors={k: sum('�' in r[k] for r in data) for k in REQUIRED})
    tree = sh.STRtree(roads)
    # Render an overview only from NGII. Thin out minor streets at city scale.
    groups = []
    for low, high, stroke in [(6, 12, 7), (12, 22, 15), (22, 35, 27), (35, 200, 42)]:
        merged = sh.line_merge(sh.multilinestrings(roads[(widths >= low) & (widths < high)]))
        groups.append([stroke, [np.rint(np.asarray(g.coords)).astype(int).tolist()
                                for g in sh.get_parts(sh.simplify(merged, 2, preserve_topology=False))]])
    dump(out/'overview.bin', groups)
    # Select by stroke footprint. Leave endpoints intact to avoid caps at seams.
    pad = widths.max()/2 + 2
    for q, cell in zip(regions, cells):
        land = cell.intersection(seoul)
        hits = tree.query(cell, predicate='intersects')
        city_hits = tree.query(land, predicate='intersects')
        tile = []
        for i in sorted(tree.query(cell, predicate='dwithin', distance=pad)):
            if roads[i].distance(cell) > widths[i]/2 + 2:
                continue
            p = [[round(x-q['x'], 2), round(z-q['z'], 2)] for x, z in roads[i].coords]
            r = data[i]
            tile.append([p, widths[i], r['RDNM'] or r['NAME'], r['ONSD']=='ITH001',
                         r['RDDV'], int(r['RDLN']), r['PVQT'], r['DVYN'], r['UFID']])
        dump(out/(q['id']+'.bin'), tile)
        report['tiles'][q['id']] = dict(count=len(hits), packed=len(tile),
                                         seoul=len(city_hits), area=round(land.area))
    (out/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print('grid', report['grid'], 'seoul', report['seoul'], 'km', report['km'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--folder', type=Path, default=Path.home()/'Downloads')
    parser.add_argument('--out', type=Path, default=ROOT/'dist/ngii-roads')
    args = parser.parse_args()
    build(args.folder, args.out)
