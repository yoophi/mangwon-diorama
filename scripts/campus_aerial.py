"""Rebuild estimates from local aerial views (see docs/CAMPUS-AERIAL.md)."""
from collections import Counter, defaultdict
from pathlib import Path
from functools import lru_cache
import json
import math
import subprocess
import sys
from urllib.parse import parse_qs, urlsplit

import numpy as np
from PIL import Image
from scipy import ndimage as nd
import shapely as sh
from shapely.affinity import translate

sites = json.loads(Path('src/campuses.json').read_text())
regions = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {regions} from './src/regions.js';console.log(JSON.stringify(regions))"]))
tiles = {q['id']: q for q in regions}


def patches(site):
    campus = sh.union_all([sh.Polygon(p, holes).buffer(0) for p, *holes in site['polygons']])
    return campus


def survey(site, base, ref, other):
    # Register to a common one-metre grid. Keep the true rotation of the
    # city orthophoto. The two secondary views have different panel widths.
    poly = patches(site)
    l, n, r, s = poly.bounds
    origin = np.floor([l,n]).astype(int)
    v, u = np.indices((math.ceil(s)-origin[1]+1, math.ceil(r)-origin[0]+1))
    x,z = u+origin[0],v+origin[1]
    def sample(file, i, j):
        a = np.asarray(Image.open(file).convert('RGB'))
        y,x = np.rint(j).astype(int),np.rint(i).astype(int)
        valid = (y>=0)&(x>=0)&(y<a.shape[0])&(x<a.shape[1])
        if file == str(other)+'-1.jpg':
            valid &= (x>409)&(x<1450)&(y>60)&(y<816)
        elif file == str(other)+'-0.jpg':
            valid &= (x>68)&(x<1448)&(y>70)&(y<791)
        output = np.zeros((*i.shape,3),dtype=np.int16)
        output[valid] = a[y[valid],x[valid]]
        return output
    points, view, *_ = json.loads(base.with_suffix('.json').read_text())
    o, east, south = np.array(points)
    m = np.linalg.inv(np.column_stack([east-o,south-o])/100)
    i,j = (m[:,0,None,None]*(x-o[0])+m[:,1,None,None]*(z-o[1]))
    assert view['left'] < i.min() and i.max() < view['right']-60
    assert view['top'] < j.min() and j.max() < view['bottom']-35
    city = sample(base.with_suffix('.png'),i,j)
    name, naver, kakao, lon, lat = ref
    assert name == site['name']
    dx,dz = x-(lon-126.9035)*88360,z-(37.5552-lat)*111000
    ns = 78271.517*math.cos(math.radians(lat))/2**float(naver.split(',')[2])
    ks = 2**(int(parse_qs(urlsplit(kakao).query)['urlLevel'][0])-3)
    images = [city, sample(str(other)+'-0.jpg',788+dx/ns,419+dz/ns),
              sample(str(other)+'-1.jpg',946+dx/ks,430+dz/ks)]
    return poly, origin, images, [1,ns,ks]


def tone(pixels, bias):
    # Avoid shadows, bright map labels and foliage occluding a small roof.
    r,g,b = pixels.T
    light = pixels.mean(axis=1)
    use = (light>59)&(light<233)&~((g>r+9)&(g>b+13)&(light<128))
    if use.sum()<max(15,len(light)*.38):
        return None
    r,g,b = np.median(pixels[use],axis=0)-bias
    value = (r+g+b)/3
    if r>g+24 and r>b+26:
        return 'brick'
    if b>r+24 and b>g+6:
        return 'blue'
    if g>r+15 and g>b-8:
        return 'jade'
    if r>b+18 and r>g+4:
        return 'sand'
    if value<104:
        return 'slate'
    if value<139:
        return 'zinc'
    return 'silver' if value<170 else 'chalk'


