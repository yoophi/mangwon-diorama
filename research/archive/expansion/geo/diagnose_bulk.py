from audit_bulk import *
for r in range(4,13):
 for k,j,axis,side,delta,dw,a,b in json.load(open(f'audit{r}.json'))['errors']:
  if not dw:continue
  print(r,k,j,axis,dw)
  for q,s in [(k,side),(j,-side)]:
   x,z=coord(q)
   raw=pickle.load(open('bins/'+q+'.pickle','rb'))[1]
   R=box(2000*x-1000,2000*z-1000,2000*x+1000,2000*z+1000)
   for poly,tag,n in raw:
    if tag not in ['water','riverbank','reservoir'] or not poly.intersects(R):continue
    w=affinity.translate(poly.intersection(R),-2000*x,-2000*z); y=wet(w,axis,s)
    if y.length:print(q,n,round(w.area),round(y.length,1),str(y)[:260])
   print('done',q,str(wet(inspect(q)[2],axis,s))[:300])
