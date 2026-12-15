"""Supplement the existing six Jamsil landmarks from the same Seoul survey."""
import json
import math
from pathlib import Path

from building_footprint import footprint
from commercial import surveys

# The two small footprints share the baseball parcel. Their use is unknown.
records = [
    ('x8z2:1', 34108251, '잠실제2수영장', 23.6, 'business'),
    ('x8z2:2', 34058484, '잠실 체조관', 10, 'business'),
    ('x7z2:595', 34058478, '잠실야구장 부속동 남측', 3.3, 'other'),
    ('x7z2:1153', 34145173, '잠실야구장 부속동 동측', 3.3, 'other'),
]
sites = []
for row, oid, name, height, layer in records:
    small = layer == 'other'
    record = dict(key=oid, rows=row, gangnam='', height=height, floors=1 if small else 2)
    site = footprint(record, source=surveys([record]).__getitem__)
    site.update(id=f'jamsil-{oid}', name=name, layer=layer, palette='ice',
                width=math.ceil(math.hypot(site['w'], site['d']))+6,
                address='송파구 잠실동 10-'+('1' if small else '2'),
                source='register' if oid == 34108251 else 'estimate',
                unlisted=small, alias='잠실종합운동장')
    sites.append(site)

Path('src/jamsil-sites.json').write_text(json.dumps(sites, ensure_ascii=False, indent=2)+'\n')
