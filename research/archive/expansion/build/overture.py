import requests,duckdb,json,pickle
from pathlib import Path
import collections
for i in [505,504,506,503,507]:
 key=str(i).zfill(5)
 p=Path(f'stac-{key}.json')
 if not p.exists():p.write_bytes(requests.get(f'https://stac.overturemaps.org/2026-11-18.0/buildings/building/{key}/{key}.json',timeout=30).content)
 d=json.loads(p.read_bytes());print(key,d.get('bbox'),flush=True)
 x,y,X,Y=d['bbox']
 if X<126.820 or x>126.903 or y>37.620 or Y<37.565:continue
 url=d['assets']['aws']['href']
 f=Path(f'ov-{key}.pkl')
 if f.exists():continue
 duckdb.sql("load httpfs;set threads=3")
 data=duckdb.sql(f"""select ST_AsWKB(geometry), height,num_floors,sources[1].dataset from read_parquet('{url}') where bbox.xmin<126.903 and bbox.xmax>126.820 and bbox.ymin<37.620 and bbox.ymax>37.565""").fetchall()
 print(key,len(data),collections.Counter(r[3] for r in data),flush=True)
 pickle.dump(data,open(f,'wb'))
