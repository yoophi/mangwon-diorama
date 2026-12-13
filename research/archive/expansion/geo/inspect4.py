from audit_bulk import *
for k,j,axis,side,delta,dw,a,b in json.load(open('audit4.json'))['errors']:
 for q,s,targets in [(k,side,a),(j,-side,b)]:
  d=read(q,'base')
  print(q,targets)
  for p,*t in d['roads']:
   for pt in [p[0],p[-1]]:
    if pt[axis]==s and pt[1-axis] in targets:print(pt,t,'n',len(p),p[:2],p[-2:])
  if not targets and a:
   for v in a:
    print('nearest',v,sorted((math.hypot(p[axis]-s,p[1-axis]-v),p,t)for path,*t in d['roads']for p in [path[0],path[-1]])[:1])
