"""Rebuild src/campuses.json from the Korea OSM extract and source atlas tiles.

Run at the repo root with Python 3.12, osmium 4 and shapely 2.
OSM © OpenStreetMap contributors, ODbL 1.0. Data is baked, never fetched in the viewer.
"""
import json
from pathlib import Path
import subprocess
import sys

import osmium
from shapely import Point, Polygon, box, from_wkb, get_parts, unary_union, STRtree
from shapely.affinity import affine_transform

# OSM ways (w) or multipolygon relations (r), display name and search aliases.
SITES = """
w223434841 가톨릭대학교_성신교정 가톨릭대
w412970177 가톨릭대학교_성의교정 가톨릭대
w768481829 감리교신학대학교 감신대
w241449401 강서대학교 KC대
w26281749 건국대학교_서울캠퍼스 건대
w191231491 경기대학교_서울캠퍼스
w326871536 경희대학교_서울캠퍼스
w26253960 고려대학교_서울캠퍼스 고대
w804478563,w804478564,w804478565 광운대학교
w173018858 국민대학교
w381500241 덕성여자대학교 덕성여대
w268230784 동국대학교_서울캠퍼스
w649380298 동덕여자대학교 동덕여대
w249854005 동양미래대학교
w462886441 명지대학교_인문캠퍼스
w463033395 명지전문대학
w464157081 배화여자대학교 배화여대
w381119781 삼육대학교
w416586665 삼육보건대학교
w221502708 상명대학교_서울캠퍼스
w224132976 서강대학교
w380851207 서경대학교
w380910936 서울과학기술대학교 서울과기대
w228171769 서울교육대학교 서울교대
w463180987 서울기독대학교
r11917142 서울대학교_관악캠퍼스 서울대 SNU
w223434837 서울대학교_연건캠퍼스 서울대
w1012785889 서울시립대학교 시립대
w463338211 서울여자간호대학교 서울여간대
w380920082 서울여자대학교 서울여대
w249854000 서울한영대학교
w416825608 서일대학교
w183847196 성공회대학교
w75546222 성균관대학교_인문사회과학캠퍼스 성대 성균관대
w26323743 성신여자대학교_수정캠퍼스 성신여대
w475332792 성신여자대학교_운정그린캠퍼스 성신여대
w965940829 세종대학교
r20613615 숙명여자대학교 숙명여대 숙대
r19035920 숭실대학교
w464461381 숭의여자대학교 숭의여대
w381046508 육군사관학교 육사
r18619603 연세대학교_신촌캠퍼스 연대
r6384813 이화여자대학교 이화여대 이대
w465480953 이화여자대학교_마곡캠퍼스 이화여대 의대
w666823057 인덕대학교
w417140766 장로회신학대학교 장신대
w284355223 중앙대학교_서울캠퍼스 중대
w1420691736 추계예술대학교 추계예대
w367420004 총신대학교
w223434838 한국방송통신대학교 방송대 방통대
w1217433177 태재대학교
w173167199 한국성서대학교
w170207588 한국예술종합학교_대학로캠퍼스 한예종
w330535350 한국예술종합학교_석관동캠퍼스 한예종
w321947901 한국예술종합학교_서초동캠퍼스 한예종
r7027282 한국외국어대학교_서울캠퍼스 한국외대 외대
w415026013 한국체육대학교 한체대
w469957593 한국폴리텍대학_서울강서캠퍼스
w464574738 한국폴리텍대학_서울정수캠퍼스
w223434839 한성대학교
w187645257 한양대학교_서울캠퍼스
w187354397 한양여자대학교 한양여대
w216908773 홍익대학교_서울캠퍼스 홍대
""".strip().splitlines()


