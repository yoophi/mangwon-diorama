import json
from pathlib import Path
from collections import Counter
from bulk import ring
t=Counter();high=[]
for k in ['c','nw','n','ne','w','e','sw','s','se']+[tile for j in range(2,13)for tile in ring(j)]:
 bs=json.load(open('../../mangwon-diorama/public/map.json'))['buildings'] if k=='c' else json.load(open('../data/'+k+'/buildings.json'))
 t.update(cells=1,all=len(bs),register=sum(bool(b[3]) for b in bs),floors=sum(bool(b[1])and not b[3] for b in bs),unknown=sum(not b[1] for b in bs))
 high.extend((k,i,b[1])for i,b in enumerate(bs) if b[1]>=60)
print(t,high)
assert t==Counter(cells=304,all=716468,register=258337,floors=301813,unknown=156318)
assert len(high)==8
