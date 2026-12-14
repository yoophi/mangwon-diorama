"""Rebuild reviewed churches from original rows, corrected terrain and local z17 imagery."""
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from shapely import Polygon, Point, box
from shapely.affinity import rotate, translate
from building_footprint import footprint, tiles
from commercial import read, surveys
from schools import sample, landscape, inventory, regions, parts


def layer(use):
    if use in ('공동주택','단독주택'):
        return 'homes'
    if '근린생활' in use or use in ('판매시설','업무시설','숙박시설'):
        return 'business'
    return 'other'


def color(rgb, base):
    median = np.median(rgb, axis=0)
    return '#%02x%02x%02x' % tuple(np.rint(np.array(base)*.72 + median*.28).astype(int))


def save(path, value):
    encode = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    if isinstance(value, list):
        lines = [encode(row) for row in value]
        text = '[\n'+',\n'.join(lines)+'\n]'
    else:
        text = '{\n'+',\n'.join(encode(k)+':'+encode(value[k]) for k in sorted(value))+'\n}'
    Path(path).write_text(text+'\n')


def buildings(records, views):
    source = surveys([dict(r, gangnam='') for r in records])
    for r in records:
        m = footprint(dict(r, key=r['rows']), source=source.__getitem__)
        layers, polygons = set(), []
        for tile, ids in m['rows'].items():
            for i in ids:
                row = source[tile]['buildings'][i]
                layers.add(layer(row[4]))
                polygons.append(translate(Polygon(row[0]).buffer(0), *tiles[tile]))
        shape = sh.union_all(polygons)
        outline = Polygon(m['outline'])
        restored = translate(rotate(outline, m['angle'], origin=(0,0)), m['x'], m['z'])
        assert len(layers)==1 and outline.is_valid and restored.symmetric_difference(shape).area < .025*shape.area, r
        m.update(id='parish-'+(r['object'] or r['osm']), name=r['name'], address=r['address'],
                 layer=layers.pop(), profile=r['profile'], source=r['source'])
        # Work inside the eaves. Colour and proportions are cues, not a measured roof section.
        x,z,rgb = sample(shape, views)
        if not (rgb.mean(2)>30).any():
            raise ValueError(f"Missing roof imagery for {m['id']}")
        roof = rgb[sh.contains_xy(shape.buffer(-1.4),x,z) & (rgb.mean(2)>40)]
        if len(roof)<10:
            roof = np.array([[155,149,140]])
        red,green,blue = np.median(roof,axis=0)
        pitched = red>green+13 and red>blue+17
        neutral = [155,92,70] if pitched else [104,145,133] if green>red+8 else [146,150,148]
        m.update(roofColor=color(roof,neutral), pitched=bool(pitched or m['profile'] in ('seongsan','mission')))
        yield m,shape


