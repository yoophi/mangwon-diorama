from local import *
cache=json.load(open(root/'station_cache.json'))
station=cache['stations']
# Place neighboring streets with no sensors in the same block on a nearby local corridor's daily pattern.
choices={
 'nw':'D-14 B-36 C-02 C-03',
 'n':'D-14 D-16 B-35',
 'ne':'D-17 D-16 B-35 F-03',
 'w':'C-04 B-36 C-02 D-21 D-41 B-32 D-14',
 'e':'D-16 D-17 C-06',
 'sw':'D-27 C-04 D-41 F-09',
 's':'D-41 D-27 B-36 B-32 C-04',
 'se':'D-27 B-36 C-06',
 'gangnam':'D-35 D-42 F-06 D-36',
}
roads={
 'D-14':'증산로 증산지하차도 증산서길 월드컵북로',
 'B-36':'강변북로',
 'B-35':'수색로',
 'B-32':'올림픽대로',
 'D-16':'성산로',
 'D-17':'연희로',
 'C-02':'농수산시장로 월드컵대교',
 'C-03':'가양대로 가양대교',
 'C-04':'성산대교 서부간선로 서부간선도로 선유로',
 'C-06':'서강대교 서강로',
 'D-21':'공항대로',
 'D-27':'국회대로',
 'D-41':'노들로',
 'F-03':'내부순환로',
 'F-09':'서부간선지하도로',
 'D-35':'강남대로',
 'D-42':'테헤란로 서초대로',
 'D-36':'사평대로 봉은사로',
 'F-06':'경부고속도로 경부간선도로',
}
for i,s in choices.items():
 ids=s.split()
 out=dict(period=cache['period'],source=cache['source'],stations={k:station[k] for k in ids},fallback=ids[0],roadSensors={n:k for k in ids for n in roads[k].split()})
 assert all(len(v['rate'])==24 and min(v['samples'])>=25 and min(v['rate'])>0 for v in out['stations'].values())
 save(i,'flow',out)
 print(i,'일반',out['fallback'],[(k,station[k]['name']) for k in ids])
