from fetch import *
import collections
for block in ('gangnam','nw','n','w','s','se','sw','ne','e'):
 lat,lon=center(block)
 rows=[f for path in Path(block).glob('*.gz') for f in json.load(gzip.open(path))]
 blanks=collections.Counter()
 print(block)
 for f in rows:
  r=f['attributes']
  n=int(float((r['DBJSFLOOR'] or '').strip() or 0))
  if n<1:blanks[(r['DBJSFLOOR'],(r['DBJYDCD'] or '').strip())]+=1
  name=(r['BLDG_NAME'] or '').strip()
  if not f.get('geometry'):continue
  rings=f['geometry']['rings']
  area=r.get('SHAPE.AREA',0)
  if (area>=2000 and not n) or abs(rings[0][0][0]-lon)*88360>1250 or '지하' in name or name.endswith('역') or (not n and '주차' in name):
   print(r['ADDRESS'],name,round(area),n,r['DBJYDCD'],len(rings),round((rings[0][0][0]-lon)*88360),round((lat-rings[0][0][1])*111000))
 print('blanks',blanks.most_common(4))
