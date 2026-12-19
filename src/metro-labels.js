import {boroughs} from './boroughs.js'

export function labelRegions(zoom,selected){
 // Label collisions are resolved by the shared station/place layout.
 const visible=zoom<3?boroughs:[]
 return selected?[selected,...visible.filter(q=>q!==selected)]:visible
}

// The same overlay works over WebGL, the flat road canvas and river SVG.
export function boundaryOverlay(svg,height){
 const paths=boroughs.map(q=>{
  const path=document.createElementNS(svg.namespaceURI,'path')
  const rings=q.rings.map(r=>r.flatMap(([x,z],i)=>{
   const [u,v]=r[(i+1)%r.length],n=Math.ceil(Math.hypot(u-x,v-z)/100)
   return Array.from({length:n},(_,j)=>{
    const a=x+(u-x)*j/n,b=z+(v-z)*j/n
    return [a,height(a,b),b]
   })
  }))
  svg.append(path)
  return {q,rings,path}
 })
 let last
 return (view,selected,show,raised)=>{
  const key=[view.x,view.y,view.z,view.e,view.a,view.span,innerWidth,innerHeight,selected?.code,show,raised].join()
  if(key===last)return
  last=key
  const c=Math.cos(view.a),s=Math.sin(view.a),k=innerWidth/view.span
  const dy=k*Math.cos(view.e),dz=k*Math.sin(view.e)
  for(const {q,rings,path} of paths){
   const active=q===selected
   path.classList.toggle('active',active)
   if(!show&&!active){path.removeAttribute('d');continue}
   path.setAttribute('d',rings.map(r=>'M'+r.map(([x,y,z])=>{
    x-=view.x;z-=view.z
    return (innerWidth/2+k*(x*c-z*s)).toFixed(1)+','+(innerHeight/2+dz*(x*s+z*c)-(raised?dy*(y-view.y):0)).toFixed(1)
   }).join('L')+'Z').join(''))
  }
 }
}
