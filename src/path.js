const {hypot,sin,cos}=Math
export function path(p){
 const seg=[];let length=0
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,l=hypot(dx,dz)
  if(!l)continue
  seg.push({x,z,a:Math.atan2(dz,dx),start:length});length+=l
 }
 return {length,at(t,side=0){
  let q=seg[0];for(const item of seg){if(item.start>t)break;q=item}
  const {x,z,a,start}=q;return [x+cos(a)*(t-start)-side*sin(a),z+sin(a)*(t-start)+side*cos(a),a]
 }}
}
