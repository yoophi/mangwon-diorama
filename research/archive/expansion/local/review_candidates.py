"""Recheck selected OSM points and refresh changed reports after final terrain data."""
from selection import *
from release import deliver
from prepare import prep
if __name__=='__main__':
 old=read_json(workspace/'preqa.json')
 allplaces={}
 for r,ids in RINGS.items():
  changed=[]
  summary=read_json(workspace/f'flow{r}.json')
  choices={}
  for i in ids:
   d=points(i)
   if old[i]!=d:changed.append(i)
   if read_json(workspace/f'{i}.extra.json')!=d:
    write(workspace/f'{i}.extra.json',d)
    if (workspace/f'{i}.report.json').exists():prep(i)
   choices[i]=d
   summary[i]['features']=len(d)
  allplaces.update(choices)
  write(workspace/f'flow{r}.json',summary)
  write(root/f'candidates{r}.json',choices)
  if (workspace/f'ring{r}.json').exists():deliver(r)
  print('changed',r,','.join(changed),flush=True)
 write(workspace/'selected.json',allplaces)
