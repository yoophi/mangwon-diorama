import csv,json,collections
from pathlib import Path
data=list(csv.reader(open('codes.csv',encoding='utf-8-sig')))
dongs={(r[1]+' '+r[2],r[3]):r[0] for r in data if r[1]=='서울특별시' and r[2] in {'관악구','서초구'}}
roads=collections.defaultdict(list)
regs=collections.defaultdict(list)
with open('../../research/22424.csv',encoding='cp949',errors='replace') as f:
 for r in csv.reader(f):
  if len(r)<60 or (r[1],r[2]) not in dongs or r[18]!='주건축물': continue
  pnu=dongs[(r[1],r[2])]+('2' if r[3]=='산' else '1')+r[4]+r[5]
  regs[pnu].append([int(r[34] or 0),float(r[36] or 0),r[52][:4],r[25],r[27],float(r[22] or 0),float(r[20] or 0),r[17]])
  if r[9] and r[12] and r[13] in ('','0'):roads[r[9]+' '+r[12]].append([pnu]+regs[pnu][-1])
print(len(regs),sum(len(v) for v in regs.values()))
json.dump(roads,open('roads3extra.json','w'),ensure_ascii=False)
json.dump(regs,open('regs3extra.json','w'),ensure_ascii=False)
