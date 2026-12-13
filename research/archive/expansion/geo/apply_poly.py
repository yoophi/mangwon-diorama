from bulk_patch import *
for p in sorted(Path('patch').glob('x*z*')):
 k=p.name
 d=json.load(open(p/'base.json'));l=json.load(open(p/'land.json'))
 old=read(k,'base');oldland=read(k,'land')
 assert old['roads']==d['roads']
 if (Path('../data')/k/'buildings.json').exists():protect(d,k)
 print(k,len(l['polygons'])-len(oldland['polygons']),[t for t in d if d[t]!=old[t]],len(d['trees'])-len(old['trees']))
 if '--apply' in sys.argv:
  if d!=old:save(k,d)
  if l!=oldland:
   target=Path('../data')/k
   backup=Path('unpatched')/k;backup.mkdir(exist_ok=True,parents=True)
   if not (backup/'land.json').exists():copy2(target/'land.json',backup/'land.json')
   put(target,'land',l)
