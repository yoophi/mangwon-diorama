import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Raycaster,Vector3,BoxGeometry,Group,Box3} from 'three'
import {pinGeometry,trainPin} from '../src/train-pin.js'

test('the pin has a pointed ground anchor, a through hole and a shallow 3D body',()=>{
 const pin=trainPin()
 const bounds=new Box3().setFromObject(pin.root,true)
 assert.ok(bounds.max.z<=1.401&&bounds.min.z>=-3)
 const geometry=pinGeometry()
 geometry.computeBoundingBox()
 const {min,max}=geometry.boundingBox
 assert.equal(min.y,0)
 assert.ok(min.z<0&&max.z>0)
 const mesh=new Mesh(geometry)
 const hit=(x,y)=>new Raycaster(new Vector3(x,y,10),new Vector3(0,0,-1)).intersectObject(mesh).length>0
 assert.ok(hit(0,1)&&!hit(3,1))
 assert.ok(hit(0,45)&&hit(-12,32)&&hit(12,32))
 assert.ok(!hit(0,32)&&!hit(6,32))
})

test('지하철 핀·열차·GPS는 지도 공간에 놓이고 앞쪽 건물과 깊이 검사를 공유한다',()=>{
 const pin=trainPin(),scene=new Group()
 const wall=new Mesh(new BoxGeometry(20,40,2))
 wall.position.set(40,21,60)
 scene.add(wall,pin.root)
 const step={track:{points:[{x:40,z:50},{x:41,z:50}]}}
 for(const [train,fix] of [[false,null],[true,null],[false,{x:40,z:50,accuracy:10}],[false,{x:40,z:50,dx:1,dz:0}]]){
  pin.place({x:40,z:50,step,segment:1},1,.5,train,fix)
  scene.updateMatrixWorld(true)
  assert.equal(pin.root.children.filter(o=>o.visible).length,1)
  const target=new Vector3()
  pin.root.traverseVisible(o=>{
   if(!o.isMesh)return
   assert.ok(o.material.depthTest)
   const g=o.geometry
   target.fromBufferAttribute(g.attributes.position,g.index?.getX(0)??0).applyMatrix4(o.matrixWorld)
  })
  const eye=new Vector3(target.x,target.y,80)
  const hits=new Raycaster(eye,new Vector3(0,0,-1)).intersectObject(wall)
  assert.ok(hits.length&&hits[0].distance<eye.distanceTo(target))
 }
})

test('핀의 넓은 앞면과 열차 선두는 굽은 선로와 역방향 구간에서 같은 방향을 향한다',()=>{
 const pin=trainPin()
 const points=[{x:1,z:1},{x:4,z:5},{x:4,z:2},{x:4,z:5},{x:1,z:1}]
 for(let segment=1;segment<points.length;segment++){
  const a=points[segment-1],b=points[segment]
  const expected=new Vector3(b.x-a.x,0,b.z-a.z).normalize()
  for(const model of [false,true]){
   pin.place({...a,step:{track:{points}},segment},10,.3,model,null)
   const marker=pin.root.children.find(o=>o.visible)
   assert.ok(marker.getWorldDirection(new Vector3()).distanceTo(expected)<1e-6)
   assert.ok(marker.localToWorld(new Vector3(0,1,0)).sub(pin.root.position).normalize().y>.999)
  }
 }
 pin.place({},10,.3,false,{x:3,z:5,dx:1,dz:0})
 assert.equal(pin.root.rotation.y,0)
})
