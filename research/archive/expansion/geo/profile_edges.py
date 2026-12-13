import sys,math
sys.argv.append('--edges')
exec(open('verify_outer.py').read().split('assert not errors')[0])
for k,j,miss,wd in errors:
 axis=int(allkeys[k][0]==allkeys[j][0])
 for p in miss:
  for q,side in [(k,1000),(j,-1000)]:
   x,z=(side,p) if not axis else (p,side)
   ends=sorted([(math.hypot(x-u,z-v),u,v,t) for path,*t in base[q]['roads'] for u,v in [path[0],path[-1]]])[:2]
   print(k,j,p,q,ends)
