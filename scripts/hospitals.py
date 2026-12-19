"""Bake hospital blocks and upper storeys from reviewed rows. Run after terrain.js."""
import csv
import json
import math
import sys
from pathlib import Path
from shapely import Polygon, box, union_all
from shapely.affinity import rotate, translate
from commercial import footprint, ground, plant, read, ring, setback, surveys

records = read('hospitals')
large = {s['id']:s for s in json.loads(Path('src/large-buildings.json').read_text())}
large_rows = {'large-'+s['object']:s for s in read('large-buildings')}
parts = json.loads(Path('scripts/hospital-parts.json').read_text())
roofs = json.loads(Path('src/campus-roofs.json').read_text())
source = surveys([dict(r,gangnam='') for r in records if r['rows']])


def audit(path):
    expected = {'102511389':(13,57.4)}
    for r in records:
        a = large_rows.get(r['id'],r)
        if a['register']:
            expected[a['register']] = (int(a['floors']),float(a['height']))
    with open(path,encoding='cp949',errors='replace') as f:
        found = {a[14]:(int(a[34]),float(a[36])) for a in csv.reader(f)
                 if len(a)>36 and a[14] in expected}
    assert found == expected, set(expected.items()) ^ set(found.items())
    print(len(found),'verified register heights')


def largest(g):
    if g.geom_type=='Polygon':
        return g
    return max((q for q in g.geoms if q.geom_type=='Polygon'),key=lambda q:q.area)


def upper(s,p,design):
    # Limit every upper slab to the surveyed building, never its bounding box.
    h,n = s['height'],s['floors']
    w,d = s['w']/2,s['d']/2
    inset = p.buffer(-.65,join_style='mitre')
    def measured(way):
        q = translate(Polygon(parts[str(way)]),-s['x'],-s['z'])
        return rotate(q,-s['angle'],origin=(0,0))
    def rect(a,b,c,e):
        return box(a*w,b*d,c*w,e*d)
    def slab(q,height=h,floors=n):
        shape=largest(inset.intersection(q)).simplify(.22)
        assert shape.is_valid and not shape.interiors and shape.area>70, s['id']
        return dict(outline=ring(shape),height=height,floors=floors,plant=plant(shape))
    if s['id']=='large-34183146':
        return s['towers']
    if s['id']=='large-33916311':
        return [slab(setback(measured(250489341),.60)),slab(setback(measured(250489342),.58),43.2,9)]
    if s['id']=='large-34042871':
        return [slab(measured(1314193054))]
    if design=='spine':
        return [slab(measured(615828298 if s['id']=='hospital-snu' else 1258623790))]
    # The following plans are visual approximations based on the hospital
    # elevations. Only the footprints and documented heights are survey data.
    if design=='court':
        v=[(-28,-39),(29,-28),(-6,21)]
        mid=[(-9,-26),(10,-22),(-3,-6)]
        return [slab(Polygon([v[i-1],v[i],mid[i],mid[i-1]])) for i in range(3)]
    if design=='curve':
        curve=[(u*w,(.34-.42*u*u)*d) for u in [i/10 for i in range(-9,10)]]
        return [slab(Polygon(curve+[(.90*w,-.70*d),(-.90*w,-.70*d)]))]
    if design=='wings':
        return [slab(rect(-.34,-.95,.32,.94))]+[
            slab(rect(a,-.68,b,.65),33,8) for a,b in [(-.94,-.37),(.35,.94)]]
    if design=='bridge':
        return [slab(Polygon([(-53,24),(-21,-6),(5,-6),(5,-58),(67,-58),
                               (67,-22),(35,-22),(35,43),(-53,43)]))]
    if design=='atrium':
        return [slab(rect(-.85,-.79,-.13,.74)),slab(rect(.13,-.79,.85,.74))]
    if design=='cross':
        return [slab(union_all([rect(-.91,-.32,.91,.32),rect(-.31,-.87,.31,.87)]))]
    if design=='bar':
        return [slab(rect(-.91,-.53,.91,.43))]
    if design=='fins':
        return [slab(rect(-.87,-.84,.87,.18).buffer(-7).buffer(7,quad_segs=3))]
    ratio={'terrace':.55,'ribbon':.72,'grid':.63,'stair':.53,'diagonal':.60}
    return [slab(setback(p,ratio[design]))]


def build(r):
    ident=r['id']
    result=dict(id=ident,hospital=r['hospital'],design=r['design'],base=float(r['base']),palette=r['palette'])
    if ident in large:
        s=large[ident]
        record=large_rows[ident]
        assert not r['rows'] and s['profile']=='health'
        assert (s['floors'],s['height'],s['source'])==(int(record['floors']),float(record['height']),record['source'])
        if r['name']:
            result.update(name=r['name'],legacyName=s['name'])
    else:
        s=footprint(dict(r,key=ident),source=source.__getitem__)
        s['id']=ident
        for tile,ids in s['rows'].items():
            for i in ids:
                lid=roofs.get(tile,{}).get(str(i))
                if lid:
                    result['roofTone']=lid[0]
                for x,z in source[tile]['buildings'][i][0]:
                    s['depth']=max(s['depth'],math.ceil(s['ground']-ground(source[tile]['terrain'],x,z))+2)
        result.update(s,name=r['name'],layer=r['layer'],source='register')
    result['towers']=upper(s,Polygon(s['outline']),r['design'])
    assert max(t['height'] for t in result['towers'])==s['height']
    for t in result['towers']:
        p=Polygon(t['outline'])
        assert p.is_valid and p.difference(Polygon(s['outline'])).area<p.area*.005,ident
        assert t['height']>result['base']+3 and t['plant'][2]>1,ident
    return result


if __name__=='__main__':
    if len(sys.argv)>1:
        audit(sys.argv[1])
    models=[build(r) for r in records]
    Path('src/hospitals.json').write_text('[\n'+',\n'.join(json.dumps(s,ensure_ascii=False,separators=(',',':')) for s in models)+'\n]\n')
    print(len(models),'blocks in',len(set(s['hospital'] for s in models)),'hospitals')
