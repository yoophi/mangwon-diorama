import * as T from 'three'

// Batch solid parts by lighting behaviour. Bake orientation into vertices so
// the walking camera can use the same indexed triangles as the renderer.
export function modelKit(site,level){
 const group=new T.Group()
 const near=level>=2,fine=level>=3
 const parts=[[],[]],rot=new T.Matrix4().makeRotationY(-site.angle*Math.PI/180)
 const segments=level===1?8:near?32:14
 function add(g,c,lit=false){parts[+lit].push([g,c])}
 function box(x,y,z,w,h,d,c,lit=false,angle=0){
  add(new T.BoxGeometry(w,h,d).rotateY(-angle).translate(x,y,z),c,lit)
 }
 function oval(x,y,z,w,h,d,c,top=1,lit=false,n=segments){
  add(new T.CylinderGeometry(top,1,h,n).scale(w/2,1,d/2).translate(x,y,z),c,lit)
 }
 function beam(a,b,w,c,lit=false){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from)
  const g=new T.BoxGeometry(w,v.length(),w)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  add(g.translate(...from.lerp(to,.5).toArray()),c,lit)
 }
 // Join successive profiles, optionally closing the last column to the first.
 function skin(rows,c,closed=true,lit=false){
  const g=new T.BufferGeometry(),index=[],n=rows[0].length
  for(let j=1;j<rows.length;j++)for(let i=0;i<n-(closed?0:1);i++){
   const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
   index.push(a,a+n,b,b,a+n,b+n)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3))
  g.setIndex(index);g.computeVertexNormals();add(g,c,lit)
 }
 function ring(fn,n=segments){return Array.from({length:n},(_,i)=>fn(2*Math.PI*i/n,i))}
 function dome(x,y,z,w,h,d,c){
  const g=new T.SphereGeometry(1,segments,near?9:4,0,Math.PI*2,0,Math.PI/2)
  add(g.scale(w/2,h,d/2).translate(x,y,z),c)
 }
 function finish(){
  for(const [k,batch] of parts.entries()){
   if(!batch.length)continue
   const p=[],v=[],n=[],idx=[],rgb=new T.Color()
   for(const [g,tint] of batch){
    g.applyMatrix4(rot)
    const off=p.length/3
    rgb.set(tint)
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
    for(let i=0;i<g.attributes.position.count;i++)v.push(rgb.r,rgb.g,rgb.b)
    if(g.index)for(const i of g.index.array)idx.push(off+i)
    else for(let i=0;i<g.attributes.position.count;i++)idx.push(off+i)
    g.dispose()
   }
   const g=new T.BufferGeometry()
   for(const [key,data] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
   g.setIndex(idx)
   const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
   if(k)group.userData.lamp=mesh.material
  }
  return group
 }
 return {level,near,fine,box,oval,dome,beam,add,skin,ring,finish,segments}
}
