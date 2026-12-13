from rings import *
allnames=Counter()
for i in blocks:
 if not (data/i/'trees.json').exists():continue
 r=json.load(open(data/i/'trees.json'))
 print(i,len(r))
 allnames.update(x[2] for x in r)
s=(root/'species.js').read_text()+(root.parent.parent/'mangwon-diorama'/'src'/'botany.js').read_text()
print(sum(allnames.values()),'missing',[(n,allnames[n]) for n in allnames if "'"+n+"':" not in s])