def roof(poly, shape, origin, images, scales):
    # Only the inset interior of the source ring contributes observations.
    inner = poly.buffer(-min(2,poly.minimum_clearance+.85))
    if inner.is_empty:
        return ['zinc',0]
    l,n,r,s = np.int32(np.round(np.array(poly.bounds)-np.tile(origin,2)))
    h,w = images[0].shape[:2]
    l,n,r,s = max(0,l),max(0,n),min(w,r+1),min(h,s+1)
    if r<=l or s<=n:
        return ['zinc',0]
    j,i = np.indices((s-n,r-l))
    x,z = i+l+origin[0], j+n+origin[1]
    mask = sh.contains_xy(inner,x,z)
    panels = [a[n:s,l:r] for a in images]
    bias = [(0,23,7),(0,9,5),(0,0,0)]
    votes = [tone(a[mask],b) if mask.sum()>=15*scale**2 else None
             for a,scale,b in zip(panels,scales,bias)]
    # The two secondary views can confirm a color class, not exact RGB.
    valid = [v for v in votes if v]
    color = Counter(valid).most_common(1)[0][0] if valid else 'zinc'
    source = sum(1<<i for i,c in enumerate(votes) if c==color)
    result = [color,source]
    if not votes[0] or mask.sum()<130:
        return result
    rect = np.asarray(poly.minimum_rotated_rectangle.exterior.coords)[:4]
    vectors = np.roll(rect,-1,axis=0)-rect
    lengths = np.linalg.norm(vectors,axis=1)
    width, depth = max(lengths), min(lengths)
    a = math.atan2(*vectors[np.argmax(lengths)][::-1])
    c,t = math.cos(a),math.sin(a)
    cx,cz = rect.mean(axis=0)
    u,v = (x-cx)*c+(z-cz)*t, (z-cz)*c-(x-cx)*t
    light = panels[0].mean(2)
    # An elongated, nearly rectangular footprint and two consistent
    # brightness planes on either side of a long central ridge.
    if poly.area>.87*width*depth and width>1.28*depth and depth>=8:
        def split(lum):
            sides = [lum[mask&(sign*v>depth*.08)] for sign in (-1,1)]
            if min(map(len,sides))<24:
                return 0
            diff = np.median(sides[0])-np.median(sides[1])
            return abs(diff)/(np.mean([np.std(m) for m in sides])+4)
        cuts = np.array(poly.exterior.coords)[:-1] - [cx,cz]
        cross = cuts@np.array([-t,c])
        if ((cross*np.roll(cross,1)<0).sum()==2 and np.min(abs(cross))>.15
                and split(light)>1.15 and max(split(b.mean(2)) for b in panels[1:])>.66):
            return result+['ridge',round(a,6)]
    # Contrast groups on the orthophoto suggest changes in roof level,
    # rooflights or equipment. Only model contained rectangles.
    mid = np.median(light[mask])
    blurred = nd.uniform_filter(light,3)
    parts = []
    for sign in (1,-1):
        hits = mask & (sign*(blurred-mid)>34)
        labels,count = nd.label(nd.binary_opening(hits,np.ones((2,2))))
        for label,sl in enumerate(nd.find_objects(labels),1):
            group = labels[sl]==label
            size = group.sum()
            if not 11<=size<=min(640,poly.area*.38):
                continue
            A,B = u[sl][group],v[sl][group]
            du,dv = np.ptp(A)+1,np.ptp(B)+1
            if size<du*dv*.44 or min(du,dv)<2.4:
                continue
            X,Z = round(x[sl][group].mean(),1),round(z[sl][group].mean(),1)
            du,dv = round(min(du*.83,23),1),round(min(dv*.83,19),1)
            ring = sh.Polygon([(X+m*du*c-k*dv*t,Z+m*du*t+k*dv*c)
                               for m,k in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]])
            if not inner.contains(ring):
                continue
            typ = 'panel' if sign<0 else 'light' if max(du,dv)>2.6*min(du,dv) else 'room'
            parts.append((int(size),ring,[typ,round(X-shape['x'],1),round(Z-shape['z'],1),du,dv]))
    selected = []
    for _,ring,p in sorted(parts,key=lambda p:-p[0]):
        if not any(ring.intersects(other) for other,_ in selected):
            selected.append((ring,p))
        if len(selected)>=3:
            break
    if selected:
        result.extend([round(a,5),[p for _,p in selected]])
    return result


