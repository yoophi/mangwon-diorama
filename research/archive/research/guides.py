from base import *
import csv
guide=[]
for row in csv.reader(open('22586.csv',encoding='cp949',errors='replace')):
 try:x,z=round((float(row[3])-126.9035)*88360,2),round((37.5552-float(row[4]))*111000,2)
 except:continue
 if abs(x)>1000 or abs(z)>1000 or '마포' not in row[6] or not row[5]:continue
 guide.append(['화장실',row[5],x,z,(row[1] or row[2]).replace('서울특별시 마포구 ',''),row[8].strip('|')+' · '+row[9].strip('|'),'https://data.seoul.go.kr/dataList/OA-22586/S/1/datasetView.do'])
for v in D:
 t=v.get('tags',{});n=t.get('name','')
 if v['type']!='node':continue
 x,z=N[v['id']]
 if max(abs(x),abs(z))>=995:continue
 add=(t.get('addr:street','')+' '+t.get('addr:housenumber','')).strip(' ,')
 if t.get('shop')=='convenience' and n and add:cat='편의점'
 elif t.get('railway')=='subway_entrance' and math.dist((x,z),(585,-86))<45:cat='교통';n='망원역 '+t['ref']+'번 출구'
 elif n in ['망원1동 주민센터','망원2동 주민센터','망원파출소','망원동우체국']:cat='공공시설'
 elif t.get('amenity')=='bicycle_rental' and n:cat='자전거'
 else:continue
 guide.append([cat,n,x,z,add,'OpenStreetMap 등록 지점','https://www.openstreetmap.org/node/'+str(v['id'])])
print(collections.Counter(x[0] for x in guide));print([r[1] for r in guide if r[0]=='화장실'][:45])
json.dump(guide,open('../mangwon/dist/guide.json','w'),ensure_ascii=False)
