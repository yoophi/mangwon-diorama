// Integer part is the shader family. Fractional part varies the finish within it.
export function facadeStyle(use,structure){
 if(use.includes('근린생활')||use==='판매시설')return 4
 if(use==='공동주택')return 5
 if(use==='업무시설')return 6
 if(use==='단독주택')return structure.includes('벽돌')?1:2
 return 3
}

// The Mangwon rings run clockwise in local x,z. Cast an outward normal
// from the middle of a wall to the nearby street network, in metres.
export function frontage(roads){
 const grid=new Map(),cell=x=>Math.floor(x/32)
 for(const [path,width,,,kind] of roads){
  if(width<3||kind==='trunk'||kind==='cycleway')continue
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[X,Z]=path[j],r=width/2+14.5
   const segment=[x,z,X-x,Z-z,r]
   for(let i=cell(Math.min(x,X)-r);i<=cell(Math.max(x,X)+r);i++){
    for(let k=cell(Math.min(z,Z)-r);k<=cell(Math.max(z,Z)+r);k++){
     const key=i+128*k
     if(!grid.has(key))grid.set(key,[])
     grid.get(key).push(segment)
    }
   }
  }
 }
 return ([x,z],[X,Z])=>{
  const a=(x+X)/2,b=(z+Z)/2,dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
  if(len<2.8)return false
  const nx=-dz/len,nz=dx/len
  for(const [u,v,s,t,r] of grid.get(cell(a)+128*cell(b))||[]){
   const det=nx*t-nz*s
   if(!det||Math.abs(det)<.72*Math.hypot(s,t))continue
   const distance=((u-a)*t-(v-b)*s)/det
   const fraction=((u-a)*nz-(v-b)*nx)/det
   if(distance>0&&distance<=r&&fraction>=0&&fraction<=1)return true
  }
  return false
 }
}
