"""Extract named locations for the atlas once, with direct OSM feature references.
Use only named, active-tagged physical features. Do not infer a shop from a name.
"""
from regional import *
import osmium as osm
import shapely as sh
import unicodedata
from collections import defaultdict
landmarks={
 'tourism':{'museum':9,'attraction':8,'gallery':6,'viewpoint':5,'zoo':9,'aquarium':9,'theme_park':8,'artwork':2},
 'historic':{'castle':9,'city_gate':9,'archaeological_site':8,'monument':7,'memorial':4,'fort':8,'building':6,'ruins':5,'tomb':6,'shrine':7},
 'leisure':{'stadium':9,'garden':7,'park':6,'nature_reserve':7,'marina':5,'sports_centre':3},
 'amenity':{'marketplace':8,'theatre':6,'arts_centre':7,'university':8,'college':6,'townhall':5,'library':5,'community_centre':4,'bus_station':5,'ferry_terminal':6,'hospital':3,'place_of_worship':2},
 'natural':{'peak':7,'spring':3,'beach':5,'island':5,'cave_entrance':6},
 'place':{'town':3,'island':6,'square':6,'neighbourhood':2,'village':3,'suburb':2},
 'railway':{'station':7},
 'man_made':{'lighthouse':6},
 'building':{'museum':7,'stadium':8,'university':3,'train_station':6,'gatehouse':5},
}
commerce={
 'shop':{'bakery':'빵집','confectionery':'과자점','pastry':'디저트','coffee':'커피 전문점','second_hand':'중고 매장','books':'서점','photo_booth':'사진 부스'},
 'amenity':{'restaurant':'음식점','cafe':'카페','photo_booth':'사진 부스','ice_cream':'아이스크림'},
}
def normalize(text):
 return ''.join(c.lower() for c in unicodedata.normalize('NFKC',text) if c.isalnum())
def clean(s):return ' '.join((s or '').split())
def classify(t,n):
 if t.get('disused')=='yes' or t.get('abandoned')=='yes' or t.get('demolished')=='yes' or t.get('construction') or t.get('end_date') or t.get('access') in ('private','no','military') or t.get('military') or t.get('building') in ('construction','ruins') or t.get('amenity') in ('parking','bicycle_rental') or t.get('highway') or t.get('public_transport') in ('platform','stop_position') or t.get('railway') in ('stop','subway_entrance','platform'):return
 if not 2<=len(n)<=42 or not re.search('[가-힣A-Za-z]',n) or re.search(r'[<>]|폐업|폐점|철거|예정|공사중|건립중|임시휴|공사 중|폐쇄|철거|정류장|주차장|정문|후문|예비군|방공호|근린생활시설|[0-9]번 출구|대피소|참호|군부대',n):return
 if n in {'놀이터','구립도서관','전망대','체육관','학교','공원','쉼터','도서관','무명','주민센터','새마을문고','대학교','대학원','지도','기념비','화장실','가게','상점','카페','빵집','베이커리','커피','아이스크림','김밥','분식','서점','음식점','편의점','동네공원','수영장','작은도서관','안내소','약수터','운동장','역사','근린공원','어린이공원','마을회관','마을마당','시장','사찰','초등학교','강당','약국','사진관','중앙도서관','성당','교회','버스정류장','test','Test'}:return
 if 'shop' in t or t.get('amenity') in commerce['amenity']:
  kind=next((d[t[k]] for k,d in commerce.items() if t.get(k) in d),None)
  if t.get('shop')=='clothes' and t.get('second_hand')=='only':kind='중고 의류'
  if not kind:return
  return kind,1
 scores=[options[t[k]] for k,options in landmarks.items() if t.get(k) in options]
 if not scores:return
 if t.get('amenity')=='place_of_worship' and t.get('religion')!='buddhist' and not t.get('historic'):return
 if t.get('railway')=='station' and t.get('station') in ('light_rail','subway') and ('역' not in n):return
 if re.search(r'^[0-9]+동|어린이집|외래센터|대학병원.*관$|정자$|아파트.*놀이터|배드민턴|경로당|아파트 단지|독서실|휘트니스|피트니스|태권도장|약수터|기숙사|주상복합|지하보도|체력단련|연습장|피트니스|스크린골프|요양병원|타운하우스|이발소|지점$|경비실|경비초소',n):return
 quality=max(scores)
 if t.get('wikidata') or t.get('wikipedia'):quality+=2
 if t.get('heritage'):quality+=1
 if re.search('어린이공원|쌈지공원|마을마당|작은도서관|소공원|예배당|어린이 놀이터|문고|교회|마을회관',n):quality-=2
 if quality<=0:return
 return '주요 명소',quality
