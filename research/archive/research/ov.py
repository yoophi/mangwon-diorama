from base import *
from shapely import wkb,affinity
import pickle
O=pickle.load(open('ov.pkl','rb'))
def proj(g):
 return affinity.affine_transform(wkb.loads(g),[88360,0,0,-111000,-126.9035*88360,37.5552*111000])
if __name__=='__main__':
 print(collections.Counter((s,h!=None,f!=None) for _,h,f,s in O))
 a=Image.open('air.png').resize((800,800));d=ImageDraw.Draw(a)
 for g,h,f,s in O:
  p=proj(g)
  if p.geom_type=='Polygon':d.line([((x+1000)*.4,(z+1000)*.4) for x,z in p.exterior.coords], '#ffcc66' if 'OpenStreet' in s else '#00ffff')
 a.save('ov.png')
