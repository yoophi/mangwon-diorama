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

// A tapered shell over the municipal tower footprint. Profile, glass and crown are illustrative.
export const lotteSource='https://www.lotte.co.kr/upload/report/enc/lottecon_SR_kor_full_2020.pdf#page=21'
export function lotteTower(detail,h,building){
 const [p,floors,,height]=building
 const center=axis=>p.reduce((a,q)=>a+q[axis],0)/p.length
 const x=center(0),z=center(1)
 const pos=[],tints=[],indices=[]
 const color=new T.Color()
 const body=height*.9
 function ring(y,shade,crown=0){
  const t=Math.max(0,y/height)
  const scale=1-.27*t-.36*t*t
  for(const [a,b] of p){
   const dx=a-x,dz=b-z
   const theta=Math.atan2(dz,dx)+.49
   const k=(1+t*(40/Math.hypot(dx,dz)-1))*scale
   pos.push(dx*k,y-crown*Math.pow(Math.abs(Math.cos(theta)),8),dz*k)
   color.set(shade);tints.push(color.r,color.g,color.b)
  }
 }
 function band(lo,hi,c,crown=0){
  const base=pos.length/3,n=p.length
  ring(lo,c);ring(hi,c,crown)
  for(let j=0;j<n;j++){
   const i=base+j,k=base+(j+1)%n
   indices.push(i,i+n,k+n,i,k+n,k)
  }
 }
 band(-5,0,0x718598)
 for(let i=0;i<floors;i++){
  const a=body*i/floors,b=body*(i+1)/floors
  band(a,b-1,i%27===0?0x344f62:0x6996ab)
  band(b-1,b,0xc2d8df)
 }
 band(body,height,0xacc8d2,36)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setIndex(indices);g.computeVertexNormals()
 const tower=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 tower.position.set(x,h(x,z),z);tower.castShadow=tower.receiveShadow=true
 detail.add(tower)
 return tower
}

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