def inventory():
    # Use the same hall matcher as the renderer and preserve tile row order.
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {hallFor} from './src/campus-sites.js'
import sites from './src/campuses.json' with {type:'json'}
import fs from 'node:fs'
const data={}
console.log(JSON.stringify(sites.map(c=>Object.entries(c.rows).flatMap(([id,list])=>{
 const b=data[id]??=JSON.parse(fs.readFileSync('public/tiles/'+id+'.json')).buildings
 return list.filter(([i])=>!hallFor(c.osm,id,b[i][0])).map(([i])=>[id,i])
}))))
"""]))


@lru_cache(maxsize=4)
def tile(key):
    return json.loads(Path(f'public/tiles/{key}.json').read_bytes())


def greenery(poly, origin, rgb, site, output):
    # The city imagery has a green cast. Require a distinct green excess
    # and spatial variation before interpreting a patch as tree crowns.
    r,g,b = rgb.astype(np.float32).transpose(2,0,1)
    green = (g-r>13)&(g-b>14)&(r<158)&(g<176)&(b<132)
    avg = nd.uniform_filter(g,7)
    rough = nd.uniform_filter(g*g,7)-avg*avg
    canopy = nd.uniform_filter((green&(g<136)).astype('f'),7)
    density = nd.uniform_filter(canopy*(rough>28),11)
    # Use the same world lattice across tile edges. Sample more frequently
    # in contiguous canopy. Open turf alone never produces a tree.
    rng = np.random.default_rng(int(site['osm'].split(',')[0][1:]))
    j,i = np.indices(density[::8,::8].shape)*8
    i = np.minimum(i+rng.integers(1,7,i.shape),density.shape[1]-1)
    j = np.minimum(j+rng.integers(1,7,j.shape),density.shape[0]-1)
    prob = np.clip((density[j,i]-.19)*1.22,0,.88)
    keep = (rng.random(i.shape)<prob)&(canopy[j,i]>.34)
    x,z = i[keep]+origin[0],j[keep]+origin[1]
    interior = poly.buffer(-2)
    keep = sh.contains_xy(interior,x,z)
    x,z = x[keep],z[keep]
    # Compress the land cover to two sets of polygons, keeping courtyards.
    cover = nd.uniform_filter(green.astype('f'),10)[5::10,5::10]
    timber = density[5::10,5::10]>.36
    masks = []
    for sel in (timber,(~timber)&(cover>.48)):
        j,i = np.where(sel)
        X,Z = i*10+origin[0],j*10+origin[1]
        region = sh.coverage_union_all(sh.box(X,Z,X+10,Z+10))
        masks.append(region.simplify(3.7).buffer(0).intersection(poly))

    for key,q in tiles.items():
        ox,oz = q['x'],q['z']
        bounds = sh.box(ox-1000,oz-1000,ox+1000,oz+1000)
        if not poly.intersects(bounds):
            continue
        part = poly.intersection(bounds)
        mask = (x>=ox-1000)&(x<ox+1000)&(z>=oz-1000)&(z<oz+1000)
        pts = sh.points(x[mask]-ox,z[mask]-oz)
        d = tile(key)
        limits = translate(part,-ox,-oz).buffer(10)
        obstacles = []
        left,north,right,south = limits.buffer(180).bounds
        def collect(rows,roads=False):
            for p,v,*_ in rows:
                if len(p)<(2 if roads else 3):
                    continue
                a,b = p[0]
                if not roads and not (left<a<right and north<b<south):
                    continue
                geom = sh.LineString(p) if roads else sh.Polygon(p).buffer(0)
                if geom.intersects(limits):
                    obstacles.append(geom.buffer(v/2+4 if roads else 4,quad_segs=2))
        collect(d['buildings'])
        collect(d['roads'],True)
        collect([(p,0) for p,k,*_ in d['areas'] if k in ('water','swimming_pool','pitch','playground','parking','stadium','sports_centre','fitness_station')])
        if obstacles and len(pts):
            pts = pts[~np.isin(np.arange(len(pts)),sh.STRtree(obstacles).query(pts,predicate='intersects')[0])]
        known = [*d.get('street',[]),*[[a-ox,b-oz] for a,b in site['trees']]]
        if len(pts) and known:
            dist = sh.STRtree(sh.points([v[:2] for v in known]))
            pts = pts[~np.isin(np.arange(len(pts)),dist.query(pts,predicate='dwithin',distance=7)[0])]
        out = output[key]
        out['trees'].extend(sh.get_coordinates(pts).astype(int).tolist())
        for n,m in enumerate(masks):
            local = translate(m.intersection(bounds),-ox,-oz)
            for ring in sh.get_parts(local):
                if ring.geom_type!='Polygon' or ring.area<145:
                    continue
                def coords(path):
                    return np.round(np.asarray(path.coords)[:-1],1).tolist()
                out['cover'].append([coords(ring.exterior),n,*[coords(h) for h in ring.interiors]])


def main(base,other):
    ref = json.loads((other/'views.json').read_text())
    roofs = defaultdict(dict)
    green = defaultdict(lambda:dict(trees=[],cover=[]))
    for idx,(site,rows) in enumerate(zip(sites,inventory(),strict=True),1):
        if site['osm']=='w381046508':
            continue
        k = f'{idx:02}'
        poly,origin,images,scales = survey(site,base/f'seoul{idx}',ref[k],other/k)
        for key,i in rows:
            q = tiles[key]
            p = sh.Polygon(tile(key)['buildings'][i][0]).buffer(0)
            p = translate(p,q['x'],q['z'])
            roofs[key][i] = roof(p,q,origin,images,scales)
        greenery(poly,origin,images[0],site,green)
        print(idx,site['name'],sum(len(v['trees']) for v in green.values()),flush=True)
    for path,data in [('src/campus-roofs.json',roofs),('scripts/campus-green.json',green)]:
        Path(path).write_text(json.dumps(data,separators=(',',':')).replace('},"','},\n"')+'\n')


if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
