import json,math,collections,random
from shapely.geometry import *
from shapely import ops
from PIL import Image,ImageDraw
D=json.load(open('osm.json'))['elements']
N={v['id']:(round((v['lon']-126.9035)*88360,2),round((37.5552-v['lat'])*111000,2)) for v in D if v['type']=='node'}
W=[(v.get('tags',{}),[N[i] for i in v['nodes'] if i in N]) for v in D if v['type']=='way']
if __name__=='__main__':
 a=Image.new('RGB',(1000,1000),'#fff');d=ImageDraw.Draw(a)
 for t,p in W:
  n=t.get('name','');h=t.get('highway','')
  if len(p)<2:continue
  if t.get('natural')=='water' or n=='한강' or t.get('waterway') or t.get('water') or (n=='망원시장') or (h and LineString(p).distance(Point(585,-90))<30) or ('포은로6길'==n):print(n,h,t.get('natural'),t.get('waterway'),t.get('lanes'),t.get('oneway'), p[:2],p[-1],len(p))
  p=[((x+1000)/2,(y+1000)/2) for x,y in p]
  if t.get('building'):d.polygon(p,'#918c88')
  if t.get('leisure') or t.get('landuse') in ['grass','forest']:d.polygon(p,'#98c784')
  if h:d.line(p,'#cc5533' if h in ['motorway','primary','secondary','trunk','tertiary'] else '#ccbbc0',3 if h in ['motorway','primary','secondary','trunk','tertiary'] else 1)
  if t.get('natural')=='water' or n=='한강':d.line(p,'blue',3)
 a.save('map.png')
