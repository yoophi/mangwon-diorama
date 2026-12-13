from city import *
bylot=collections.defaultdict(set)
for pnu,g,b in zip(A,P,B):
 for j in tree.query(g.representative_point(),predicate='within'):
  if pnus[j]!=pnu or category[j]!='대':continue
  use={'단독주택':0,'공동주택':0,'제1종근린생활시설':9,'제2종근린생활시설':9,'판매시설':1}.get(b[4])
  bylot[int(j)].add(use)
uses={i:next(iter(vals)) for i,vals in bylot.items() if len(vals)==1 and None not in vals}
print(collections.Counter(uses.values()))
L=json.load(open(S/'land.json'))
L['classes']=L['classes'][:9]+[['근린생활','#dbb590']]
L['lots']=uses
save('land',L)
