from fix import *
from shapely.geometry import LineString,box
import shapely as sh
def seam():
 D=json.load(open('../../research/osm.json'))['elements']
 N={v['id']:(round((v['lon']-126.9035)*88360,2),round((37.5552-v['lat'])*111000,2)) for v in D if v['type']=='node'}
 for k,id in [('n',408408855),('w',474186256)]:
  d=read(k,'base');x,z=tiles[k];x*=2000;z*=2000
  way=next(v for v in D if v['type']=='way' and v['id']==id)
  line=LineString([N[j] for j in way['nodes']]).intersection(box(x-1000,z-1000,x+1000,z+1000))
  for q in sh.get_parts(line):
   pts=[[round(a-x,1),round(b-z,1)]for a,b in q.simplify(.35).coords]
   row=[pts,4,'',False,'pedestrian']
   if row not in d['roads']:d['roads'].append(row)
  put(k,'base',d)
if __name__=='__main__':seam()
