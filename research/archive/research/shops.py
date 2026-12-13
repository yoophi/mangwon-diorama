import json,shapely as sh
from shapely.geometry import Polygon,Point
b=json.load(open('../mangwon/dist/map.json'))['buildings'];P=[Polygon(p) for p,f,k in b];tree=sh.STRtree(P)
food='https://korean.visitseoul.net/restaurants/'
photo='https://photobooth.joelin.cc/ko/korea/locations/'
shops=[
('큐스닭강정','망원로8길 27','먹거리',37.5563033945309,126.906263104039,food+'QsDakgangjeong/KOPdwfv4f'),
('발리인망원','포은로 67','먹거리',37.5532902785265,126.906035897936,food+'BaliinMangwon/KOP7ejzo2'),
('보통공원 망원','망원로 79','카페',37.5576361698999,126.905610216206,food+'BotongGongwonMangwon/KOPsj60bv'),
('브릭베이글','동교로 43-1','빵집',37.5552-248.84/111000,126.9035+320.91/88360,'https://dongnelog.com/b/125946747890767'),
('코토베이커리','망원로1길 6','빵집',37.55673,126.90038,'https://bizsurfing.com/p/241668/코토베이커리'),
('아드하우스','포은로 87','빈티지 의류',37.554821,126.905108,'https://www.gujemap.com/area/mangwon'),
('빈티지킴킴','포은로 105','빈티지 의류',37.55635,126.90464,'https://bizsurfing.com/n/10619268/빈티지킴킴'),
('포토이즘 박스 망원점','포은로 88','셀프사진관',37.554889,126.9053908,photo+'photoism-hongdae-2/'),
('포토이즘 컬러드 망원점','포은로 95','셀프사진관',37.5555236,126.904903,photo+'photoism-hongdae-15/'),
('인생네컷 서울 망리단길점','포은로 109-1','셀프사진관',37.5567839,126.9044746,photo+'life4cuts-hongdae-1/'),
('호코리상점','포은로 119','빈티지 소품',37.557568221348,126.904250825485,'https://korean.visitseoul.net/shopping/HOKORI/KOP3xm3gd')]
out=[]
for name,addr,kind,lat,lon,url in shops:
 x,y=round((lon-126.9035)*88360,2),round((37.5552-lat)*111000,2)
 q=Point(x,y);i=int(tree.nearest(q));g=P[i]
 print(name,x,y,i,b[i][1:],round(g.distance(q),1),round(g.centroid.x),round(g.centroid.y),round(g.area))
 out.append(dict(name=name,addr=addr,kind=kind,x=x,z=y,source=url,index=i))
json.dump(out,open('places.json','w'),ensure_ascii=False,indent=2)
