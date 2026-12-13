from outer import *
from dem import sample
from fix import clean,read,ref
import numpy as np
def get_height():
 h=clean(sample(*origin,2000*radius+1000))
 for k,(x,z) in allkeys.items():
  if k in outer:continue
  row=128*(z+radius);col=128*(x+radius)
  h[row:row+129,col:col+129]=ref['terrain'] if k=='c' else read(k,'base')['terrain']
 return h
if __name__=='__main__':
 h=get_height()
 print(h.shape,h.min(),h.max())
 for k,(x,z) in outer.items():
  row=128*(z+radius);col=128*(x+radius)
  np.save(k,h[row:row+129,col:col+129])
