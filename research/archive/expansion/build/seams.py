import json
c=json.load(open('../../mangwon-diorama/public/map.json'))['buildings']
def crossings(bs,axis,side):
 rows=[]
 for b in bs:
  p=b[0]
  for a,v in zip(p,p[1:]+p[:1]):
   if a[axis]==v[axis]==1000*side:
    rows.append((min(a[1-axis],v[1-axis]),max(a[1-axis],v[1-axis]),b[1:4]))
 return sorted(rows)
for k,axis,side in [('w',0,-1),('n',1,-1),('e',0,1),('s',1,1)]:
 other=json.load(open(f'../data/{k}/buildings.json'))
 orig=crossings(c,axis,side);adj=crossings(other,axis,-side);n=0;diff=0
 for a,b,meta in orig:
  matches=[z for x,y,z in adj if min(b,y)>max(a,x)]
  if matches:
   n+=1
   if meta not in matches:
    diff+=1;print('diff',k,a,b,meta,matches)
 print(k,len(orig),len(adj),n,diff)
