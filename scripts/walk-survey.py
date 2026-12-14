"""Generate walking context from public data. See docs/WALK-REVIEW.md for inputs."""
import csv, io, json, math, sys, zipfile, subprocess
from collections import Counter
from pathlib import Path
import shapely as sh
from shapely import Polygon, Point, LineString, STRtree
import openpyxl, pyproj, osmium

cross, malls, osm = sys.argv[1:]
records=json.loads(Path('src/walk-courses.json').read_text())
lines=[LineString(c['points']) for c in records]
index=STRtree(lines)
stats=[dict(shops=0,ground=0,matched=0,uses=Counter(),signals=0,roads=Counter(),street=0,steps=0,bridges=0) for c in records]
objects=[[] for c in records]
walls={}
regions=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {regions} from './src/regions.js';console.log(JSON.stringify(regions.map(q=>[q.id,q.x,q.z])))"]))
buildings=[];water=[];green=[];roads=[];types=[];trees=[]
for key,x,z in regions:
    if not len(index.query(sh.box(x-1050,z-1050,x+1050,z+1050))): continue
    d=json.loads(Path('public/map.json' if key=='c' else 'public/tiles/'+key+'.json').read_bytes())
    def shifted(p):return [(u+x,v+z) for u,v in p]
    for p,*_ in d['buildings']:
        if len(p)>=3:buildings.append(Polygon(shifted(p)))
    for p,k,*_ in d.get('areas',[]):
        if len(p)<3:continue
        if k in ('water','swimming_pool'):water.append(Polygon(shifted(p)))
        if k in ('forest','wood','grass','park','meadow','garden','recreation_ground'):green.append(Polygon(shifted(p)))
    for p,w,_,one,k,*_ in d['roads']:
        if len(p)<2:continue
        roads.append(LineString(shifted(p)));types.append(k)
    street=d.get('street',[])
    if key=='c':street=json.loads(Path('public/trees.json').read_bytes())
    trees.extend(Point(x+u,z+v) for u,v,*_ in street)

def xy(lon,lat):return (round((lon-126.9035)*88360,2),round((37.5552-lat)*111000,2))
def near(point,radius=22):return index.query(point,predicate='dwithin',distance=radius)
blocks=STRtree(buildings)
ponds=STRtree(water)
parks=STRtree(green)
paths=STRtree(roads)
stand=STRtree(trees)
# The public spreadsheet contains projected points, not crossing bearings.
transform=pyproj.Transformer.from_crs(5186,4326,always_xy=True)
for row in openpyxl.load_workbook(cross,read_only=True).active.iter_rows(min_row=2,values_only=True):
    if not row[-1]:continue
    p=Point(xy(*transform.transform(*map(float,row[-2:]))))
    for i in near(p):
        stats[i]['signals']+=1
        objects[i].append(('signal',p))
with zipfile.ZipFile(malls,metadata_encoding='cp949') as f:
    name=next(n for n in f.namelist() if '_서울_' in n)
    for r in csv.DictReader(io.TextIOWrapper(f.open(name),encoding='utf-8-sig')):
        if not r['경도'] or not r['위도']:continue
        p=Point(xy(float(r['경도']),float(r['위도'])))
        for i in near(p):
            if records[i]['kind']!='도심·역사':continue
            s=stats[i];s['shops']+=1
            s['uses'][r['상권업종대분류명']]+=1
            if r['층정보']!='1':continue
            s['ground']+=1
            if len(blocks.query(p,predicate='within'))==1:
                s['matched']+=1
                objects[i].append(('shop',p))

for o in osmium.FileProcessor(osm).with_locations():
    if not o.is_way() or not o.tags:continue
    k=o.tags.get('highway')
    barrier=o.tags.get('barrier')
    if k=='steps':kind='steps'
    elif o.tags.get('bridge')=='yes' and k and k not in ('path','footway','pedestrian','cycleway','steps'):kind='bridge'
    elif barrier in ('wall','city_wall','retaining_wall','handrail','guard_rail'):kind=barrier
    else:continue
    coords=[xy(n.lon,n.lat) for n in o.nodes if n.location.valid()]
    if len(coords)<2:continue
    g=LineString(coords)
    for i in near(g):
        # Only include distinct walls in reach of the actual segment.
        # The palace area outline duplicates its wall. The dyke crosses the
        # camera path. Neither is suitable as a new solid.
        if o.id in (381941848,1415584181,1414503362,348885647,370282515,370282519,446812436):
            segment=g.intersection(lines[i].buffer(22))
            for edge in sh.get_parts(segment):
                if edge.length<1 or edge.distance(lines[i])<3:continue
                height=o.tags.get('height')
                points=[[round(x,2),round(z,2)] for x,z in edge.simplify(.15).coords]
                walls.setdefault(records[i]['id'],[]).append([o.id,float(height) if height else None,points])
        objects[i].append((kind,g))
        if kind in ('bridge','steps'):stats[i]['bridges' if kind=='bridge' else 'steps']+=1

# One pair of context codes per two metres. Record only changes of code.
# The map, not a buffer of the course, determines which side faces water.
output={}
for i,(record,line) in enumerate(zip(records,lines)):
    k=record['id'];s=stats[i]
    s['street']=len(stand.query(line,predicate='dwithin',distance=8))
    obs=objects[i];local=STRtree([p for _,p in obs])
    run=[]
    for m in range(0,math.ceil(line.length),2):
        p=line.interpolate(m+1)
        a,b=line.interpolate(max(0,m-1)),line.interpolate(m+3)
        heading=math.atan2(b.y-a.y,b.x-a.x)
        r=paths.nearest(p)
        road=types[r] if p.distance(roads[r])<3 else 'link'
        s['roads'][road]+=1
        flags=set()
        for j in local.query(p,predicate='dwithin',distance=14):
            kind,g=obs[j];distance=p.distance(g)
            if kind=='steps' and distance<1:flags.add('s')
            if kind=='bridge' and distance<7:flags.add('b')
            if kind=='shop':flags.add('f')
            if kind=='signal' and distance<6:flags.add('x')
        if road=='cycleway':flags.add('c')
        elif road not in ('steps','footway','path','pedestrian','track','link'):flags.add('r')
        sides=''
        for direction in (-1,1):
            def offset(delta):
                return Point(p.x-direction*delta*math.sin(heading),p.y+direction*delta*math.cos(heading))
            edge=offset(2.5)
            if len(blocks.query(edge,predicate='dwithin',distance=.9)) or len(ponds.query(edge,predicate='dwithin',distance=.65)):
                sides+='-';continue
            probe=LineString([edge,offset(17)])
            if len(ponds.query(probe,predicate='intersects')):sides+='w'
            elif len(parks.query(edge,predicate='within')):sides+='g'
            elif len(blocks.query(probe,predicate='intersects')):sides+='u'
            else:sides+='.'
        code=sides+''.join(sorted(flags))
        if not run or run[-1][1]!=code:run.append([m,code])
    output[k]=run
    print(k,s['shops'],s['matched'],s['signals'],s['bridges'],s['street'],s['roads'].most_common(2))
Path('src/walk-context.json').write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in output.items())+'\n}\n')
Path('research/walk-survey.json').write_text(json.dumps(dict(zip([c['id'] for c in records],stats)),ensure_ascii=False,indent=2)+'\n')
Path('src/walk-walls.json').write_text(json.dumps(walls,separators=(',',':'))+'\n')
