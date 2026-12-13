from rings import *
import re
for i in blocks:
 if sys.argv[1:] and i not in sys.argv[1:]:continue
 p=root/'inventory'/(i+'.json')
 if not p.exists():continue
 d=json.load(open(p));r=d['pois']
 def score(k):
  ty,ref,x,z,t=r[k]
  p=0
  if ty=='node':p-=2
  if t.get('tourism') in ['museum','gallery','attraction']:p+=5
  if t.get('amenity') in ['university','marketplace','theatre','arts_centre']:p+=3
  if t.get('historic') in ['palace','castle','city_gate']:p+=4
  if t.get('leisure') in ['stadium','nature_reserve']:p+=4
  if re.search('대학(교)?$|시장$|사찰$|궁$|랜드$|도서관$|기념관$|산성$|한강공원$|공연장$|타워$|미술관$|박물관$|동굴$|터미널$|문화센터$|문화회관$',k):p+=4
  if re.search('주차장|아파트|타워[0-9]|놀이터|어린이공원|작은도서관|성당|빌라|문고|부속|사범대학|경로당|골프|스포츠|교회|피트니스|스카이|투썸|카페|편의점|CU |세븐일레븐|공부방',k):p-=8
  if len(k)<3 or len(k)>20:p-=3
  if max(abs(x),abs(z))>920:p-=2
  return -p
 print(i,' / '.join(sorted(r,key=score)[:11]))
