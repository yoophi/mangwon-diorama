import json,collections,math
from openpyxl import load_workbook
f=load_workbook('street.xlsx',read_only=True);trees={}
for g in ['마포구','서울시설공단','중부공원여가센터']:
 for _,n,s,a,b,lon,lat,*_ in f[g].iter_rows(min_row=4,values_only=True):
  try:x,z=round((float(lon)-126.9035)*88360,2),round((37.5552-float(lat))*111000,2)
  except:continue
  if abs(x)<1000 and abs(z)<1000 and s:trees[x,z]=[x,z,s,n or '']
print(len(trees),collections.Counter(t[2] for t in trees.values()))
print([t for t in trees.values() if math.dist(t[:2],[585,-85])<48])
json.dump(list(trees.values()),open('../mangwon/dist/trees.json','w'),ensure_ascii=False,separators=(',',':'))
