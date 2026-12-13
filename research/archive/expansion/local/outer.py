import local,math
from local import *
grid={f'x{dx}z{dz}':(dx,dz) for dz in range(-2,3) for dx in range(-2,3) if max(abs(dx),abs(dz))==2}
blocks={i:(37.5552-dz*2000/111000,126.9035+dx*2000/88360) for i,(dx,dz) in grid.items()}
def locate(lon,lat):
 try:x,z=round((float(lon)-126.9035)*88360,2),round((37.5552-float(lat))*111000,2)
 except (ValueError,TypeError):return
 if not (-5000<=x<5000 and -5000<=z<5000):return
 dx,dz=math.floor((x+1000)/2000),math.floor((z+1000)/2000)
 if max(abs(dx),abs(dz))!=2:return
 return f'x{dx}z{dz}',round(x-2000*dx,2),round(z-2000*dz,2)
if __name__=='__main__':
 local.blocks=blocks;local.locate=locate
 street()
