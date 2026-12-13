from city import *
from verify_batch import verify
import subprocess
def change(k,adjust,count):
 folder=Path(k)
 file=Path('../data')/k/'buildings.json'
 bs=json.loads(file.read_text())
 ids=json.load(open(folder/'metadata.json'))['ids']
 for i,oid,v in adjust:
  assert ids[i]==oid
  assert all(abs(c)<1000 for pair in bs[i][0] for c in pair)
  bs[i][1:]=v
 stats=json.load(open(folder/'stats.json'))
 stats.update(register=sum(bool(b[3]) for b in bs),floors=sum(bool(b[1])and not b[3]for b in bs),unknown=sum(not b[1]for b in bs),manual=count)
 save(folder/'total.json',stats);save(file,bs);print(k,stats)
steel='철골철근콘크리트구조'
assert db.execute("SELECT floors,height FROM registers WHERE pnu='1147010200109160000'").fetchall()==[(69,250.73)]
change('x-1z2',[
 (530,33890376,[69,steel,250.73,'공동주택','목동 하이페리온 A동']),
 (532,33890378,[63,steel,None,'공동주택','목동 하이페리온 B동']),
 (3449,34222714,[54,steel,None,'공동주택','목동 하이페리온 C동']),
 (531,33890377,[7,'',None,'판매시설','현대백화점 목동점 · 영업층 기준'])],1)
adjust=[]
for i,oid,f,tag in [(310,34056752,42,'D동'),(488,34199129,66,'B동'),(823,34056753,59,'A동'),(1142,34056754,59,'C동'),(983,34105916,3,'상가동')]:
 (h,m,use),=db.execute('SELECT DISTINCT height,structure,usage FROM registers WHERE pnu=? AND floors=?',('1168011800104670000',f)).fetchall()
 adjust.append((i,oid,[f,m,h or None,use,'타워팰리스 1차 '+tag]))
change('x7z4',adjust,4)
verify(7)
subprocess.run([sys.executable,'validate.py','2'],check=True)
subprocess.run([sys.executable,'report.py','2'],check=True)
