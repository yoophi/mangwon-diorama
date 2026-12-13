import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Raycaster,Vector3} from 'three'
import {pinGeometry} from '../src/train-pin.js'

test('the pin has a pointed ground anchor, a through hole and a shallow 3D body',()=>{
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
