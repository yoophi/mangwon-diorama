import csv,json,collections
dong={'망원동':'123','성산동':'125','합정동':'122','서교동':'120','상암동':'127'}
regs=collections.defaultdict(list)
with open('22424.csv',encoding='cp949',errors='replace') as f:
 for r in csv.reader(f):
  if len(r)<60 or '마포구' not in r[1] or r[2] not in dong or r[18]!='주건축물':continue
  pnu='11440'+dong[r[2]]+'00'+('2' if r[3]=='산' else '1')+r[4]+r[5]
  regs[pnu].append([int(r[34] or 0),float(r[36] or 0),r[52][:4],r[25],r[27],float(r[22] or 0),float(r[20] or 0)])
print(len(regs),sum(len(v) for v in regs.values()))
json.dump(regs,open('regs.json','w'),ensure_ascii=False)
