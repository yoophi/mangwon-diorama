from rings import *
import shapely as sh, time
from shapely.ops import polygonize
geo=root.parent/'geo'
def read(i):
 paths=[geo/(i+'.json')] if (geo/(i+'.json')).exists() else [geo/(i+'-'+str(n)+'.json') for n in range(4)]
 D={}
 for p in paths:
  for a in json.load(open(p))['elements']:D[a['type'],a['id']]=a
 return D
def position(D,e):
 if e['type']=='node':return e['lon'],e['lat']
 if e['type']=='relation':
  parts=[D.get(('way',m['ref'])) for m in e['members'] if m['type']=='way' and m.get('role')=='outer']
 else:parts=[e]
 polys=[]; lines=[]
 for part in parts:
  if not part:continue
  pts=[D.get(('node',n)) for n in part['nodes']]
  if None in pts or len(pts)<2:continue
  if pts[0]!=pts[-1]:
   lines.append(sh.LineString([(q['lon'],q['lat']) for q in pts]))
   continue
  if len(pts)<4:continue
  poly=sh.Polygon([(q['lon'],q['lat']) for q in pts]).buffer(0)
  if not poly.is_empty:polys.append(poly)
 if lines:polys.extend(polygonize(lines))
 if not polys:return None
 return max(polys,key=lambda p:p.area).representative_point().coords[0]
def scan(i):
 D=read(i)
 out={};roads=set()
 for (ty,id),e in D.items():
  t=e.get('tags',{})
  n=t.get('name','').strip()
  if not n or t.get('public_transport') or t.get('railway')=='stop' or t.get('amenity')=='bicycle_rental':continue
  if t.get('highway') in ['trunk','motorway','primary','secondary','tertiary']:roads.add(n)
  if t.get('highway'):continue
  if not(t.get('building') in ('gatehouse','city_gate') or t.get('amenity') in ['museum','theatre','library','marketplace','university','arts_centre','townhall','community_centre'] or t.get('leisure') in ['stadium','park','sports_centre','nature_reserve','garden'] or t.get('tourism') in ['museum','gallery','attraction','viewpoint'] or 'historic' in t or any(x in n for x in ['미술관','타워','유적','전망대','대학교','문화회관','목장','사찰','성당','체육관'])):continue
  pos=position(D,e)
  if not pos:continue
  loc=locate(*pos)
  if not loc or loc[0]!=i:continue
  if n in out and ty=='node':continue
  tag={k:v for k,v in t.items() if k in ['amenity','leisure','tourism','historic','building','addr:street','addr:housenumber']}
  out[n]=[ty,id,*loc[1:],tag]
 target=root/'inventory';target.mkdir(exist_ok=True)
 (target/(i+'.json')).write_text(json.dumps(dict(pois=out,roads=sorted(roads)),ensure_ascii=False))
 print(i,len(D),len(out),len(roads),flush=True)
if __name__=='__main__':
 todo=set(sys.argv[1:] or blocks)
 while todo:
  for i in list(todo):
   try:scan(i)
   except (FileNotFoundError,json.decoder.JSONDecodeError):continue
   todo.remove(i)
  if todo:time.sleep(5)
