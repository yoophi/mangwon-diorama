from audit_bulk import *
def allpoly(p):
 for a in sh.get_parts(p):
  if a.geom_type=='Polygon' and a.area>0:
   if not len(a.interiors):yield a
   else:
    x,z=a.interiors[0].coords[0]
    Z=Polygon(a.interiors[0]).representative_point().y
    for b in ops.split(a,LineString([(-50000,Z),(50000,Z)])).geoms:yield from allpoly(b)
def scan(k):
 x,z=coord(k);x*=2000;z*=2000
 raw=pickle.load(open('bins/'+k+'.pickle','rb'))[1]
 R=box(x-1000,z-1000,x+1000,z+1000)
 failed=[]
 def points(seq):
  result=[]
  for u,v in seq:
   p=[round(n,3) if 999.95<abs(n)<1000 else round(n,1) for n in (u-x,v-z)]
   if not result or p!=result[-1]:result.append(p)
  return result
 for poly,tag,n in raw:
  if not poly.intersects(R):continue
  for q in allpoly(poly.intersection(R)):
   if q.area<5 and use[tag]!=7:continue
   p=points(q.simplify(.35).exterior.coords)
   if len(p)<4 or not Polygon(p).is_valid:p=points(q.exterior.coords)
   if len(p)<4 or not Polygon(p).is_valid or q.area<=.3:failed.append((q,tag,n))
 return failed
if __name__=='__main__':
 for r in range(4,13):
  for k in blocks(r):
   failed=scan(k)
   if failed:print(k,[(round(q.area,3),tag,n)for q,tag,n in failed],flush=True)
