import * as T from 'three'

// Model coordinates in screen pixels. The origin is the tip, and +Y is up.
// The outer contour and the bore also mask the route canvas above WebGL.
const sides=24
const circle=(radius,y)=>Array.from({length:sides},(_,i)=>{
 const a=i*2*Math.PI/sides
 return [radius*Math.sin(a),y-radius*Math.cos(a)]
})
const outline=circle(18,32)
for(const [i,[x,y]] of [[0,0],[5,4.4],[9.5,9.5],[13.1,15],[15.8,20.6],[17.4,26.3]].entries()){
 outline[i]=[x,y]
 if(i)outline[sides-i]=[-x,y]
}
const hole=circle(7.3,32)

// A shallow, closed shell with a bevel on both edges and a recessed opening.
export function pinGeometry(){
 const position=[],colors=[],indices=[]
 const base=new T.Color(0xb51925),top=new T.Color(0xf34b43)
 function band(a,z,b,w,shade){
  const offset=position.length/3
  for(let i=0;i<sides;i++){
   for(const [point,depth] of [[a[i],z],[b[i],w]]){
    const [x,y]=point
    position.push(x,y,depth)
    const c=base.clone().lerp(top,y/50)
    c.multiplyScalar(shade*(1-.09*x/18))
    colors.push(c.r,c.g,c.b)
   }
   const j=offset+2*i,k=offset+2*((i+1)%sides)
   indices.push(j,k,j+1,k,k+1,j+1)
  }
 }
 const face=outline.map(([x,y])=>[x*.93,1.8+y*.94])
 const rim=circle(9.6,30.4)
 band(outline,0,face,1.4,1.12)
 band(face,1.4,rim,1.4,1)
 band(rim,1.4,hole,0,.74)
 band(hole,0,hole,-3,.47)
 band(hole,-3,outline,-3,.55)
 band(outline,-3,outline,0,.62)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 return geometry
}

export function trainPin(){
 const mesh=new T.Mesh(pinGeometry(),new T.MeshBasicMaterial({vertexColors:true}))
 const layer=new T.Scene()
 layer.add(mesh)
 const mask=new Path2D()
 for(const ring of [outline,hole]){
  mask.moveTo(ring[0][0],-ring[0][1])
  for(const [x,y] of ring.slice(1))mask.lineTo(x,-y)
  mask.closePath()
 }
 return {
  render(renderer,camera,pose,stale=false){
   if(mesh.material.vertexColors===stale){
    mesh.material.vertexColors=!stale
    mesh.material.color.setHex(stale?0x677483:0xffffff)
    mesh.material.needsUpdate=true
   }
   mesh.position.set(pose.x,pose.y,pose.z)
   mesh.quaternion.copy(camera.quaternion)
   mesh.scale.setScalar(pose.span/innerWidth)
   // Keep the pin legible when the route passes through a tall building.
   const clear=renderer.autoClear
   renderer.autoClear=false
   try{
    renderer.clearDepth()
    renderer.render(layer,camera)
   }finally{renderer.autoClear=clear}
  },
  cutout(ctx,x,y){
   ctx.save()
   ctx.translate(x,y)
   ctx.globalCompositeOperation='destination-out'
   ctx.fill(mask,'evenodd')
   ctx.restore()
  }
 }
}
