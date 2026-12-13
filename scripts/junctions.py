"""Rebuild the Mangwon surface markings from the original OSM map.json extract."""
from collections import defaultdict
import json
from math import dist
from pathlib import Path
import sys

from shapely.geometry import LineString, Point, box
from shapely.ops import substring, unary_union

roads = json.loads(Path('public/map.json').read_bytes())['roads']
lines = [LineString(r[0]) for r in roads]
bounds = box(-1000, -1000, 1000, 1000)


def key(points):
    return tuple((round(x, 1), round(z, 1)) for x, z in points)


def topology(source):
    elements = json.loads(Path(source).read_bytes())['elements']
    nodes = {e['id']: (round((e['lon'] - 126.9035) * 88360, 2),
                       round((37.5552 - e['lat']) * 111000, 2))
             for e in elements if e['type'] == 'node'}
    ways = {}
    for way in elements:
        if way['type'] != 'way' or not way.get('tags', {}).get('highway'):
            continue
        points = [nodes[n] for n in way['nodes'] if n in nodes]
        if len(points) < 2:
            continue
        clipped = LineString(points).intersection(bounds)
        for line in getattr(clipped, 'geoms', [clipped]):
            if line.length >= .5:
                ways[key(line.simplify(.35).coords)] = way
    links = defaultdict(list)
    for i, (path, width, _, _, kind) in enumerate(roads):
        way = ways[key(path)]
        tags = way['tags']
        if (width < 3.5 or kind == 'pedestrian' or tags.get('layer', '0') != '0'
                or tags.get('bridge', 'no') != 'no' or tags.get('tunnel', 'no') != 'no'):
            continue
        for n in set(way['nodes']):
            if n in nodes and lines[i].distance(Point(nodes[n])) < .5:
                links[n].append(i)
    # A shared node with only two incident arms is a continuation, not a junction.
    masks = defaultdict(list)
    junctions = []
    for n, ids in links.items():
        if len(ids) < 2 or max(roads[i][1] for i in ids) < 6:
            continue
        center = Point(nodes[n])
        arms = sum(1 if min(dist(nodes[n], lines[i].coords[t]) for t in (0, -1)) < .5
                   else 2 for i in ids)
        if arms < 3:
            continue
        junctions.append([*nodes[n], sorted(ids)])
        for i in ids:
            if roads[i][1] < 6:
                continue
            for j in ids:
                if i == j:
                    continue
                # Clip only the part beside the common node, even on looping roads.
                radius = roads[j][1] / 2 + .42
                masks[i].append(lines[j].buffer(radius).intersection(
                    center.buffer(radius + roads[i][1] / 2 + 1)))
    return {i: unary_union(v) for i, v in masks.items()}, junctions


def markings(masks):
    paths = []
    for i, (_, width, _, one_way, road_type) in enumerate(roads):
        if width < 6:
            continue
        line = lines[i]

        def stroke(kind, offset, dashed=False):
            curve = line.offset_curve(offset, join_style='mitre', mitre_limit=2) if offset else line
            for path in getattr(curve, 'geoms', [curve]):
                pieces = (substring(path, d, min(d + 3.6, path.length))
                          for d in range(0, int(path.length + 1), 8)) if dashed else [path]
                for piece in pieces:
                    mask = masks.get(i)
                    if mask is not None and kind in ('curb', 'paving'):
                        mask = mask.buffer(-.42)
                    clipped = piece.difference(mask) if mask is not None else piece
                    for part in getattr(clipped, 'geoms', [clipped]):
                        if part.length >= .15:
                            paths.append([i, kind, [[round(x, 2), round(z, 2)] for x, z in part.coords]])

        if not one_way:
            stroke('center', 0)
        for side in (-1, 1):
            if road_type != 'trunk':
                stroke('paving', (width / 2 + 1) * side)
            stroke('curb', (width / 2 + .14) * side)
            stroke('edge', (width / 2 - .18) * side)
            if width > 10:
                stroke('dash', width / 4 * side, True)
    return paths


if __name__ == '__main__':
    masks, junctions = topology(sys.argv[1])
    data = dict(junctions=junctions, paths=markings(masks))
    Path('public/markings.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    print(len(junctions), 'junctions,', len(data['paths']), 'paint and curb segments')
