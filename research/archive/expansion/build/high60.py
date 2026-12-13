from pathlib import Path
import json
import re
high=[]
for p in Path('../data').glob('*/buildings.json'):
 if p.parent.name=='gangnam':continue
 data=p.read_bytes()
 if not re.search(br'\]\],(?:[6789][0-9]|1[0-9][0-9]),"',data):continue
 for i,b in enumerate(json.loads(data)):
  if b[1]>=60:high.append((p.parent.name,i,b[1:]))
print(len(high),high[:60])
