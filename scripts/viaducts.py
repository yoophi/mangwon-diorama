"""Generate OSM elevated carriageways, excluding the hand-shaped Han crossings."""
from collections import Counter,defaultdict
import json, math, re, subprocess,sys
from pathlib import Path
import osmium, xlrd
from shapely import LineString, STRtree, Point

# 2026 KICT bridge inventory, sheet 2025_교량. Reviewed by location,
# structure name and length. Directions in a single registry entry may
# have separate OSM axes. Never copy the full width onto both of them.
registry=xlrd.open_workbook(sys.argv[2],on_demand=True).sheet_by_name('2025_교량')
records={str(r[21]):r for r in (registry.row_values(i) for i in range(1,registry.nrows)) if r[3]=='서울특별시'}
# OSM label -> (facility number, parallel axes, BTI name if different)
matches={
    '강남터미널고가도로':('700828',1,'강남터미널고가교'),
    '금천고가교':('300223',2), '광명고가차도':('114173',1,'광명고가교'),
    '모래내고가도로':('700710',2,'모래내고가교'), '봉원고가도로':('710794',2,'봉원고가차도'),
    '수락고가차도':('110247',2,'수락고가교'), '이문고가차도':('701054',1,'이문고가교'),
    '잠원고가차도':('110454',1,'잠원고가교'), '탄천2고가교':('110440',2),
    '현저고가도로':('710934',2,'현저고가차도'),
    '서호교':('110307',1), '청담1교':('110453',1), '청담2교':('110473',1),
    '녹천교':('110227',1), '상계교':('110229',1), '서울교':('110352',2),
    '오금교':('110333',1), '월계1교':('110232',1), '월릉교':('110233',2),
    '창동교':('110231',1), '홍남교':('110264',1), '행주1교':('110317',2),
    '용비교':('110066',2), '개봉교':('110324',1), '면목교':('110123',1),
    '수색교':('110249',2), '사천교':('110262',2), '홍연2교':('110268',1),
}
def inventory(name):
    code,parallel,*alias=matches[name]
    r=records[code]
    if r[2].strip()!=(alias[0] if alias else name):
        raise ValueError(f'Check BTI facility {code} for {name}')
    return [round(r[8]/parallel,3),code,round(r[7]/r[11],2)]

rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {crossings} from './src/han-crossings.js';console.log(JSON.stringify(crossings))"]))
river=[LineString(r[-1]) for r in rows if r[5]]
tree=STRtree(river)
def covered(line):
    p=line.interpolate(.5,normalized=True)
    for i in tree.query(p.buffer(36)):
        axis=river[i]
        if axis.distance(p)>32:continue
        t=axis.project(p)
        a,b=axis.interpolate(max(0,t-6)),axis.interpolate(t+6)
        c,d=line.coords[0],line.coords[-1]
        if abs((d[0]-c[0])*(b.x-a.x)+(d[1]-c[1])*(b.y-a.y))>.89*math.dist(c,d)*a.distance(b):return True
    return False

def xy(p):
    return round((p.lon-126.9035)*88360,1),round((37.5552-p.lat)*111000,1)

def number(value,default):
    match=re.fullmatch(r'(\d+(?:\.\d+)?)\s*m?',value or '')
    return float(match[1]) if match else default

# Terrain samples from the same 15.625 m mesh as the renderer.
maps={}
def height(x,z):
    i,j=math.floor((x+1000)/2000),math.floor((z+1000)/2000)
    f=(i,j)
    if f not in maps:
        if abs(i)<=1 and abs(j)<=1:
            key=[['nw','n','ne'],['w','c','e'],['sw','s','se']][j+1][i+1]
        else:key=f'x{i}z{j}'
        maps[f]=json.load(open('public/map.json' if key=='c' else f'public/tiles/{key}.json'))['terrain']
    g=maps[f]
    u,v=((x-2000*i+1000)*.064,(z-2000*j+1000)*.064)
    a,b=int(u),int(v)
    def row(k):return g[k][a]+(g[k][a+1]-g[k][a])*(u-a)
    return row(b)+(row(b+1)-row(b))*(v-b)

ways=[]
degree=Counter()
counts=Counter()
for w in osmium.FileProcessor(sys.argv[1]).with_locations():
    if not w.is_way() or len(w.nodes)<2:continue
    tags=w.tags
    if tags.get('bridge') not in ('yes','viaduct'):continue
    road=tags.get('highway','')
    if road.removesuffix('_link') not in ('motorway','trunk','primary','secondary','tertiary'):continue
    if not all(p.location.valid() for p in w.nodes):continue
    pts=[xy(p.location) for p in w.nodes]
    if not all(-13000<=x<25000 and -17000<=z<15000 for x,z in pts):continue
    line=LineString(pts).simplify(.85)
    name=tags.get('bridge:name') or tags.get('name','')
    if '서소문고가' in name or line.length<12:continue
    if line.length<60 and '고가' not in name and tags['bridge']!='viaduct' and not road.endswith('_link'):continue
    one=tags.get('oneway') in ('yes','1','-1') or road=='motorway'
    lanes=int(number(tags.get('lanes'),1 if road.endswith('_link') else 2 if one else 4))
    width=number(tags.get('width'),0)
    layer=max(1,min(4,int(number(tags.get('layer'),1))))
    # Preserve perpendicular roads under the Han bridges.
    parts=[]
    for a,b in zip(line.coords,list(line.coords)[1:]):
        if math.dist(a,b)<.4 or covered(LineString([a,b])):continue
        if not parts or parts[-1][-1]!=a:parts.append([a])
        parts[-1].append(b)
    for p in parts:
        l=LineString(p)
        if l.length<8:continue
        degree.update([p[0],p[-1]])
        ways.append((l,width,lanes,layer,name))
        counts['BTI' if name in matches else 'OSM' if width else 'estimated']+=1

out=[]
# Blend to grade at free ends and use the same absolute height at shared nodes.
tops=defaultdict(float)
for line,width,lanes,layer,name in ways:
    for p in [line.coords[0],line.coords[-1]]:
        tops[p]=max(tops[p],height(*p)+(layer*6.1 if degree[p]>1 else .25))
for line,width,lanes,layer,name in ways:
    if name in matches:
        width,code,span=inventory(name)
    else:
        code,span='',0
    p=list(line.segmentize(min(38,span or 38)).coords)
    length=line.length
    terrain=[height(*k) for k in p]
    a,b=tops[p[0]],tops[p[-1]]
    pts=[]
    for i,(x,z) in enumerate(p):
        t=line.project(Point(x,z))
        clearance=min(1,t/95,(length-t)/95)
        y0=a+(b-a)*t/length
        base=sum(terrain[max(0,i-2):i+3])/len(terrain[max(0,i-2):i+3])
        y=base+layer*6.1
        y=max(terrain[i]+.18,y0+(y-y0)*clearance)
        pts.append([round(x,1),round(y,1),round(z,1)])
    row=[name,width,lanes,layer,pts]
    if code:
        row.extend([code,span])
    out.append(row)
print(counts,len(out),round(sum(l.length for l,*_ in ways)),len([r for r in out if '고가' in r[0]]))
Path('src/elevated-data.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+'\n]\n')
