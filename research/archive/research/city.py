from fit import *
import glob
regs=json.load(open('regs.json'))
features=[f for path in sorted(glob.glob('shp[0-9]*.json')) for f in json.load(open(path))]
def key(a):return (a['ADDRESS'],int(float(str(a['DBJSFLOOR'] or '').strip() or 0)),str(a['SAYONG_YEA']).strip()[:4],round(a['DBYUNMYUN'] or 0,1))
counts=collections.Counter(key(f['attributes']) for f in features)
P=[];A=[];B=[];stat=collections.Counter()
for f in features:
 a=f['attributes'];pnu,n,yr,area=key(a)
 if a['BLDG_NAME'].strip() in ['망원역','마포구청역','합정역'] and n==0:continue
 if not f.get('geometry'):continue
 rings=[[(round((x-126.9035)*88360,2),round((37.5552-y)*111000,2)) for x,y,*_ in ring] for ring in f['geometry']['rings']]
 g=Polygon(rings[0],rings[1:]).buffer(0).intersection(R).simplify(.09)
 for part in sh.get_parts(g):
  if part.area<3:continue
  q=part.representative_point()
  lots=tree.query(q,predicate='within')
  match=any(pnus[j]==pnu for j in lots)
  stat['samePNU']+=match
  stat['onRoad']+=any(category[j]=='도' for j in lots)
  candidates=[r for r in regs.get(pnu,[]) if n==r[0] and (not yr or yr==r[2]) and area>0 and abs(area-r[5])<.15]
  height=None
  if len(candidates)==1 and counts[key(a)]==1 and n>0:
   val=candidates[0][1]
   if 2.2*n<=val<=6*n+2:height=val
  stat['height']+=bool(height);stat['noFloor']+=not n
  P.append(part);A.append(pnu)
  B.append([outline(part),n,(a['DBGJCD'] or '').strip(),height,(a['DBJYDCD'] or '').strip()])
print(len(B),stat,max(b[1] for b in B),max(b[3] or 0 for b in B))
shops=shops[:11]+json.load(open('bread.json'))
for i,s in enumerate(shops):
 q=Point(s['x'],s['z']);pn=pnus[shopParcel[i]] if i<11 else '11440123001'+''.join(j.zfill(4) for j in ['400-1','400-2','404-42'][i-11].split('-'))
 ids=[j for j,k in enumerate(A) if k==pn] or [j for j,g in enumerate(P) if g.contains(q)]
 if not ids:print('Missing',s['name']);continue
 j=min(ids,key=lambda j:P[j].distance(q));s['index']=j
 print(s['name'],j,round(P[j].distance(q),1),pn==A[j],B[j][1:])
 if not P[j].contains(q):
  pt=P[j].representative_point();s['x']=round(pt.x,2);s['z']=round(pt.y,2)
old=sh.STRtree([Polygon(p).buffer(0) for p,f,k in D['buildings'][:4346]])
extra=[g for g in P if not len(old.query(g.representative_point(),predicate='within'))]
print('added',len(extra))
a=Image.open('air.png').convert('RGB');print(a.size);d=ImageDraw.Draw(a)
for g in extra:d.line([((x+1000)*a.width/2000,(z+1000)*a.height/2000) for x,z in g.exterior.coords],fill='#ffff38',width=1)
a.save('citycheck.png')
def save(n,o):json.dump(o,open(S/(n+'.json'),'w'),ensure_ascii=False,separators=(',',':'))
D['buildings']=B;save('map',D);save('places',shops);save('parcels',[[category[i],outline(p)] for i,p in enumerate(land)])
