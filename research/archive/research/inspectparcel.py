from parcels import *
from shapely.geometry import shape
shops=json.load(open('../mangwon/dist/places.json'))
nums=['414-24','394-86','423-15','338-64','420-15','399-36','415-34','400-18','404-25','415-30','422-19']
if __name__=='__main__':
 cnt=collections.Counter()
 for row in s.iterShapeRecords():
  n=row.record[1].strip()
  if n and row.record[0].startswith('11440123'):
   cnt[n[-1]]+=1
   if n[:-1].strip() in nums:
    sh=shape(row.shape.__geo_interface__);o=shops[nums.index(n[:-1].strip())]
    print(n,round(sh.centroid.x,2),round(sh.centroid.y,2),round(sh.centroid.x-o['x'],1),round(sh.centroid.y+o['z'],1))
 print(cnt)