def boundaries(source):
    ids = {s for line in SITES for s in line.split()[0].split(',')}
    areas = {}
    factory = osmium.geom.WKBFactory()
    for a in osmium.FileProcessor(source).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA)):
        key = ('w' if a.from_way() else 'r') + str(a.orig_id())
        if key in ids:
            g = from_wkb(factory.create_multipolygon(a))
            areas[key] = affine_transform(g, [88360, 0, 0, -111000, -88360*126.9035, 37.5552*111000])
    # Restrict shared hospital/school parcels to the teaching wings. For two
    # small urban campuses only the building is mapped, so allow a narrow apron.
    areas['w412970177'] &= Polygon([(8905,6065),(9130,6010),(9150,6175),(9030,6180),(9030,6140),(8910,6135)])
    areas['w465480953'] &= Polygon([(-5992,-160),(-5900,-147),(-5916,-72),(-6005,-82)])
    areas['w1420691736'] &= Polygon([(4260,-925),(4354,-959),(4354,-867),(4427,-867),(4427,-915),
                                    (4600,-800),(4590,-700),(4400,-704),(4415,-821),(4332,-849),(4275,-846)])
    for key in ['w170207588','w1217433177']:
        areas[key] = areas[key].buffer(5, join_style='mitre')
    # Retain mapped individual trees. Ignore synthetic scatter or trees on
    # adjacent streets, which are supplied separately by the atlas.
    shapes = list(areas.values())
    index = STRtree(shapes)
    keys = list(areas)
    trees = {key: [] for key in keys}
    nodes = osmium.FileProcessor(source, osmium.osm.NODE)
    for node in nodes.with_filter(osmium.filter.TagFilter(('natural','tree'))):
        x,z = (node.lon-126.9035)*88360, (37.5552-node.lat)*111000
        for i in index.query(Point(x,z),predicate='within'):
            trees[keys[i]].append([round(x,1),round(z,1)])
    return areas, trees


def ring(line, x=0, z=0):
    return [[round(a-x, 1),round(b-z, 1)] for a,b in list(line.coords)[:-1]]


def build(areas, trees):
    tiles = json.loads(subprocess.check_output(['node','--input-type=module','-e',
        "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"]))
    result = []
    for line in SITES:
        refs, name, *aliases = line.split()
        g = unary_union([areas[key] for key in refs.split(',')]).simplify(1)
        polygons = [[ring(p.exterior), *[ring(h) for h in p.interiors]] for p in get_parts(g)]
        # Choose an interior point close to the frame centre even on
        # disconnected parcels. The search fly-to and labels share it.
        west,north,east,south = g.bounds
        center = Point((west+east)/2,(north+south)/2)
        if not g.contains(center):
            candidates = (Point(west+(east-west)*i/20,north+(south-north)*j/20)
                          for i in range(1,20) for j in range(1,20))
            center = min((p for p in candidates if g.contains(p)),key=center.distance)
        xz = [round(center.x,1),round(center.y,1)]
        grove = [pt for key in refs.split(',') for pt in trees[key]]
        rows = {}
        for tile in tiles:
            x,z,key = tile['x'],tile['z'],tile['id']
            if not g.intersects(box(x-1000,z-1000,x+1000,z+1000)):
                continue
            path = 'public/map.json' if key=='c' else 'public/tiles/'+key+'.json'
            for i, (points,*_) in enumerate(json.loads(Path(path).read_bytes())['buildings']):
                p = Polygon([(a+x,b+z) for a,b in points]).buffer(0)
                if p.area < 90 or not g.contains(p.representative_point()) or g.intersection(p).area < .65*p.area:
                    continue
                # Follow concave wings, retaining only a valid inset that stays
                # inside the base. Never scale a roof about a courtyard centroid.
                row = [i]
                if p.area >= 700 and not p.intersects(box(x-1000,z-1000,x+1000,z+1000).boundary):
                    roof = max(get_parts(p.buffer(-4, join_style='mitre')), key=lambda r:r.area, default=None)
                    if roof is not None and roof.area > 160 and not roof.interiors:
                        top = ring(roof.simplify(.8).exterior,x,z)
                        if Polygon(top).is_valid and p.contains(Polygon([(a+x,b+z) for a,b in top])):
                            row.append(top)
                rows.setdefault(key,[]).append(row)
        assert rows, name
        result.append(dict(name=name.replace('_',' '),alias=' '.join(aliases),osm=refs,center=xz,polygons=polygons,rows=rows,trees=grove))
    with open('src/campuses.json','w') as f:
        f.write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in result)+'\n]\n')


if __name__ == '__main__':
    build(*boundaries(sys.argv[1]))
