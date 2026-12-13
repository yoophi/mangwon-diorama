from audit_bulk import *
from outer import files
def rawlines(k,axis,side,values):
 x,z=coord(k)
 zone=box(-1000,-1000,1000,1000)
 bound=LineString([((side,i) if not axis else (i,side))for i in [-1000,1000]])
 for f in files(k):
  d=json.load(open(f))['elements']
  nodes={v['id']:(round((v['lon']-origin[1])*X,3)-x*2000,round((origin[0]-v['lat'])*Y,3)-z*2000)for v in d if v['type']=='node'}
  for v in d:
   if v['type']!='way' or not v.get('tags',{}).get('highway'):continue
   pts=[nodes[t] for t in v['nodes']]
   if v['tags'].get('oneway')=='-1':pts.reverse()
   if min(q[axis]for q in pts)>side or max(q[axis]for q in pts)<side:continue
   l=LineString(pts)
   for p in sh.get_parts(l.intersection(bound)):
    if p.is_empty or p.geom_type!='Point':continue
    c=p.coords[0][1-axis]
    if not any(abs(c-j)<6 for j in values):continue
    print(k,v['id'],round(c,2),v['tags']['highway'],v['tags'].get('name',''),round(l.intersection(zone).length,3),[(round(u,1),round(w,1))for u,w in pts if math.dist((u,w),p.coords[0])<9])
if __name__=='__main__':
 for k,j,axis,side,delta,dw,a,b in json.load(open('audit4.json'))['errors']:rawlines(j,axis,-side,a+b)
