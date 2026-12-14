"""Bake 100 hand-selected Seoul buildings. Run from the project root with shapely.
Pass the original OA-22424 CSV to verify the address, floors and height again.
"""
import csv
import json
import sys
from pathlib import Path

from building_footprint import footprint

source = Path('scripts/tour-buildings.tsv')
records = list(csv.DictReader(source.open(), delimiter='\t'))


def verify_ledger(path):
    required = {(r['register'], r['address'], int(r['floors']), float(r['height']))
                for r in records if r['key'] != 'cathedral'}
    assert len(required) == 99
    # Secondary volumes sharing the main site polygon.
    required.update([('10251100190602', '올림픽로 240', 33, 128.65),
                     ('100312042', '을지로 30', 35, 146.8)])
    with open(path, encoding='cp949', errors='replace') as f:
        for row in csv.reader(f):
            if len(row) < 60 or row[18] != '주건축물' or not row[12]:
                continue
            address = row[9] + ' ' + row[12]
            if row[13] not in ('', '0'):
                address += '-' + row[13]
            required.discard((row[14], address, int(row[34] or 0), float(row[36] or 0)))
    if required:
        raise ValueError(f'Check building register for {sorted(required)}')
    print('Matched 99 primary and 2 secondary register IDs + address/floors/height in OA-22424')


def build(record):
    turn = {'war': 90, 'saemoon': -90, 'sejong': -90}.get(record['key'])
    return dict(id='tour-'+record['key'], name=record['name'], area=record['district'], address=record['address'],
                feature=record['feature'], tour=record['profile'], palette=record['palette'],
                **footprint(record, turn))


if __name__ == '__main__':
    if len(sys.argv)>1:
        verify_ledger(sys.argv[1])
    models = [build(r) for r in records]
    assert len(models) == len({s['id'] for s in models}) == 100
    print(len(models), 'models from',sum(len(r['rows'].split(',')) for r in records),'footprints')
    Path('src/tour-buildings.json').write_text('[\n'+',\n'.join(
        json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in models)+'\n]\n')
