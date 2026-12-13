from fetch import center
from pathlib import Path
import json,sys
from shapely import Polygon,box,STRtree
R=box(-1000,-1000,1000,1000)
for k in sys.argv[1:]:
 lat,lon=center(k)
 records=list({(r['type'],r['id']):r for path in Path('../geo').glob(k+'*.json') for r in json.load(open(path))['elements']}.values())
 nodes={n['id']:((n['lon']-lon)*88360,(lat-n['lat'])*111000) for n in records if n['type']=='node'}
 ways=[];parts=[];bids=[]
 for r in records:
  tags=r.get('tags',{})
  if r['type']!='way' or 'building' not in tags or r['nodes'][0]!=r['nodes'][-1] or not tags.get('building:levels','').isdigit() or not 1<=int(tags['building:levels'])<=80:continue
  poly=Polygon([nodes[i] for i in r['nodes']]).buffer(0).intersection(R)
  if poly.area<8:continue
  ways.append(tags);parts.append(poly);bids.append(r['id'])
 tree=STRtree(parts)
 houses=json.load(open('../data/'+k+'/buildings.json'))
 hids=json.load(open(k+'/metadata.json'))['ids'];matches={}
 for i,b in enumerate(houses):
  if b[1]:continue
  poly=Polygon(b[0])
  if any(abs(v)==1000 for pt in b[0] for v in pt):continue
  cand=[(poly.intersection(parts[j]).area/poly.union(parts[j]).area,j) for j in tree.query(poly) if parts[j].contains(poly.centroid) and poly.contains(parts[j].centroid)]
  if not cand:continue
  ratio,j=max(cand)
  if bids[j] in (301605795,557469309):print(k,bids[j],ratio)
  if ratio<.73 and bids[j]!=301605795:continue
  level=int(ways[j]['building:levels'])
  matches[i]=[level,bids[j],round(ratio,3),ways[j].get('name',''),ways[j].get('addr:street','')+' '+ways[j].get('addr:housenumber',''),ways[j].get('start_date','')[:4],ways[j].get('height','')]
 print(k,len(matches),sorted(matches.values(),reverse=True)[:4])
 json.dump(matches,open(k+'/osmfloors.json','w'),ensure_ascii=False)
