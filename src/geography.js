// Local east/south in metres. Preserve the last grid row and column at +1000 m.
export function elevation(grid,x,z){
 const last=grid.length-1
 const cell=n=>Math.max(0,Math.min(last,(n+1000)*last/2000))
 const u=cell(x),v=cell(z),i=Math.min(last-1,Math.floor(u)),j=Math.min(last-1,Math.floor(v))
 const at=k=>grid[k][i]+(grid[k][i+1]-grid[k][i])*(u-i)
 return at(j)+(at(j+1)-at(j))*(v-j)
}
export function coordinates(x,z){
 return [37.5552-z/111000,126.9035+x/88360]
}
export function inside([x,z],polygon){
 let hit=false
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const [a,b]=polygon[j],[c,d]=polygon[i]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
 }
 return hit
}
// Reject rectangles that cross concavities even if all four corners are inside.
export function fits(p,x,z,width,depth,angle){
 const c=Math.cos(angle),s=Math.sin(angle),w=width/2,d=depth/2
 if(!inside([x,z],p))return false
 let prev
 for(let i=0;i<=p.length;i++){
  const [u,v]=p[i%p.length]
  const X=(u-x)*c+(v-z)*s,Z=(v-z)*c-(u-x)*s
  if(prev){
   let lo=0,hi=1
   for(const [a,b,r] of [[prev[0],X,w],[prev[1],Z,d]]){
    if(a===b){if(Math.abs(a)>r){lo=2;break}}
    else{
     const t=(-r-a)/(b-a),q=(r-a)/(b-a)
     lo=Math.max(lo,Math.min(t,q));hi=Math.min(hi,Math.max(t,q))
    }
   }
   if(lo<=hi)return false
  }
  prev=[X,Z]
 }
 return true
}
export function landAt(q,land,parcels){
 const labels={대:'대지',도:'도로',임:'임야',공:'공원',차:'주차장',학:'학교용지',천:'하천',전:'전',답:'답',제:'제방',종:'종교용지',잡:'잡종지',구:'구거',묘:'묘지',주:'주유소용지',유:'유원지'}
 const i=parcels.findIndex(([,p])=>inside(q,p))
 const overlay=land.polygons.findLast(([,p])=>inside(q,p))
 const c=overlay?.[0]??land.lots[i]??8
 const name=land.classes[c][0]
 const code=parcels[i]?.[0]
 return {name,lot:labels[code]??'지목 미확인',source:overlay?'지도 경계':c===8?'이용 미분류':'건물 주용도'}
}
export function localPosition(lat,lng){
 return [(lng-126.9035)*88360,(37.5552-lat)*111000]
}

// The original Mangwon map stores the Han separately for ripple placement.
// Other tiles already include their water polygons in areas.
export function mangwonAreas({areas,water}){
 return [...areas,[water,'water']]
}
