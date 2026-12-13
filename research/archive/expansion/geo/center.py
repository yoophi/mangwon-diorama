from extract import *
tiles['c']=(0,0)
np.save('c',np.array(json.load(open('../../mangwon-diorama/public/map.json'))['terrain']))
extract(origin,['c'])
land=json.load(open('../data/c/land.json'))
L['polygons']=[(i,p) for i,p in L['polygons'] if i!=7]+[(i,p) for i,p in land['polygons'] if i==7]
put(Path('../data/c'),'land',L)
for name in ('guide','base'):
 (Path('../data/c')/(name+'.json')).replace('central-'+name+'.json')