def grounds(shapes, models, views):
    from shapely import STRtree
    palette = dict(lawn=[148,171,102], wood=[107,145,86], court=[199,183,161],
                   path=[225,208,177], sand=[211,179,130])
    review = json.loads(Path('scripts/parish-grounds.json').read_text())
    # The parish boundary is not known at most sites. Limit the sample to
    # adjacent ground and subtract the facades, sidewalks and carriageways.
    sites = [(Polygon(ring), zones) for _,ring,zones in review]
    sites += [(p.buffer(9,join_style='bevel'),[]) for p,m in zip(shapes,models)
              if m['profile'] in ('church','hall') and not any(g.contains(p.centroid) for g,_ in sites)]
    points = [(None,[],g) for g,_ in sites]
    b,roads,street,blocked = inventory(regions(),points)
    barriers = STRtree([p for _,_,p,*_ in b]+roads)
    excluded = STRtree(blocked + [Point(t).buffer(6) for t in street])
    tileboxes = {k:box(x-1000,z-1000,x+1000,z+1000) for k,(x,z) in tiles.items()}
    data = defaultdict(lambda:dict(cover=[],trees=[],clear=[]))
    grove = []
    used = []
    painted = 0

    def split(g, key, tint=None):
        for k,clip in tileboxes.items():
            if not clip.intersects(g):
                continue
            for piece in parts(sh.set_precision(g.intersection(clip),.01), 3):
                def ring(r):
                    return np.round(np.array(r.coords[:-1])-tiles[k],2).tolist()
                rings = [ring(piece.exterior),*[ring(h) for h in piece.interiors]]
                assert Polygon(rings[0],rings[1:]).is_valid, k
                data[k][key].append([tint,*rings] if tint else rings)

    # Additional crowns traceable in the closer z19 views, including
    # the two beds below the Seongsan facade. Recheck after every rebake.
    traced = [
        [(611,941),(608,959),(621,1012),(679,1097),(721,1009),(726,988),(679,927),(676,939),(680,981),(707,921),
         (612,976),(616,963),(630,991),(641,1000),(656,998),(662,990),(651,1029),
         (690,1011),(704,1020),(714,1028),(690,1087),(685,1098),(674,1112),
         (643,1072),(636,1058),(639,1041),(627,1033),(642,935),(678,955)],
        [(683,1215),(699,1210),(701,1201),(733,1184),(732,1196),(774,1187),(823,1249),(777,1250),
         (703,1220),(699,1231),(722,1192),(717,1181),(794,1209),(787,1225),
         (708,1190),(716,1195),(729,1189),(706,1200),(693,1208),(700,1216),
         (754,1247),(805,1246),(767,1246),(736,1143),(694,1178)],
        [(526,-284),(531,-276),(536,-270),(545,-273)],
    ]
    for index,(terrain,zones) in enumerate(sites):
        # Reject missing and near-black pixels, particularly building shadows.
        x,z,rgb = sample(terrain,views)
        valid = rgb.mean(2)>30
        if not valid.any():
            raise ValueError(f"Missing ground imagery for {terrain.bounds}")
        close = terrain.buffer(8)
        avoid = sh.union_all(barriers.geometries.take(barriers.query(close))).buffer(.65)
        area = terrain.difference(avoid.simplify(.18))
        for other in used:
            if area.intersects(other):
                area = area.difference(other)
        used.append(terrain)
        if area.area<20:
            continue
        clear = []
        # Topmost material wins. Clip all lower rings, preserving holes.
        patches = []
        for kind,ring in reversed(zones):
            patch = Polygon(ring).intersection(area)
            if patch.area>1:
                patches.append((kind,patch))
                area = area.difference(patch)
                if kind!='lawn':
                    clear.append(patch)
        if zones:
            patches.append(('wood',area))
        else:
            mask = valid & sh.contains_xy(area,x,z)
            if mask.sum()<35:
                continue
            red,green,blue = np.median(rgb[mask],axis=0)
            patches.append(('lawn' if green>red+6 and green>blue+7 else 'court',area))
        painted += 1
        for kind,g in patches:
            sample_rgb = rgb[valid & sh.contains_xy(g,x,z)]
            if len(sample_rgb):
                split(g,'cover',color(sample_rgb,palette[kind]))
        # Only clear generic scatter on explicitly traced paved surfaces.
        empty = sh.union_all(clear)
        if clear:
            split(empty,'clear')
        forbidden = sh.union_all(excluded.geometries.take(excluded.query(close)))
        _,trees = landscape(terrain if zones else terrain.buffer(3.5),views,[],avoid.union(empty),forbidden,True)
        if zones:
            for u,v in traced[index]:
                point = Point(u,v)
                if (terrain.contains(point) and avoid.distance(point)>=2.75
                        and not forbidden.contains(point) and empty.distance(point)>1.8):
                    trees.append((u,v,2.7))
        for x0,z0,r in trees:
            if any(math.hypot(x0-u,z0-v)<7 for u,v in grove):
                continue
            for k,(tx,tz) in tiles.items():
                if -1000<=x0-tx<1000 and -1000<=z0-tz<1000:
                    data[k]['trees'].append([x0-tx,z0-tz,r])
                    grove.append((x0,z0))
                    break
    print(len(sites),painted,len(grove),sum(len(v['cover']) for v in data.values()))
    save('scripts/parish-planting.json',data)


if __name__=='__main__':
    views = Path(sys.argv[1])
    records = read('parishes')
    models, shapes = zip(*buildings(records,views))
    grounds(shapes, models, views)
    save('src/parishes.json',list(models))
