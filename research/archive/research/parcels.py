import zipfile,shapefile,io,pyproj
from base import *
z=zipfile.ZipFile('mapo.zip')
def layer(ext):return io.BytesIO(z.read(next(n for n in z.namelist() if n.endswith('LP_PA_CBND.'+ext))))
s=shapefile.Reader(shp=layer('shp'),shx=layer('shx'),dbf=layer('dbf'),encoding="utf8",encodingErrors='replace')
if __name__=='__main__':
 print(len(s),s.bbox,s.fields);print(s.record(0))
 for code in [5174,5179,5181,5186,2097,5178]:
  t=pyproj.Transformer.from_crs(4326,code,always_xy=True)
  print(code,t.transform(126.9035,37.5552))
