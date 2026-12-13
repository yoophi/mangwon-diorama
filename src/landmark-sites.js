// World metres east/south of Mangwon. Ground is sampled from the full grid,
// independent of the streaming LOD. Heights without official data are illustrative.
export const sites=[]
function site(id,name,tile,x,z,ground,height,width,angle,rows,alias='',layer='other'){
 sites.push({id,name,tile,x,z,ground,height,width,angle,rows,alias,layer})
}
site('assembly','국회의사당','s',937,2589,45,65,255,-27,{s:[787],se:[649]},'국회 본관')

// Row numbers are local to the checked-in source tiles. Retain the original
// arrays and picking offsets in atlas. Exclude these rows before metro sampling.
export function replacements(id,buildings){
 const set=new Set()
 for(const s of sites)for(const i of s.rows[id]||[]){
  if(!buildings[i])throw Error('Missing landmark footprint '+id+':'+i)
  set.add(buildings[i])
 }
 return set
}
site('lotte','롯데월드타워','x9z2',17604,4740,26,555,114,-28,{x9z2:[1367]},'롯데타워 잠실','business')
site('namsan','남산서울타워','x4z0',7492.56,436.32,262,236.7,60,0,{},'남산타워 N서울타워')
site('sung','숭례문','x3z0',6350,-525,53,22,51,44,{x3z0:[1303]},'남대문')
site('ddp','동대문디자인플라자','x5z-1',9380,-1318,33,36,310,0,{'x5z-1':[5610]},'DDP 동대문DDP')
site('peace','세계평화의문','x9z2',18718,4100,19,24,95,42,{},'올림픽공원 평화의광장')
site('kspo','올림픽체조경기장','x10z2',19781,3991,31,33,173,0,{x10z2:[1278]},'KSPO DOME 올림픽공원')
