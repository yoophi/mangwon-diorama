import * as T from 'three'
import {neighbors} from './regions.js'

// Neighbours are real 2 km planes. Each one shares its border with the current base.
export function neighborPlane(scene,grid,go,invalidate){
 const group=new T.Group(),cells=[],ray=new T.Raycaster()
 const geometry=new T.PlaneGeometry(2000,2000).rotateX(-Math.PI/2)
 scene.add(group)
 let hover=null
 function highlight(cell){
  if(cell===hover)return
  if(hover){hover.mesh.material.uniforms.hover.value=0;hover.button.classList.remove('over')}
  hover=cell
  if(cell){cell.mesh.material.uniforms.hover.value=1;cell.button.classList.add('over')}
  invalidate()
 }
 function reset(region){
  highlight(null)
  for(const c of cells)c.mesh.material.dispose()
  group.clear();cells.length=0;grid.hidden=false;grid.replaceChildren()
  group.position.set(region.x,-89,region.z)
  neighbors(region).forEach(({center,target,direction},i)=>{
   if(center)return
   const dx=i%3-1,dz=Math.floor(i/3)-1
   const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{available:{value:target?1:0},hover:{value:0},night:{value:0}},
    vertexShader:`varying vec2 coord;
     void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;
     uniform float available,hover,night;
     void main(){
      vec2 gradient=max(vec2(length(vec2(dFdx(coord.x),dFdy(coord.x))),length(vec2(dFdx(coord.y),dFdy(coord.y)))),vec2(1.e-6));
      vec2 edge=min(coord,1.-coord)/gradient;
      vec2 p=coord/gradient;
      float dash=1.-step(.59,fract((edge.x<edge.y?p.y:p.x)/15.));
      float line=(1.-smoothstep(1.,2.1,min(edge.x,edge.y)))*dash;
      vec3 day=mix(vec3(.79,.82,.82),vec3(.68,.81,.74),available);
      vec3 fill=mix(day,vec3(.24,.37,.40),night);
      vec3 ink=mix(vec3(.29,.49,.44),vec3(.64,.84,.82),night);
      gl_FragColor=vec4(mix(fill,ink,max(line,.34*hover)),.48+.35*line+.15*hover);
     }`
   })
   const mesh=new T.Mesh(geometry,material)
   mesh.position.set(dx*2000,0,dz*2000);group.add(mesh)
   const button=document.createElement('button')
   const cell={mesh,target,button,dx,dz};cells.push(cell)
   button.disabled=!target
   button.setAttribute('aria-label',direction+' · '+(target?target.name+' 이동':'준비중입니다'))
   button.textContent=target?target.name:'준비중입니다'
   if(target){
    button.id=target.id
    button.onclick=()=>go(target)
    button.onpointerenter=()=>highlight(cell)
    button.onpointerleave=()=>highlight(null)
    const arrow=document.createElement('span');arrow.textContent='↑';button.append(arrow)
   }
   grid.append(button)
  })
  group.updateMatrixWorld(true)
 }
 function pick(e,camera){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const hit=ray.intersectObjects(group.children,false)[0]
  if(!hit)return null
  // A line of sight through the raised city block is not a click on the far tile.
  const point=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-10),new T.Vector3())
  if(point&&Math.max(Math.abs(point.x-group.position.x),Math.abs(point.z-group.position.z))<1000)return null
  return cells.find(c=>c.mesh===hit.object&&c.target)
 }
 function pointer(e,camera){
  const cell=e.buttons?null:pick(e,camera)
  highlight(cell)
  e.target.style.cursor=cell?'pointer':e.buttons?'grabbing':'grab'
 }
 function click(e,camera){
  const next=pick(e,camera)
  if(next)go(next.target)
  return !!next
 }
 function update(camera,night,overview){
  const width=innerWidth,height=innerHeight,small=width<660
  const midX=width/2,midY=height/2
  const angle=Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10])
  // Move the screen-edge shortcuts with the same bearing, even when zoom hides the planes.
  for(const {mesh,button,dx,dz} of cells){
   mesh.material.uniforms.night.value=night
   const bearing=Math.atan2(dz,dx)+angle
   const sector=Math.round(bearing*4/Math.PI)*Math.PI/4
   const sx=Math.round(Math.cos(sector)),sy=Math.round(Math.sin(sector))
   const side=Math.min(width*.17,small?53:90)
   const top=Math.min(height*.33,small?164:width<=1150?142:121)
   const bottom=Math.min(height*.31,small?159:overview?110:153)
   const navSpace=!small&&sx>0&&(!sy||(!overview&&sy>0))
   const padX=navSpace?Math.max(side,Math.min(width*.21,148)):side
   let x=sx<0?padX:sx>0?width-padX:midX
   let y=sy<0?top:sy>0?height-bottom:midY
   if(!overview&&!small&&sx<0&&sy<0)y=Math.max(y,172)
   if(!overview&&small&&sy<0)y=Math.max(y,181)
   button.style.left=x+'px';button.style.top=y+'px'
   button.style.setProperty('--bearing',(bearing+Math.PI/2)+'rad')
  }
 }
 return {reset,update,pointer,click,clear:()=>highlight(null)}
}
