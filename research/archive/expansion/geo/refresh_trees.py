from finish_outer import *
for k in outer:
 p=Path('../data')/k;t=p/'base.json';b=p/'buildings.json'
 if not t.exists() or b.stat().st_mtime<=t.stat().st_mtime:continue
 d=read(k,'base');candidates=staged(k,'base')['trees']
 tree=sh.STRtree([sh.Polygon(b[0])for b in read(k,'buildings')])
 bad=set(tree.query(sh.points(candidates),predicate='dwithin',distance=2.7)[0]) if candidates else set()
 d['trees']=[p for i,p in enumerate(candidates)if i not in bad]
 put(k,'base',d)
 print(k,len(bad))
