from pathlib import Path
import json
r=json.load(open('roads2.json'))
s=Path('../data/x1z2/buildings.json')
bs=json.loads(s.read_text());ids=json.load(open('x1z2/metadata.json'))['ids']
for idx,oid,number,title in [(1413,33976213,108,'호텔'),(1414,33976214,108,'백화점'),(1415,33976215,108,'NH금융타워(타워2)'),(2467,34142519,108,'타워1'),(555,33956516,10,'쓰리 아이에프씨동'),(556,33956517,10,'투 아이에프씨동'),(557,33956518,10,'원 아이에프씨동'),(2691,34183370,10,'콘래드 서울동')]:
 assert ids[idx]==oid
 row,=[a for a in r['여의대로 108' if number==108 else '국제금융로 10'] if a[-1]==title]
 bs[idx][1:5]=[row[1],row[4],row[2],row[5]]
for i in (558,559):
 assert ids[i] in (33956519,33956520)
 bs[i][1:5]=[1,'',None,'판매시설']
tmp=s.with_suffix('.tmp');tmp.write_text(json.dumps(bs,separators=(',',':'),ensure_ascii=False));tmp.replace(s)
stats=json.load(open('x1z2/stats.json'))
stats['register']=sum(bool(b[3]) for b in bs)
stats['floors']=sum(bool(b[1]) and not b[3] for b in bs)
stats['manual']=8
Path('x1z2/total.json').write_text(json.dumps(stats))
print(stats)
