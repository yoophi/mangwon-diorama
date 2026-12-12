// Seoul World Cup Stadium. OSM pitch axis and municipal building footprint.
// SISUL lists six above-ground storeys and a 49.4 m high point.
// The canopy folds, trusses, stands and field markings are illustrative.
export function stadium(T,group,h,house){
 const cx=-552,cz=550,angle=Math.atan2(30.9,116.5)
 const base=h(cx,cz),positions=[],colors=[],indices=[],color=new T.Color()
 const quad=(a,b,c,d,paint)=>{
  const i=positions.length/3
  positions.push(...a,...b,...c,...d)
  color.setHex(paint)
  for(let k=0;k<4;k++)colors.push(color.r,color.g,color.b)
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 // Terrain samples contain part of the stands. Keep the playing field flat
 // above the samples while holding the peak at 49.4 m over the centre.
 const field=16
 const rect=(x,z,w,l,y,c)=>quad([x,y,z],[x,y,z+l],[x+w,y,z+l],[x+w,y,z],c)
 const white=0xf5f5df
 rect(-43,-64,86,128,field,0x478357)
 for(let i=0;i<14;i++)rect(-34,-52.5+i*7.5,68,7.5,field+.04,i%2?0x82b968:0x72a75a)
 const stripe=(x,z,w,l)=>rect(x,z,w,l,field+.1,white)
 stripe(-34,-.18,68,.36)
 for(const side of [-1,1]){
  stripe(34*side-.18,-52.5,.36,105)
  stripe(-34,52.5*side-.18,68,.36)
  for(const [w,l] of [[40.32,16.5],[18.32,5.5]]){
   stripe(-w/2,side*(52.5-l)-.18,w,.36)
   for(const edge of [-1,1])stripe(edge*w/2-.18,side<0?-52.5:52.5-l,.36,l)
  }
 }
 const circle=(i,r)=>[Math.cos(i*Math.PI/24)*r,field+.11,Math.sin(i*Math.PI/24)*r]
 for(let i=0;i<48;i++)quad(circle(i,9),circle(i+1,9),circle(i+1,9.35),circle(i,9.35),white)
 // Clipped octagonal outer eaves surround a round central skylight.
 const N=96
 function section(i){
  const t=2*Math.PI*i/N,x=Math.cos(t),z=Math.sin(t)
  const corner=1/Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))/1.62)
  const bowl=1/Math.pow(x**4+z**4,.25)
  const seat=(k,y)=>[x*(41+60*k)*bowl,y,z*(62+54*k)*bowl]
  const wall=y=>[x*115*corner,y,z*134*corner]
  const ridge=1.65*(i%2)
  return {
   floor:seat(0,field-.1), lower:seat(.44,25),aisle:seat(.49,25),
   upper:seat(.92,34),rim:seat(1,34),base:wall(-4),mid:wall(26),band:wall(30),
   outer:wall(39+ridge+2*Math.cos(4*t)),
   inner:[x*81,40+ridge+1.8*Math.cos(2*t),z*96],
   tip:[x*80,38+ridge+1.8*Math.cos(2*t),z*95]
  }
 }
 for(let i=0;i<N;i++){
  const a=section(i),b=section(i+1)
  const band=(p,q,c)=>quad(a[p],b[p],b[q],a[q],c)
  band('base','mid',i%3===0?0xbdb7ab:0xcccbc0)
  band('mid','band',0x405965)
  band('band','outer',i%2?0xe3ddd0:0xbdbba9)
  band('floor','lower',i%4===0?0xcac6b8:0x4c7485)
  band('lower','aisle',0xddd7bf)
  band('aisle','upper',i%4===0?0xada99f:0x427185)
  band('upper','rim',0x657780)
  band('rim','band',0x7c8684)
  band('inner','outer',i%2?0xfcf8e9:0xe1e5de)
  band('inner','tip',0xbebdb0)
  if(i%12===6){
   const [x,,z]=a.outer
   const peak=[x,49.4,z],half=[x*.996,49.4,z*.996]
   const left=section(i-4).outer,right=section(i+4).outer
   for(const p of [left,right,a.inner,a.mid]){
    const d=p===a.mid?1.25:.32
    quad(peak,p,[p[0]+d,p[1],p[2]+d],half,0xabaea7)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
 geometry.computeVertexNormals()
 mesh.name=house[5]
 mesh.position.set(cx,base,cz);mesh.rotation.y=-angle
 mesh.castShadow=mesh.receiveShadow=true
 group.add(mesh)
 return mesh
}
