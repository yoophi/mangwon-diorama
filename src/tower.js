import * as T from 'three'
export const towerSource='https://www.nseoultower.co.kr/media/news/view.asp?idx=42'
export const lotteSource='https://www.lotte.co.kr/upload/report/enc/lottecon_SR_kor_full_2020.pdf#page=21'

// © OpenStreetMap contributors, ODbL. Ways 64989671 and 385228664, converted to tile metres.
const parts63={"64989671":[[-768.08,-47.19],[-766.01,-44.57],[-762.68,-40.41],[-715.63,-77.68],[-721.01,-84.43],[-726.95,-91.87],[-725.63,-92.92],[-725.58,-93.65],[-729.1,-97.82],[-729.86,-97.8],[-730.97,-96.91],[-737.64,-105.23],[-742.69,-111.57],[-789.62,-74.52],[-788.51,-73.12],[-784.64,-68.19],[-778.27,-60.04],[-779.59,-59.02],[-779.73,-58.11],[-776.16,-53.53],[-775.4,-53.48],[-773.97,-54.62]],"385228664":[[-832.26,-114.58],[-795.27,-67.84],[-788.51,-73.12],[-784.64,-68.19],[-778.27,-60.04],[-779.59,-59.02],[-779.73,-58.11],[-776.16,-53.53],[-775.4,-53.48],[-773.97,-54.62],[-768.08,-47.19],[-766.01,-44.57],[-767.0,-43.82],[-766.55,-43.27],[-766.24,-42.68],[-766.16,-42.05],[-766.19,-41.44],[-766.36,-40.86],[-766.7,-40.25],[-767.34,-39.69],[-768.0,-39.35],[-768.75,-39.2],[-769.51,-39.28],[-770.2,-39.59],[-770.73,-39.98],[-771.24,-40.57],[-772.85,-39.32],[-740.38,0.67],[-763.36,18.89],[-855.34,-96.27]]}
export const site63=['주요 명소','63빌딩',-752.69,-75.99,'63로 50','대장 고층부 249.58 m','https://github.com/yoophi/mangwon-diorama/blob/main/docs/BUILDINGS2.md']
export function sixtyThree(detail,h){
 const obj=new T.Group()
 const [, ,x,z]=site63
 obj.position.set(x,h(x,z),z)
 const glass=new T.MeshLambertMaterial({color:0xc79b4d}),trim=new T.MeshLambertMaterial({color:0x826343})
 function add(points,bottom,top,material){
  const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a-x,z-b)))
  const geo=new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false}).rotateX(-Math.PI/2)
  const mesh=new T.Mesh(geo,material)
  mesh.position.y=bottom;mesh.castShadow=mesh.receiveShadow=true;obj.add(mesh)
 }
 add(parts63[385228664],-4,20,new T.MeshLambertMaterial({color:0xb9a485}))
 for(let floor=0;floor<60;floor++){
  const y=249.58*(floor+1)/60
  add(parts63[64989671],floor?249.58*floor/60:-4,y-.44,glass)
  add(parts63[64989671],y-.44,y,trim)
 }
 detail.add(obj)
 return obj
}
