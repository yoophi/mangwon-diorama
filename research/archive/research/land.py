from base import *
import shapely as sh
R=box(-1000,-1000,1000,1000)
categories=[('주거','#f3d8a0','residential'),('상업·시장','#e89e95','commercial retail marketplace'),('학교','#b8ace4','school kindergarten'),('공원·녹지','#90bf79','park forest wood grass garden scrub cemetery'),('체육·놀이','#62b5a6','pitch sports_centre swimming_pool recreation_ground playground fitness_station'),('주차장','#a8b3bd','parking'),('공공시설','#89afd7','library police townhall post_office social_facility'),('수면','#6ab7cb','water'),('미분류','#d1cbc1','unknown')]
land=[]
for t,p in W:
 if len(p)<4 or p[0]!=p[-1]:continue
 kind=t.get('landuse') or t.get('leisure') or t.get('natural') or t.get('amenity')
 if t.get('amenity') in ['school','kindergarten']:kind=t['amenity']
 for i,(n,c,keys) in enumerate(categories):
  if kind not in keys.split():continue
  for g in sh.get_parts(Polygon(p).buffer(0).intersection(R)):
   if g.geom_type=='Polygon' and g.area>10:
    land.append([i,[[round(x,1),round(z,1)] for x,z in g.exterior.coords],round(g.area)])
D=json.load(open('../mangwon/dist/map.json'))
land.append([7,D['water'],int(Polygon(D['water']).area)])
print(collections.Counter(categories[i][0] for i,p,a in land))
json.dump(dict(classes=[[k,c] for k,c,_ in categories],polygons=[[i,p] for i,p,_ in sorted(land,key=lambda q:-q[2])]),open('../mangwon/dist/land.json','w'),ensure_ascii=False,separators=(',',':'))
