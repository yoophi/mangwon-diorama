from validate import *
def align(r):
 summary=json.load(open(f'summary{r}.json'))
 blocks=ring(r);updated={}
 for oid,m in summary['different'].items():
  assert len(set((v[0],v[1],v[3]) for v in m.values()))==1
  prior=[row[2] for k,row in m.items() if k not in blocks]
  h=prior[0] if prior else None
  for k,row in m.items():
   if row[2]==h:continue
   assert k in blocks,k
   src=Path('../data')/k/'buildings.json'
   ids=json.load(open(k+'/metadata.json'))['ids']
   houses=updated.setdefault(k,json.load(open(src)))
   for i,value in enumerate(ids):
    if str(value)==oid:houses[i][3]=h
 for k,bs in updated.items():
  src=Path('../data')/k/'buildings.json'
  tmp=src.with_suffix('.tmp')
  tmp.write_text(json.dumps(bs,separators=(',',':'),ensure_ascii=False));tmp.replace(src)
  stat=Path(k)/'total.json'
  s=json.load(open(stat if stat.exists() else Path(k)/'stats.json'))
  s['register']=sum(bool(b[3]) for b in bs)
  s['floors']=sum(bool(b[1]) and not b[3] for b in bs)
  stat.write_text(json.dumps(s))
  print(k,s,flush=True)
 (Path(f'summary{r}.json')).replace(f'initial{r}.json')
if __name__=='__main__':
 r=int(sys.argv[1]);align(r);validate(r)
