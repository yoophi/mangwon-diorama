"""Refresh the public bed index. Pass an offline response directory or use a hidden prompt."""
import getpass
import json
from pathlib import Path
import re
import sys
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree

base = 'https://www.ksponco.or.kr/olympicpark/rose/group/'
api = 'https://api.kcisa.kr/openapi/service/rest/meta13/getKSCD0801'


def read(name, url):
    if len(sys.argv) > 1:
        return (Path(sys.argv[1]) / name).read_bytes()
    try:
        with urlopen(url, timeout=25) as response:
            return response.read()
    except OSError:
        raise SystemExit('Could not read '+name) from None


def palette(text):
    # Map the primary hue, retaining the source description in the lookup table.
    for pattern, hue in [
        ('흑|검붉|진홍|짙은 적|벽돌|벨벳', 'wine'), ('자색|자청|보라|라벤더', 'lilac'),
        ('연분홍|옅은 핑크|옅은 분홍|소프트 핑크|파스텔|밝은 핑크', 'blush'),
        ('살구|새먼|복숭아|산호|코럴', 'peach'), ('주황|등색|오렌지|주홍', 'orange'),
        ('핑크|분홍|로즈', 'pink'), ('백색|흰|크림|베이지', 'ivory'),
        ('황색|노랑|황금|노란|담황', 'gold'), ('적색|홍색|레드|붉은', 'red')]:
        if re.search(pattern, text.split(',')[0].split('과 ')[0].split('으로')[0]):
            return hue
    raise ValueError(text)


def catalog():
    key = '' if len(sys.argv)>1 else getpass.getpass('KCISA service key: ')
    root = ElementTree.fromstring(read('roses.xml', api+'?'+urlencode(
        dict(serviceKey=key, numOfRows=1000, pageNo=1))))
    if root.findtext('.//resultCode') != '0000':
        raise SystemExit('KCISA request failed')
    names = {}
    for item in root.findall('.//item'):
        code = parse_qs(urlsplit(item.findtext('url')).query)['list_no'][0]
        names[code] = item.findtext('title').strip()
    if len(names) != int(root.findtext('.//totalCount')):
        raise ValueError('Missing or repeated KCISA identifiers')
    beds = []
    for i in range(1, 13):
        group = f'C{i:02}'
        items = json.loads(read(group+'.json', base+group+'?bid=0022'))
        roses = []
        for row in sorted(items, key=lambda v: int(v['list_no'])):
            code = row['list_no']
            if row['cg_cd'] != group or names.pop(code) != row['title'].strip():
                raise ValueError('Review rose assignment '+code)
            color = row['data03']
            roses.append([int(code), row['title'].strip(), color, palette(color)])
        beds.append(dict(name=items[0]['cg_nm'], roses=roses))
    if names:
        raise ValueError('Unmatched KCISA records')
    return beds


if __name__ == '__main__':
    beds = catalog()
    Path('src/olympic-roses.json').write_text('[\n'+',\n'.join(
        json.dumps(b,ensure_ascii=False,separators=(',',':')) for b in beds)+'\n]\n')
