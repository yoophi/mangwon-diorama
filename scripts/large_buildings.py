"""Generate large sites from mapped ground area, not total floor area."""
from pathlib import Path
import json
import csv
import sys
import math
from shapely import Point,Polygon,union_all
from shapely.affinity import rotate,translate
from commercial import footprint,ground,plant,read,ring,setback,surveys,tiles

records = [r for r in read('large-buildings') if r['status']=='new']
parts = json.loads(Path('scripts/large-parts.json').read_text())
if len(sys.argv)>1:
    ids = {r['register'] for r in records if r['register']}
    with open(sys.argv[1],encoding='cp949',errors='replace') as f:
        reg = {r[14]:r for r in csv.reader(f) if r[14] in ids}
    for r in records:
        if r['source']=='register':
            t=reg[r['register']]
            assert int(t[34])==int(r['floors']) and float(t[36])==float(r['height']),r['object']

source=surveys(records)
def build(r):
    oid=r['object']
    m=footprint(dict(r,key=oid),source=source.__getitem__)
    originals=[]
    for t,indices in m['rows'].items():
        for i in indices:
            b=source[t]['buildings'][i]
            assert b[1]==int(r['raw']),oid
            originals.append(translate(Polygon(b[0]).buffer(0),*tiles[t]))
            for x,z in b[0]:
                m['depth']=max(m['depth'],round(m['ground']-ground(source[t]['terrain'],x,z)+2,2))
    def local(q):
        return rotate(translate(q,-m['x'],-m['z']),-m['angle'],origin=(0,0))
    survey=local(union_all(originals,grid_size=.05))
    p=Polygon(m['outline'])
    assert p.is_valid and survey.area>=4998 and abs(float(r['area'])-survey.area)<survey.area*.01,oid
    assert p.symmetric_difference(survey).area < survey.area*.018,(oid,p.area,survey.area)
    m.update({k:r[k] for k in ['name','address','profile','palette','source','layer']})
    m.update(id='large-'+oid,plant=plant(p),area=round(float(r['area'])))
    # Open fields cannot hide residual elevation peaks with a roof. Include
    # the full interpolation cell around each pitch, without altering streets.
    if r['profile'] in ('track','ball'):
        tile=m['tile']
        tx,tz=tiles[tile]
        grid=source[tile]['terrain']
        step=2000/(len(grid)-1)
        apron=survey.buffer(step*math.sqrt(2))
        angle=math.radians(m['angle'])
        c,s=math.cos(angle),math.sin(angle)
        def over(x,z):
            x,z=x+tx-m['x'],z+tz-m['z']
            return apron.covers(Point(x*c+z*s,z*c-x*s))
        peak=max(y for j,row in enumerate(grid) for i,y in enumerate(row)
                 if over(i*step-1000,j*step-1000))
        m['field']=round(max(3,peak-m['ground']+.65),2)
        assert m['field']<m['height']-3
    towers=[]
    if oid in parts:
        for item in parts[oid]:
            q=local(Polygon(item['points']))
            assert q.is_valid and q.intersection(p).area>.83*q.area,(oid,item['way'])
            q=q.intersection(p).simplify(.25)
            n=min(item['floors'],m['floors'])
            if oid=='34183146':h=m['height'] if n==18 else 57.4  # 동관·서관 대장 102511394 / 102511389
            else:h=round(m['height']*n/m['floors'],2)
            towers.append((q,n,h))
    elif m['floors']>=7 and m['height']>=24 and m['profile'] not in ('station','logistics'):
        fraction=.34 if m['floors']>=25 else .52 if m['profile']=='health' else .68
        towers=[(setback(p,fraction),m['floors'],m['height'])]
    if towers:
        m['base']=round(min(19,m['height']*.29),2)
        m['towers']=[]
        for q,n,h in towers:
            if q.geom_type=='MultiPolygon':
                q=max(q.geoms,key=lambda s:s.area)
            shape=ring(q)
            assert Polygon(shape).is_valid and q.area>90 and h>m['base'],(oid,h)
            m['towers'].append(dict(outline=shape,height=h,floors=n,plant=plant(q)))
        assert max(t['height'] for t in m['towers'])==m['height'],oid
    return m

models=[build(r) for r in records]
Path('src/large-buildings.json').write_text('[\n'+',\n'.join(json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in models)+'\n]\n')
print(len(models),'models',sum('towers' in m for m in models),'with upper floors')
