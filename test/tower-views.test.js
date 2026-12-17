import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3,Raycaster} from 'three'
import {sites,grounded} from '../src/landmark-sites.js'
import {makeLandmark,sitePlace} from '../src/landmarks.js'
import {inside} from '../src/geography.js'
import {towerView,towerAim,towerLens} from '../src/tower-views.js'

const index=JSON.parse(readFileSync('dist/metro-data/index.json'))
const anchors=Object.assign({},...index.map(q=>q.anchors))
const places=['namsan','lotte'].map(id=>sitePlace(grounded(sites.find(s=>s.id===id),anchors)))

test('타워 최고층은 전용 모델의 지면을 기준으로 잡고 잘못된 링크는 무시한다',()=>{
 for(const {site} of places){
  const t=towerView(site.id,places)
  assert.equal(t.x,site.x)
  assert.equal(t.z,site.z)
  assert.equal(t.eye,site.ground+(site.id==='namsan'?134:500))
  assert.equal(t.floor,site.id==='namsan'?'7층':'123층')
  assert.ok(t.eye<site.ground+site.height)
  assert.equal(towerView(t.other,places).other,t.id)
 }
 assert.equal(towerView('lotte',[]),undefined)
 assert.equal(towerView('toString',places),undefined)
})

test('두 타워의 여덟 방향은 가로·세로 화면 중심에 목표점을 둔다',()=>{
 const camera=new PerspectiveCamera(52,1,2,6400)
 for(const {site} of places){
  const t=towerView(site.id,places)
  assert.equal(new Set(t.views.map(([key])=>key)).size,4)
  for(const [key,,x,z,y] of t.views){
   const [bearing,tilt]=towerAim(t,key)
   assert.ok(tilt>=-12&&tilt<=83)
   for(const aspect of [.45,1.85]){
    towerLens(camera,t,bearing,tilt*Math.PI/180,1,aspect)
    const p=new Vector3(x,y,z).project(camera)
    assert.ok(Math.hypot(p.x,p.y)<1e-8&&Math.abs(p.z)<1,key)
   }
  }
 }
})
test('석촌호수 시선은 호수의 수면에 닿는다',()=>{
 const [,,x,z]=towerView('lotte',places).views.find(([key])=>key==='lake')
 const {areas}=JSON.parse(readFileSync('public/tiles/x9z3.json'))
 assert.ok(areas.some(([ring,kind])=>kind==='water'&&inside([x-18000,z-6000],ring)))
})

test('360도 회전 중 타워 외벽이 창가 시야 중앙을 가리지 않는다',()=>{
 const camera=new PerspectiveCamera(52,1,2,6400)
 const ray=new Raycaster()
 for(const {site} of places){
  const mesh=makeLandmark(site,2),t=towerView(site.id,places)
  mesh.updateMatrixWorld()
  for(let degree=0;degree<360;degree+=5)for(const pitch of [-12,0,45,83]){
   towerLens(camera,t,degree*Math.PI/180,pitch*Math.PI/180,1,1.5)
   assert.equal(camera.position.y,t.eye)
   ray.setFromCamera({x:0,y:0},camera)
   assert.equal(ray.intersectObject(mesh).length,0,[t.id,degree,pitch].join('/'))
  }
 }
})
