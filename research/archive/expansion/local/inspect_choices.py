from regional import *
d=json.load(open(workspace/'selected.json'))
for r,ids in RINGS.items():
 counts=Counter(v[0]for i in ids for v in d[i]);empty=[i for i in ids if not any(v[0]=='주요 명소'for v in d[i])]
 print(r,counts['주요 명소'],sum(counts.values())-counts['주요 명소'],empty)
 if str(r) in sys.argv:
  for i in ids:
   print(i,' '.join(v[1] for v in d[i] if v[0]=='주요 명소'),'/',' '.join(v[1] for v in d[i] if v[0]!='주요 명소') if '--all' in sys.argv else '')
print('flag',[(i,v[1])for i,p in d.items()for v in p if re.search('테스트|공사중|예정|철거|갈 곳|헬스|스타벅스|전망대|지역아동센터|피트니스|성인|폐쇄|성인용품|^버스|^병원$|^학교$|상가|오피스텔|전시물|강당|동아리|경비실|^개인|착각',v[1])and v[0]=='주요 명소'][:30])
