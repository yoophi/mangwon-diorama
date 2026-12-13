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