def index(pbf):
 output=defaultdict(list);road=defaultdict(set);by_kind=Counter()
 decoder=osm.geom.WKBFactory()
 src=osm.FileProcessor(pbf).with_locations('sparse_mem_array').with_areas(osm.filter.KeyFilter('name','name:ko')).with_filter(osm.filter.KeyFilter('name','name:ko'))
 nread=0;skipped=Counter()
 for obj in src:
  nread+=1
  if nread%150000==0:print(nread,'named',sum(by_kind.values()),flush=True)
  if obj.is_relation():continue
  t=dict(obj.tags);n=clean(t.get('name:ko') or t.get('name'))
  if obj.is_way():
   if t.get('highway') in ('primary','secondary','trunk','tertiary','motorway') and n:
    for q in obj.nodes:
     if not q.location.valid():continue
     loc=locate(q.lon,q.lat)
     if loc:road[loc[0]].add(n)
   continue
  cls=classify(t,n)
  if not cls:continue
  kind,priority=cls
  addr='';street=clean(t.get('addr:street'));number=clean(t.get('addr:housenumber'))
  if street and number and re.fullmatch(r'[0-9]+(?:-[0-9]+)?',number) and re.search('(?:로|길|가)$',street) and not re.search('[<>;]',street):addr=street+' '+number
  if kind!='주요 명소' and not addr:continue
  try:
   if obj.is_node():
    if not obj.location.valid():continue
    ty='node';oid=obj.id;loc=locate(obj.location.lon,obj.location.lat);area=0
   elif obj.is_area():
    ty='way' if obj.from_way() else 'relation';oid=obj.orig_id()
    g=sh.from_wkb(decoder.create_multipolygon(obj))
    if g.is_empty or not g.is_valid:skipped['invalid-area']+=1;continue
    shape=max(g.geoms,key=lambda part:part.area)
    point=shape.representative_point()
    area=round(shape.area*88360*111000)
    loc=locate(point.x,point.y)
   else:continue
  except (RuntimeError,ValueError,sh.GEOSException):
   skipped['invalid-geometry']+=1;continue
  if not loc:continue
  i,x,z=loc
  # Reject a polygon label if rounding would move the point outside the polygon.
  if ty!='node':
   dx,dz=REGIONS[i]
   if not shape.covers(sh.Point(126.9035+(dx*2000+x)/88360,37.5552-(dz*2000+z)/111000)):continue
  tag=next((t[k] for k in ('historic','tourism','amenity','natural','leisure','place','shop','railway','man_made','building') if k in t),'')
  day=str(obj.timestamp.date())
  output[i].append([priority,n,x,z,kind,addr,ty,oid,day,tag,area])
  by_kind[kind]+=1
 print('available',dict(by_kind),'skipped',dict(skipped),flush=True)
 for i in REGIONS:write(workspace/(i+'.inventory.json'),dict(pois=output[i],roads=sorted(road[i])))
 write(workspace/'inventory.meta.json',dict(by_kind=by_kind,skipped=skipped,source=pbf.name,size=pbf.stat().st_size))
if __name__=='__main__':
 from pathlib import Path
 index(Path(sys.argv[1]) if sys.argv[1:] else root.parent/'geo'/'seoul.osm.pbf')
