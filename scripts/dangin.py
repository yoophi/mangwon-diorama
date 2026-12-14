"""Bake Dangin-ri exterior models, public grounds and walking outlines."""
import json
import sys
from pathlib import Path

import numpy as np
import shapely as sh
from shapely import Polygon, Point
from shapely.affinity import translate
from building_footprint import footprint
from schools import landscape, inventory, regions, sample, parts
from parishes import color, save

# Southeast tile. Keep source indices, even where the aerial now shows open space.
OPEN = [158,160,161,166,167,703,807]
# Row, display name, profile, floors, model height, height basis.
BUILD = [
    (170,'당인리 문화창작발전소 4호기','west',6,37,'reference'),
    (157,'당인리 문화창작발전소 5호기','east',6,37,'reference'),
    (806,'당인리 발전소 서쪽 굴뚝','chimney',0,61,'reference'),
    (808,'서울발전본부 서측 별동','wing',4,19,'estimate'),
    (809,'서울발전본부 남측 별동','wing',0,9,'estimate'),
    (155,'서울발전본부 8동','wing',2,10.2,'register'),
    (102,'당인동 주민편익시설','sports',5,26.5,'register'),
    (702,'마포새빛문화숲 입구','gate',1,3.6,'estimate'),
    (162,'마포새빛문화숲 쉼터','gate',1,3.2,'estimate'),
]
# Small detached footprints sharing a six-floor parcel attribute.
SMALL = [156,159,163,164,165,168,169]
# Supplementary visible outlines in world metres. Approximate, not cadastral.
EXTRA = [
    ('office','서울발전본부 통합사무동',68,
     [[1176,1176],[1187,1175],[1191,1164],[1202,1159],[1214,1162],[1224,1175],
      [1223,1247],[1185,1246],[1185,1237],[1176,1236]]),
    ('tank','마포새빛문화숲 원통형 조형물',27,Point(1213,1316).buffer(16.5,quad_segs=8).exterior.coords[:-1]),
    ('flue','당인리 발전소 동쪽 굴뚝',75,Point(1453,1174).buffer(4.7,quad_segs=6).exterior.coords[:-1]),
]
# Broad land cover and connecting walks traced on z18, topmost material last.
SITE = [[1028,1091],[1195,1103],[1244,1107],[1424,1116],[1597,1128],
        [1635,1174],[1560,1225],[1400,1321],[1378,1321],[1333,1360],
        [1264,1357],[1144,1327],[1006,1284],[1022,1155]]
ZONES = [
 ('pale',[[1021,1094],[1190,1100],[1162,1140],[1150,1230],[1168,1309],[1033,1287],[1012,1212]]),
 ('stone',[[1200,1110],[1396,1116],[1350,1131],[1331,1149],[1215,1137]]),
 ('wood',[[1031,1139],[1114,1141],[1155,1176],[1148,1193],[1030,1168]]),
 ('wood',[[1224,1121],[1300,1126],[1289,1162],[1250,1197],[1223,1182]]),
 ('wood',[[1247,1260],[1305,1268],[1339,1309],[1315,1337],[1270,1320]]),
 ('wood',[[1355,1210],[1408,1228],[1423,1276],[1360,1317],[1321,1269]]),
 ('lawn',[[1290,1216],[1305,1173],[1332,1166],[1355,1187],[1355,1229],[1344,1250],[1308,1246]]),
 ('pale',[[1371,1120],[1602,1127],[1635,1179],[1450,1300],[1425,1293],[1384,1238]]),
 ('stone',[[1377,1155],[1416,1123],[1479,1127],[1496,1159],[1445,1182],[1384,1204]]),
 ('wood',[[1537,1151],[1580,1141],[1594,1160],[1554,1185]]),
 ('path',[[1261,1207],[1302,1131],[1308,1134],[1271,1209],[1320,1265],[1315,1271]]),
 ('path',[[1323,1148],[1331,1142],[1372,1187],[1361,1237],[1316,1275],[1312,1268],[1355,1233],[1364,1188]]),
 ('path',[[1314,1260],[1359,1328],[1352,1333],[1307,1266]]),
 ('path',[[1201,1265],[1274,1258],[1315,1265],[1315,1273],[1273,1266],[1201,1272]]),
 ('path',[[1231,1319],[1253,1317],[1286,1297],[1311,1286],[1316,1292],[1289,1302],[1256,1322],[1231,1325]]),
]
PALETTE = dict(pale=[189,184,172],stone=[188,177,155],wood=[110,148,86],
               lawn=[156,184,99],path=[225,208,179],meadow=[151,167,106])


