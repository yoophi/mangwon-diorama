"""Generate metro route alignments from an OSM extract. See docs/SUBWAY.md."""
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path
import subprocess
import sys

import osmium
from shapely import LineString, Point, STRtree

# Service names differ from the underlying infrastructure names.
LINES = {
    '1': '1호선 경원선 경부선 경인선 경부본선',
    '2': '2호선 성수지선 신정지선',
    '3': '3호선 일산선',
    '4': '4호선 과천선 진접선',
    '5': '5호선 하남선 마천지선',
    '8': '8호선 별내선',
    '경의': '경의선 용산선 경원선 중앙선 경의본선',
    '경춘': '경춘선 중앙선 망우선',
    '수인': '분당선 경원선',
    '신분': '신분당선', '공항': '인천국제공항선', '우이': '우이신설선',
    '신림': '신림선', '서해': '서해선 경의선', '김포': '김포골드라인',
    'GTX': '수도권광역급행철도에이선',
}


def read_tracks(filename):
    ways = defaultdict(list)
    source = (osmium.FileProcessor(filename).with_locations()
              .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
              .with_filter(osmium.filter.TagFilter(('railway', 'rail'), ('railway', 'subway'),
                                                    ('railway', 'light_rail'))))
    for way in source:
        if way.tags.get('service'):
            continue
        name = way.tags.get('name', '').removeprefix('서울 지하철 ').replace(' ', '')
        # Same east/south local metres as geography.js, including a map margin.
        pts = [(round((n.lon-126.9035)*88360, 2), round((37.5552-n.lat)*111000, 2))
               for n in way.nodes if n.location.valid()]
        if any(-18000 < x < 29500 and -21500 < z < 20500 for x, z in pts):
            ways[name].append(pts)
    return ways


class Tracks:
    def __init__(self, badge, ways):
        self.graph = defaultdict(list)
        self.edges = []
        for name in LINES.get(badge, badge+'호선').split():
            for pts in ways[name]:
                for a, b in zip(pts, pts[1:]):
                    if a == b:
                        continue
                    length = math.dist(a, b)
                    self.graph[a].append((b, length))
                    self.graph[b].append((a, length))
                    self.edges.append(LineString([a, b]))
        self.index = STRtree(self.edges)

    def candidates(self, stop):
        # Include both directions of double track. Penalise lateral jumps.
        point = Point(stop)
        best = self.edges[self.index.nearest(point)].distance(point)
        if best > 250:
            return {}, {}
        options, projections = {}, {}
        for i in self.index.query(point, predicate='dwithin', distance=best+45):
            edge = self.edges[i]
            foot = edge.interpolate(edge.project(point))
            projections[i] = (point.distance(foot)*4, foot.coords[0])
            for node in edge.coords:
                cost = point.distance(foot)*4 + math.dist(node, foot.coords[0])
                if node not in options or cost < options[node][0]:
                    options[node] = (cost, foot.coords[0])
        return options, projections

    def connect(self, a, b):
        start, first = self.candidates(a)
        end, last = self.candidates(b)
        # Two stops can project onto the same long straight edge. Walking
        # to either endpoint first would double back just outside the stop.
        direct = []
        for i in first.keys() & last.keys():
            left, u = first[i]
            right, v = last[i]
            direct.append((left+math.dist(u, v)+right, (u, v)))
        queue = [(cost, k, (foot,)) for k, (cost, foot) in start.items()]
        heapq.heapify(queue)
        seen = set()
        result = min(direct, default=None)
        while queue:
            cost, k, path = heapq.heappop(queue)
            if k in seen:
                continue
            seen.add(k)
            if result and cost > result[0]:
                break
            path += (k,)
            if k in end:
                extra, foot = end[k]
                if not result or cost+extra < result[0]:
                    result = cost+extra, path+(foot,)
            for node, length in self.graph[k]:
                if node not in seen:
                    heapq.heappush(queue, (cost+length, node, path))
        if result:
            return LineString(result[1])


def align(line, a, b):
    # Converge to a single TAIMS marker at interchanges, leaving the middle
    # of long spans on the mapped route. Avoid a sharp lateral connector.
    width = min(450, line.length/2)
    vertices = list(line.segmentize(60).coords)
    previous = vertices[0]
    distance = 0
    points = [a]
    for p in vertices[1:-1]:
        distance += math.dist(p, previous)
        previous = p
        s = max(0, 1-distance/width)
        t = max(0, 1-(line.length-distance)/width)
        points.append(tuple(round(p[i]+s*(a[i]-vertices[0][i])+t*(b[i]-vertices[-1][i])) for i in (0, 1)))
    points.append(b)
    return list(LineString(points).simplify(2, preserve_topology=False).coords)[1:-1]


def generate(ways):
    paths = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {routes} from './src/subway.js'
        console.log(JSON.stringify(routes.map(r=>[r.badge,r.paths.map(p=>
            p.map(s=>[s.railId,s.name,s.x,s.z]))])))
    """]))
    rows = []
    for badge, sections in paths:
        tracks = Tracks(badge, ways)
        for section in sections:
            for start, end in zip(section, section[1:]):
                i, name, *a = start
                j, dest, *b = end
                line = tracks.connect(a, b)
                if not line or not .65 < line.length/math.dist(a, b) < 2.1:
                    raise ValueError(f'Check alignment for {badge} {name} – {dest}')
                coords = align(line, a, b)
                if i > j:
                    coords.reverse()
                key = f'{badge}:{min(i,j)}:{max(i,j)}'
                flat = ','.join(str(int(v)) for p in coords for v in p)
                rows.append(f' "{key}":[{flat}]')
    return '// © OpenStreetMap contributors (ODbL) · scripts/rail.py · docs/SUBWAY.md\nexport const railPoints={\n'+',\n'.join(rows)+'\n}\n'


if __name__ == '__main__':
    output = generate(read_tracks(sys.argv[1]))
    Path('src/rail-points.js').write_text(output, encoding='utf-8')
