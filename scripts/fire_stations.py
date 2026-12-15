"""Generate the fire station inventory after terrain.js."""
import json
from pathlib import Path

from commercial import read
from street_buildings import generate


def attributes(r):
    return dict(id='fire-'+r['ids'].split(',')[0], hq=r['type']=='hq')


if __name__ == '__main__':
    models = generate(read('fire-stations'), attributes)
    rows = (json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in models)
    Path('src/fire-stations.json').write_text('[\n' + ',\n'.join(rows) + '\n]\n')
