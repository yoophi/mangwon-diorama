import sys,json,glob,collections,pathlib
roads=json.load(open('roads2.json'));stats={}
for path in [pathlib.Path(k)/'osmfloors.json' for k in sys.argv[1:]]:
 k=path.parent.name
 file=pathlib.Path('../data')/k/'buildings.json'
 file.parent.mkdir(exist_ok=True,parents=True)
 original=path.parent/'base.json'
 if not original.exists():original.write_bytes(file.read_bytes())
 houses=json.loads(original.read_text());stats[k]=collections.Counter()
 methods={}
 def match(i,r):
  assert houses[i][1]==0 and houses[i][3] is None
  pnu,f,height,yr,material,use,*_=r
  assert 2.2*f<=height<=f*6+2
  houses[i][1:5]=[f,material,height,use]
  methods[i]='도로명과 대장'
  stats[k]['road']+=1
 for key,cand in json.loads(path.read_text()).items():
  i=int(key);level,oid,r,name,addr,year,ht=cand
  assert not houses[i][1] and not houses[i][3]
  possible=roads.get(addr,[])
  if len(possible)==1 and ht.isdigit() and possible[0][3]==year and year and abs(float(ht)-possible[0][2])<=1 and abs(level-possible[0][1])<=1 and 2.2*possible[0][1]<=possible[0][2]<=possible[0][1]*6+2:
   match(i,possible[0]);print(k,i,name,addr,houses[i][1:5])
  elif not possible or len(possible)!=1 or possible[0][1]==level:
   houses[i][1]=level;methods[i]='OSM '+str(oid)
   stats[k]['osm']+=1
 if k=='gangnam':
  row,=roads['효령로77길 37'];assert row[-1]=='서초청소년도서관'
  match(4496,row)
  assert houses[160][3]==130.05 and houses[3758][3]==109.91 and houses[4496][3]==12.15
 for b in houses:
  if b[3]:stats[k]['register']+=1
  elif b[1]:stats[k]['floors']+=1
  else:stats[k]['unknown']+=1
 stats[k]['all']=len(houses)
 print(k,stats[k])
 (path.parent/'methods.json').write_text(json.dumps(methods,ensure_ascii=False))
 temp=file.with_suffix('.tmp')
 temp.write_text(json.dumps(houses,ensure_ascii=False,separators=(',',':')))
 temp.replace(file)
for k,v in stats.items():(pathlib.Path(k)/'stats.json').write_text(json.dumps(v))
