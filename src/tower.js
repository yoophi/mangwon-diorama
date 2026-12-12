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
