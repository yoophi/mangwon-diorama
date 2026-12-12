import * as T from 'three'
// The OSM representative point is inside relation 16474080. Only the overall height is sourced.
export const towerHeight=236.7
export const towerSource='https://www.nseoultower.co.kr/media/news/view.asp?idx=42'
export function seoulTower(detail,h,poi){
 const [, ,x,z]=poi
 const tower=new T.Group()
 tower.position.set(x,h(x,z),z)
 detail.add(tower)
 function section(a,b,r1,r2,color){
  const part=new T.Mesh(new T.CylinderGeometry(r2,r1,b-a,24),new T.MeshLambertMaterial({color}))
  part.position.y=(a+b)/2;part.castShadow=part.receiveShadow=true
  tower.add(part)
 }
 const stone=0xe6dfce,red=0xd35744,steel=0x596969
 section(-5,9,24,23,stone)
 section(9,14,23,17,steel)
 section(14,118,9,7,stone)
 section(118,124,8,17,stone)
 for(let i=124;i<148;i+=6){
  section(i,i+4,17,17,0x38566b)
  section(i+4,i+6,18,18,stone)
 }
 section(148,154,16,9,steel)
 section(154,168,7,6,stone)
 for(let i=0;i<10;i++){
  const y=168+(towerHeight-168)*i/10
  section(y,168+(towerHeight-168)*(i+1)/10,4.2-i*.34,4.2-(i+1)*.34,i%2?red:stone)
 }
 return tower
}
