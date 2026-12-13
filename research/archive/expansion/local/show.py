from rings import *
for i in grid:
 p=root/'inventory'/(i+'.json')
 if not p.exists():continue
 d=json.load(open(p));r=d['pois']
 print(i,'도로',' '.join(x for x in d['roads'] if '길' not in x))
 print(' / '.join(x for x,v in r.items() if len(x)<21 and not any(s in x for s in ['어린이공원','소공원','문고','아파트','마을공원','마을도서관','신학대학','주교회','배드민턴','체육관','경로당','골프','피트니스','헬스','주민센터','작은도서관','마을마당','주차장','대학교 ','성당','경기장 입구','대학교부속'])))
