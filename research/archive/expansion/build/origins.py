import json,sys,pathlib
from validate import ring
def origins(k):
 path=pathlib.Path(k)
 if not (path/'metadata.json').exists():return
 ids=json.load(open(path/'metadata.json'))['ids']
 extras=json.load(open(path/'overlap.json')) if (path/'overlap.json').exists() else []
 data={str(i+len(ids)):('Overture' if oid.startswith('ov-') else 'OSM') for i,oid in enumerate(extras)}
 dst=pathlib.Path('../data')/k/'origins.json'
 assert len(ids)+len(extras)==len(json.load(open(dst.parent/'buildings.json')))
 tmp=dst.with_suffix('.tmp');tmp.write_text(json.dumps(data,separators=(',',':')));tmp.replace(dst)
 print(k,len(data))
if __name__=='__main__':
 for k in ring(int(sys.argv[1])):origins(k)
