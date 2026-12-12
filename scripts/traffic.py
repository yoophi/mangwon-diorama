from openpyxl import load_workbook
import json,statistics,sys
s=load_workbook(sys.argv[1],read_only=True,data_only=True)
data={}
for date,day,kind,name,id,direction,label,*v in s.worksheets[1].iter_rows(values_only=True,max_col=31):
 if id not in ['B-36','C-04','D-16','C-02']:continue
 station=data.setdefault(id,dict(name=name,days={}))
 station['days'].setdefault(date,{})[direction]=v
for id,row in data.items():
 days=list(row.pop('days').values());byhr=[[(v['유입'][h]+v['유출'][h]) for v in days if all(d in v and type(v[d][h]) in (float,int) and v[d][h]>0 for d in ['유입','유출'])] for h in range(24)]
 row['samples']=list(map(len,byhr));row['rate']=[round(statistics.mean(vals)) if vals else None for vals in byhr];print(id,row['name'],min(row['samples']),row['rate'][:8],max(x or 0 for x in row['rate']))
if len(data)!=4 or any(min(d['samples'])<1 for d in data.values()):
 raise ValueError('Missing two-way counts')
json.dump(dict(period=s.sheetnames[1],source='https://topis.seoul.go.kr/refRoom/openRefRoom_2.do',stations=data),open('public/flow.json','w'),ensure_ascii=False)
