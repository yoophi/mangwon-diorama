from comparedata import *
from pathlib import Path
dest=Path('../mangwon/dist')
D=d
street=json.load(open(dest/'trees.json'))
def save(name,obj):json.dump(obj,open(dest/(name+'.json'),'w'),ensure_ascii=False,separators=(',',':'))
if len(D['buildings'])==5812:
 assert D['buildings'][4481][4]=='자동차관련시설'
 D['buildings'][4480][1:]=[1,'철근콘크리트구조',3.8,'자동차관련시설']
 D['buildings'][4061][1:]=[3,'철근콘크리트구조',10.5,'운동시설','망원나들목체육관']
 deck=D['buildings'].pop(4481)[0]
 save('deck',deck)
 shops=json.load(open(dest/'places.json'))
 for s in shops:
  if s['index']>4481:s['index']-=1
 save('places',shops)
tree=sh.STRtree([Polygon(p).buffer(0) for p,*_ in D['buildings']])
def clearance(row):
 q=Point(*row[:2]);return float(q.distance(tree.geometries[tree.nearest(q)]))
D['trees']=[r for r in D['trees'] if clearance(r)>4.8 and Polygon(json.load(open(dest/'deck.json'))).distance(Point(*r[:2]))>2.5]
print('simulated',len(D['trees']))
caps={str(i):round(max(0,clearance(t)-.2),2) for i,t in enumerate(street) if clearance(t)<6}
print(len(caps),sum(v<.6 for v in caps.values()))
save('map',D);save('canopy',caps)