def build():
    d=json.loads(Path('dist/tiles/se.json').read_bytes())
    records=list(BUILD)+[(i,f'당인리 소형 부속물 {i}','kiosk',1,2.9,'estimate') for i in SMALL]
    models=[]
    extra=[]
    for profile,name,height,points in EXTRA:
        ring=[[round(x-2000,2),round(z-2000,2)] for x,z in points]
        records.append((len(d['buildings']),name,profile,0,height,'reference' if profile=='flue' else 'estimate'))
        d['buildings'].append([ring])
        extra.append(ring)
    for i,name,profile,f,h,source in records:
        m=footprint(dict(key=name,rows=f'se:{i}',height=h,floors=f),source=lambda _:d)
        if profile in ('west','east','sports'):
            # Orient the long hall along the river rather than the deeper roof axis.
            from shapely.affinity import rotate
            a=m['angle']
            ring=rotate(Polygon(m['outline']),a+32,origin=(0,0))
            m.update(angle=-32,w=round(ring.bounds[2]-ring.bounds[0],2),d=round(ring.bounds[3]-ring.bounds[1],2),
                     outline=np.round(ring.exterior.coords[:-1],2).tolist())
        if profile in ('office','tank','flue'):
            m['rows']={}
        m.update(id='dangin-'+(str(i) if m['rows'] else profile),name=name,profile=profile,
                 layer='business' if m['rows'] and i!=102 else 'other',source=source)
        models.append(m)
    return models,extra


def grounds(views,extra):
    site=Polygon(SITE)
    b,roads,street,blocked=inventory(regions(),[(None,[],site)])
    walls=[p for tile,i,p,*_ in b if tile!='se' or i not in OPEN]
    walls.extend(translate(Polygon(p),2000,2000) for p in extra)
    avoid=sh.union_all(walls+roads).buffer(.65)
    available=sh.set_precision(site.difference(avoid.simplify(.18)),.01)
    x,z,rgb=sample(site,views)
    valid=rgb.mean(2)>28
    if valid.mean()<.85:
        raise ValueError('Incomplete z17 imagery')
    cover=[]
    hard=[]
    # Node all shared edges before rounding, including T-junctions along paths.
    zones=[(kind,Polygon(ring)) for kind,ring in reversed([('meadow',SITE),*ZONES])]
    lines=sh.union_all([available.boundary,*[g.boundary for _,g in zones]],grid_size=.01)
    faces=parts(sh.polygonize([lines]),3)
    groups=[[] for _ in zones]
    for face in faces:
        point=face.representative_point()
        if available.contains(point):
            for i,(_,g) in enumerate(zones):
                if g.contains(point):
                    groups[i].append(face)
                    break
    for (kind,_),pieces in zip(zones,groups):
        area=sh.union_all(pieces)
        if kind in ('stone','path','pale'):
            hard.append(area)
        pixels=rgb[valid & sh.contains_xy(area,x,z)]
        if len(pixels)<35:
            raise ValueError(kind)
        tint=color(pixels,PALETTE[kind])
        for part in parts(sh.set_precision(area,.01),3):
            rings=[np.round(np.array(r.coords[:-1])-2000,2).tolist() for r in [part.exterior,*part.interiors]]
            assert Polygon(rings[0],rings[1:]).is_valid
            cover.append([tint,*rings])
    surface=[Polygon(r,holes) for _,r,*holes in cover]
    assert sum(g.area for g in surface)-sh.union_all(surface).area<.001
    excluded=sh.union_all(blocked+[Point(p).buffer(6) for p in street])
    _,trees=landscape(site,views,[],avoid.union(sh.union_all(hard)),excluded,True)
    # Winter image. Supplement with tree crowns visible around the lawn and paths.
    edge=[(1182,1128),(1162,1153),(1252,1142),(1277,1141),(1260,1164),(1271,1169),
          (1285,1172),(1282,1194),(1302,1169),(1342,1164),(1337,1148),(1350,1171),
          (1359,1204),(1358,1222),(1336,1244),(1322,1240),(1302,1228),(1297,1213),
          (1241,1274),(1264,1280),(1277,1285),(1294,1279),(1290,1307),(1282,1317),
          (1333,1299),(1340,1281),(1364,1250),(1374,1247),(1394,1258),(1401,1279),
          (1387,1284),(1376,1295),(1351,1274),(1347,1258),(1358,1262),(1377,1266),
          (1411,1291),(1309,1331),(1318,1337),(1327,1322),(1173,1302),(1143,1235)]
    safe=site.difference(avoid).difference(sh.union_all(hard)).buffer(-3.4).difference(excluded)
    lawn=Polygon(dict(ZONES)["lawn"]).buffer(-6)
    trees=[t for t in trees if not lawn.contains(Point(t[:2]))]
    auto=len(trees)
    for u,v in edge:
        if safe.contains(Point(u,v)) and all((a-u)**2+(b-v)**2>=49 for a,b,_ in trees):
            trees.append((u,v,2.8))
    for u,v,_ in trees:
        assert avoid.distance(Point(int(u),int(v)))>=3.39
    print(len(cover),auto,len(trees))
    return dict(cover=cover,trees=[[int(u)-2000,int(v)-2000,float(r)] for u,v,r in trees],walk=extra)


if __name__=='__main__':
    models,extra=build()
    ground=grounds(Path(sys.argv[1]),extra)
    save('src/dangin.json',dict(models=models,open=OPEN))
    save('scripts/dangin-ground.json',ground)
