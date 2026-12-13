from finish_outer import *
from shapely.geometry import LineString,box
def source(k,way):
 dx,dz=allkeys[k]
 for f in files(k):
  data=json.load(open(f))['elements']
  wayraw=next((v for v in data if v['type']=='way' and v['id']==way),None)
  if wayraw:
   nod={v['id']:[round((v['lon']-origin[1])*X-dx*2000,5),round((origin[0]-v['lat'])*Y-dz*2000,5)]for v in data if v['type']=='node'}
   return [nod[i] for i in wayraw['nodes']]
 raise KeyError(way)
def output(k,d):
 p=Path('join3')/k
 p.mkdir(exist_ok=True,parents=True)
 (p/'base.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
def patch():
 k='x2z0'
 d=read(k,'base')
 junction=source(k,902562066)[0]
 assert junction==source(k,902562063)[-2]
 for path,*_ in d['roads']:
  if path[0]==[1000,385.5]:path[0]=junction
  if path[0]==[1000,385.6] and path[1]!=junction:path.insert(1,junction)
 output(k,d)
 for k,wid,w,hw in [('x2z1',310314256,1.7,'footway'),('x0z2',277501105,4.1,'living_street')]:
  d=read(k,'base')
  line=LineString(source(k,wid)).intersection(box(-1000,-1000,1000,1000))
  p=[[round(x,1),round(z,1)]for x,z in line.coords]
  segment=[p,w,'',False,hw]
  print(k,wid,line.length,segment)
  if segment not in d['roads']:d['roads'].append(segment)
  output(k,d)
 for k,j,axis in [('x2z0','x3z0',0),('x2z1','x3z1',0),('x0z2','x0z3',1)]:
  def edges(d,side):
   return {point[1-axis] for p,*_ in d['roads'] for point in [p[0],p[-1]]if point[axis]==side}
  left=edges(json.load(open(Path('join3')/k/'base.json')),1000)
  right=edges(read(j,'base'),-1000)
  assert left==right,(k,left^right)
  print('ok',k,j,len(left))
if __name__=='__main__':patch()
