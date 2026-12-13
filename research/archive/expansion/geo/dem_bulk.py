from dem import *
from fix import clean,read,ref
from common import tiles
import os
locations={v:k for k,v in tiles.items()}
locations[0,0]='c'
def key(x,z):return locations.get((x,z),f'x{x}z{z}')
def run():
 # Tile envelope x=-13000..25000, z=-17000..15000. Slight padding for filters.
 grid=clean(sample(origin[0]+1000/Y,origin[1]+6000/X,19000))
 def part(x,z):
  start=(z+8)*128+192
  return grid[start:start+129,(x+6)*128:(x+7)*128+1]
 # Already published samples on shared edges remain exact.
 for z in range(-3,4):
  for x in range(-3,4):
   k=key(x,z)
   part(x,z)[:]=ref['terrain'] if k=='c' else read(k,'base')['terrain']
 for z in range(-8,8):
  for x in range(-6,13):
   if max(abs(x),abs(z))<=3:continue
   k=key(x,z)
   h=part(x,z)
   assert h.shape==(129,129) and np.isfinite(h).all()
   np.save(k+'-tmp',h);os.replace(k+'-tmp.npy',k+'.npy')
 print('DEM',grid.shape,grid.min(),grid.max())
if __name__=='__main__':run()
