"""Build the optional Seoul cycling overlay from a Korea OSM extract and city bounds."""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import osmium as osm
from shapely import LineString, box, get_parts
from shapely.geometry import shape
from shapely.affinity import translate, scale

# Preserve relation membership even when a signed route shares an ordinary
# street. Extracting ways by highway=cycleway alone loses many connecting links.
def extract(pbf):
    routes = []
    for rel in osm.FileProcessor(pbf, osm.osm.RELATION).with_filter(osm.filter.TagFilter(('route', 'bicycle'))):
        routes.append((rel.id, dict(rel.tags), [m.ref for m in rel.members if m.type == 'w']))
    members = {w for _, _, group in routes for w in group}
    ways = []
    reader = osm.FileProcessor(pbf).with_locations().with_filter(osm.filter.EntityFilter(osm.osm.WAY))
    for w in reader.with_filter(osm.filter.KeyFilter('highway')):
        t = w.tags
        if w.id not in members and t['highway'] != 'cycleway' and 'bicycle' not in t and not any(a.k.startswith('cycleway') for a in t):
            continue
        pts = [[round((n.lon-126.9035)*88360, 2), round((37.5552-n.lat)*111000, 2)]
               for n in w.nodes if n.location.valid()]
        if len(pts) > 1 and any(-13000 <= x <= 25000 and -17000 <= z <= 15000 for x,z in pts):
            ways.append((w.id, dict(t), pts))
    return ways, routes


# Only show a corridor at city scale if its route or way explicitly identifies it.
river = re.compile(r'^한강(남|북)?자전거|^한강종주')
streams = re.compile(r'^(안양천|중랑천|탄천|양재천|홍제천|불광천|도림천|청계천|우이천|성내천|정릉천|샛강|고덕천|여의천|반포천|경춘선|방학천|당현천|목감천|아라)(?!로)')
urban = re.compile(r'^(종로(?![0-9])|세종대로|한강대로|송파대로(?![0-9])|올림픽로(?![0-9])|테헤란로|천호대로|여의동로|여의서로|한강대교|광진교|잠수교)')
lane = {'track','opposite_track','lane','opposite_lane','shared_lane','share_busway'}


def category(tags, names):
    highway = tags['highway']
    if highway in {'proposed','construction','steps','motorway','motorway_link','trunk','trunk_link'}:
        return
    if tags.get('bicycle') in {'no','dismount','private','use_sidepath','destination','permit'}:
        return
    if tags.get('access') in {'no','private'} and tags.get('bicycle') not in {'designated','yes'}:
        return
    facility = highway == 'cycleway' or tags.get('bicycle') == 'designated' or any(
        tags.get(k) in lane for k in ['cycleway','cycleway:left','cycleway:right','cycleway:both'])
    if not names and not facility:
        return
    labels = [n.replace(' ','') for n in [*names,tags.get('name','')]]
    for rank,pattern in enumerate([river,streams,urban]):
        if any(pattern.match(n) and '출입로' not in n for n in labels):
            return rank
    return 3


def build(data, boundaries):
    city = next(shape(f['geometry']) for f in boundaries['features'] if f['properties']['CTPRVN_CD']=='11')
    city = scale(translate(city,-126.9035,-37.5552),88360,-111000,origin=(0,0))
    city = city.intersection(box(-13000,-17000,25000,15000))
    ways, routes = data
    member = defaultdict(list)
    for _, tags, ids in routes:
        for key in ids:
            member[key].append(tags.get('name',''))
    lines = []
    for key,tags,pts in ways:
        rank = category(tags,member[key])
        if rank is None:
            continue
        # Never draw a chord between disjoint pieces beyond the boundary.
        for part in get_parts(LineString(pts).intersection(city)):
            if part.geom_type != 'LineString' or part.length < .5:
                continue
            path = []
            for x,z in part.simplify(.18).coords:
                p = (round(x*10),round(z*10))
                if not path or p != path[-1]:
                    path.append(p)
            if len(path)>1:
                lines.append([rank,key,*[v for xy in path for v in xy]])
    return lines


if __name__ == '__main__':
    _, pbf, bounds = sys.argv
    rows = build(extract(pbf),json.loads(Path(bounds).read_text()))
    Path('src/bike-lines.json').write_text('[\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in rows)+'\n]\n')
