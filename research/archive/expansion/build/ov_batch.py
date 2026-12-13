from bulk import ring,center
from pathlib import Path
import duckdb,json
from shapely.geometry import shape,box
s=shape(json.load(open('../../research/seoul-bounds.geojson'))['features'][0]['geometry'])
def boundary(k):
 lat,lon=center(k)
 return box(lon-1000/88360,lat-1000/111000,lon+1000/88360,lat+1000/111000)
def outside(k):
 return not s.contains(boundary(k))
def load():
 url=json.load(open('stac-00505.json'))['assets']['aws']['href']
 duckdb.sql("load httpfs;set threads=3;set memory_limit='400MB'")
 paths=[k for r in range(4,13) for k in ring(r) if outside(k)]
 print('outskirts',len(paths),flush=True)
 areas=[boundary(k).bounds for k in paths]
 x=min(q[0] for q in areas);y=min(q[1] for q in areas)
 X=max(q[2] for q in areas);Y=max(q[3] for q in areas)
 duckdb.sql(f"""COPY (SELECT ST_AsWKB(geometry) g, bbox.xmin x,bbox.ymin y,bbox.xmax X2,bbox.ymax Y2 FROM read_parquet('{url}') WHERE bbox.xmin<{X} AND bbox.xmax>{x} AND bbox.ymin<{Y} AND bbox.ymax>{y} AND sources[1].dataset='doi:10.5281/zenodo.8174931') TO 'ov_batch.tmp' (FORMAT PARQUET, COMPRESSION ZSTD)""")
 Path('ov_batch.tmp').replace('ov_batch.parquet')
 print(duckdb.sql("SELECT count(*) FROM 'ov_batch.parquet'").fetchall())
if __name__=='__main__':load()
