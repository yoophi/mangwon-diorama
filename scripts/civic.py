"""Generate police and neighbourhood offices from reviewed source rows."""
import json
from pathlib import Path

from commercial import read
from street_buildings import generate


def attributes(r):
    return dict(id='civic-'+r['ids'], civic=r['type'], province=r['province'])


if __name__ == '__main__':
    data = list(generate(read('civic'), attributes))
    hosts = {m['id'][6:]: m for m in data}
    points = []
    for r in read('civic-points'):
        point = dict(attributes(r), name=r['name'], related=r['related'], address=r['address'])
        if r['reason'] in hosts:
            host = hosts[r['reason']]
            assert host['address'] == point['address']
            point['host'] = host['id']
        else:
            assert r['reason'] in ('nearby', 'point', 'shared')
            point.update(x=float(r['x']), z=float(r['z']), reason=r['reason'])
        points.append(point)

    def array(rows):
        return '[\n' + ',\n'.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in rows) + '\n]'

    Path('src/civic.json').write_text('{"buildings":' + array(data) + ',"points":' + array(points) + '}\n')
