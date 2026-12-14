"""Normalise the Ministry of Interior and Safety 보호수정보 CSV; see docs/PROTECTED-TREES.md."""
import csv
import json
import re
import sys

# Supplement the two missing districts with designated records only.
# Dates refer to inventory snapshots, not the year that the tree germinated.
# id, district, locality, species, years, height, girth, latitude, longitude, date
supplements = [
    ('서10-2','도봉구','도봉동','느티나무',215,18,6,37.6882953463,127.0291241,'2019-09-30'),
    ('서10-3','도봉구','도봉동','느티나무',215,22,3.7,37.6767179,127.027925,'2019-09-30'),
    ('서10-4','도봉구','도봉동','은행나무',165,18,1.9,37.6870522,127.0356253279,'2019-09-30'),
    ('서10-5','도봉구','도봉동','느티나무',215,17,3.8,37.6870522,127.0356253279,'2019-09-30'),
    ('서10-6','도봉구','도봉동','느티나무',300,19,5.9,37.6735346,127.0401412,'2019-09-30'),
    ('자연유산33','도봉구','방학동','은행나무',600,24,9.6,37.6607535,127.0227938,'2019-09-30'),
    ('서25-1','강동구','암사동','향나무',300,14,2.6,37.5542066727,127.140901062,'2020-09-11'),
    ('서25-2','강동구','강일동','느티나무',300,20,2.2,37.332917,127.103651,'2020-09-11'),
    ('서25-3','강동구','고덕동','느티나무',100,16,1.2,37.332387,127.090539,'2020-09-11'),
]
# Seoul OA-1323 positions for parcels with misplaced or repeated coordinates.
anchors = {
    '서1-4': [37.5739708,127.0004622],
    '서25-2': [37.5578895,127.1766164],
    '서25-3': [37.5569275,127.1521726],
    '서10-4': [37.688137,127.0326242],
    '서10-5': [37.6879296,127.0328322],
    '서10-2': [37.6883627,127.0302635],
}


def register(path):
    latest = {}
    with open(path, encoding='cp949', newline='') as f:
        for row in csv.DictReader(f):
            if row['시도명'] != '서울특별시':
                continue
            code = row['지정번호'].replace(' ', '')
            assert re.fullmatch(r'서\d+-\d+', code)
            def date(r):
                return r['데이터기준일자'], r['최종수정시점']
            if code not in latest or date(row) > date(latest[code]):
                latest[code] = row
    for code, row in latest.items():
        if row['보호수해지일자']:
            continue
        assert row['그루수'] == '1'
        gu = row['시군구명']
        addr = row['소재지지번주소'] or row['소재지도로명주소']
        area = addr.split(gu)[-1].strip().split()[0]
        if code == '서14-1':  # lot field contains the data provider's own office
            area = '토정로4길'
        area = re.sub(r'동[0-9-]+$', '동', area)
        girth = float(row['가슴높이둘레'])
        if gu in ('종로구','용산구','노원구','서대문구','마포구'):
            girth = round(girth/100, 3)
        width = float(row['나무갓지름'] or 0)
        if gu == '중구' or width < 4:
            width = None  # trunk diameters are not crown diameters
        tree = dict(code=code, district=gu, area=area, species=row['나무종류'],
                   age=int(row['나무나이']), height=float(row['나무높이']), girth=girth, crown=width,
                   lat=float(row['WGS84위도']), lng=float(row['WGS84경도']), date=row['데이터기준일자'])
        if code in anchors:
            tree['anchor'] = anchors[code]
        yield tree
    for code, gu, area, species, age, height, girth, lat, lng, date in supplements:
        if code in latest:
            continue
        tree = dict(code=code, district=gu, area=area, species=species, age=age, height=height,
                    girth=girth, crown=None, lat=lat, lng=lng, date=date)
        if code in anchors:
            tree['anchor'] = anchors[code]
        if code == '서25-3':
            yield dict(tree, code=code+'a')
            yield dict(tree, code=code+'b')
        else:
            yield tree


if __name__ == '__main__':
    print(json.dumps(list(register(sys.argv[1])), ensure_ascii=False))
