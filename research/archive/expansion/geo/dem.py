from common import *
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def sample(lat,lon,ext):
 n=2**14*256
 span=np.arange(-ext,ext+.5,2000/128)
 xs=(.5+(lon+span/X)/360)*n-.5
 ys=(.5-np.arcsinh(np.tan(np.radians(lat-span/Y)))/(2*np.pi))*n-.5
 x0,x1=math.floor(xs.min()/256),math.floor((xs.max()+1)/256)
 y0,y1=math.floor(ys.min()/256),math.floor((ys.max()+1)/256)
 xs-=x0*256;ys-=y0*256
 M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256))
 def fetch(i):
  u,v=i
  path=get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{u}/{v}.png',f'dem-{u}-{v}.png')
  a=np.array(Image.open(path),dtype=float)
  x=(u-x0)*256;y=(v-y0)*256
  M[y:y+256,x:x+256]=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
 with ThreadPoolExecutor(4) as pool:list(pool.map(fetch,[(u,v)for u in range(x0,x1+1)for v in range(y0,y1+1)]))
 h=np.array([np.interp(xs,np.arange(len(row)),row) for row in M])
 h=np.array([np.interp(ys,np.arange(len(row)),row) for row in h.T]).T
 return h.round(1)
if __name__=='__main__':
 h=sample(*origin,3000)
 ref=np.array(json.load(open('../../mangwon-diorama/public/map.json'))['terrain'])
 print('central comparison',np.quantile(abs(h[128:257,128:257]-ref),[.5,.9,1]))
 h[128:257,128:257]=ref
 for k,(x,y) in tiles.items():
  row=128*(1+y);col=128*(1+x); np.save(k,h[row:row+129,col:col+129])
 np.save('gangnam',sample(*centers['gangnam'],1000))
