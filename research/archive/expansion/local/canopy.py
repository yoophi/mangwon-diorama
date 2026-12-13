from local import *
import shapely as sh, time
def make(i):
 path=data/i
 street=json.load(open(path/'trees.json'))
 b=json.load(open(path/'buildings.json'))
 g=sh.STRtree([sh.Polygon(p).buffer(0) for p,*_ in b])
 if not len(g):raise ValueError(i)
 limits={}
 for j,row in enumerate(street):
  q=sh.Point(*row[:2]);gap=float(q.distance(g.geometries[g.nearest(q)]))
  if gap<6:limits[str(j)]=round(max(0,gap-.2),2)
 save(i,'canopy',limits)
 print(i,'trees',len(street),'buildings',len(b),'caps',len(limits),'hide',sum(v<.6 for v in limits.values()),flush=True)
if __name__=='__main__':
 todo=set(sys.argv[1:] or blocks.keys())
 while todo:
  for i in list(todo):
   if (data/i/'buildings.json').is_file():
    try:make(i)
    except json.decoder.JSONDecodeError:continue
    todo.remove(i)
  if todo:time.sleep(5)
