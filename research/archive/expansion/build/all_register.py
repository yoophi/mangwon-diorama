import sqlite3,csv,json
from pathlib import Path
keys={(r[1]+' '+r[2],r[3]):r[0] for r in csv.reader(open('codes.csv',encoding='utf-8-sig')) if r[1]=='서울특별시'}
def entries():
 with open('../../research/22424.csv',encoding='cp949',errors='replace') as f:
  for r in csv.reader(f):
   if len(r)<60 or (r[1],r[2]) not in keys or r[18]!='주건축물': continue
   pnu=keys[(r[1],r[2])]+('2' if r[3]=='산' else '1')+r[4]+r[5]
   road=(r[9]+' '+r[12]+('-'+r[13] if r[13] not in ('','0') else '')) if r[9] and r[12] else None
   yield pnu,road,int(r[34] or 0),float(r[36] or 0),r[52][:4],r[25],r[27],float(r[22] or 0),float(r[20] or 0)
if __name__=='__main__':
 with sqlite3.connect('register.tmp') as db:
  db.execute('PRAGMA journal_mode=OFF');db.execute('PRAGMA synchronous=OFF')
  db.execute('DROP TABLE IF EXISTS registers')
  db.execute('CREATE TABLE registers (pnu TEXT,road TEXT,floors INTEGER,height REAL,yr TEXT,structure TEXT,usage TEXT,area REAL,base REAL)')
  db.executemany('INSERT INTO registers VALUES (?,?,?,?,?,?,?,?,?)',entries())
  db.execute('CREATE INDEX pnu_lookup ON registers(pnu)')
  db.execute('CREATE INDEX road_lookup ON registers(road)')
  print(db.execute('select count(*) from registers').fetchone())
 db.close()
 Path('register.tmp').replace('register.db')
