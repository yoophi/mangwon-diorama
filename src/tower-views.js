import {clamp} from './metro-grid.js'

// Eye level above the same ground anchor used by the landmark mesh.
// Namsan's upper occupied band ends at 135.7 m. See docs/TOWER-VIEWS.md.
const towers={
 namsan:{name:'남산서울타워',floor:'7층',height:134,radius:18,other:'lotte',
  views:[
   ['palace','광화문',6480,-2298,50],
   ['ddp','DDP',9380,-1318,50],
   ['river','한강',10410,2170,12],
   ['station','서울역',6023,-88,40]
  ]},
 lotte:{name:'롯데월드타워',floor:'123층',height:500,radius:23,other:'namsan',
  views:[
   ['river','한강',16661,3483,14],
   ['park','올림픽공원',19163,3603,25],
   ['lake','석촌호수',17570,5110,16],
   ['stadium','야구장',14882,4760,35]
  ]}
}
export function towerView(id,places){
 if(!Object.hasOwn(towers,id))return
 const site=places.find(p=>p.site?.id===id)?.site
 if(!site)return
 const spec=towers[id]
 return {...spec,id,x:site.x,z:site.z,eye:site.ground+spec.height,
  altitude:id==='namsan'?'해발 약 '+Math.round(site.ground+spec.height)+' m':'지상 약 '+spec.height+' m',
  switchLabel:towers[spec.other].name}
}

export function towerAim(tower,key){
 const [,,x,z,y]=tower.views.find(([id])=>id===key)
 const dx=x-tower.x,dz=z-tower.z
 return [Math.atan2(dx,-dz),Math.atan2(tower.eye-y,Math.hypot(dx,dz)-tower.radius)*180/Math.PI]
}

export function towerLens(camera,tower,bearing,tilt,zoom,aspect){
 // Walk the circumference of the windows so the shaft stays behind the lens.
 const {x,z,eye,radius}=tower
 camera.position.set(x+radius*Math.sin(bearing),eye,z-radius*Math.cos(bearing))
 camera.rotation.set(-tilt,-bearing,0,'YXZ')
 camera.aspect=aspect
 camera.fov=clamp((aspect<1?70:52)*zoom,13,88)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
