import requests,math,io,concurrent.futures
from PIL import Image
def tile(lon,lat,z):
 return (lon/360+.5)*2**z,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)*2**(z-1)
def mosaic(z,url,name):
 x,y=tile(126.9035,37.5552,z)
 r=1000/40075017/math.cos(math.radians(37.5552))*2**z
 x0,y0=int(x-r),int(y-r)
 tiles=[(u,v) for u in range(x0,int(x+r)+1) for v in range(y0,int(y+r)+1)]
 a=Image.new('RGB',(int(512*r+2),int(512*r+2)))
 def job(uv):
  u,v=uv
  b=requests.get(url.format(z=z,x=u,y=v),timeout=20)
  if not b.ok: print(b.status_code,b.text[:100]);return
  t=Image.open(io.BytesIO(b.content));a.paste(t,(round((u-x+r)*256),round((v-y+r)*256)))
 with concurrent.futures.ThreadPoolExecutor(5) as ex:list(ex.map(job,tiles))
 a.save(name+'.png')
if __name__=='__main__':
 mosaic(14,'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png','dem')
 mosaic(16,'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','air')
