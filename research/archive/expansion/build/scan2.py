from ring2 import *
import json,gzip,collections
for k in blocks:
 if not (Path(k)/'downloaded').exists():continue
 if (Path(k)/'reviewed').exists():continue
 rows=[r['attributes'] for path in Path(k).glob('*.gz') for r in json.load(gzip.open(path))]
 print(k,collections.Counter(r['ADDRESS'][:5] for r in rows),[(r['BLDG_NAME'].strip(),round(r['SHAPE.AREA'])) for r in rows if (r['DBJSFLOOR'] or '').strip() in ['','0'] and (r['BLDG_NAME'].strip().endswith('역') or '지하주차장' in r['BLDG_NAME'] or r['SHAPE.AREA']>12000)])
 (Path(k)/'reviewed').touch()
