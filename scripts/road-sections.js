// Reviewed model cross-sections, in metres. The original 26.2 m ribbons
// overlapped the opposing carriageway. Keep every junction and tile seam.
// [row, lanes fitting this direction, model width, non-junction offsets]
export const sections={
 // Dongil-ro. The northern rows form one continuous pair, including
 // 736 / 1035 between the two independently checked sections.
 'x7z-6':[729,732,736,752,1033,1035,1036,1038,1043,1044].map(i=>[i,3,9.8]),
 x7z1:[[4,3,9],[438,4,12]],
 x2z2:[[104,2,6.2],[627,2,6.2]],
 x3z2:[[71,2,6.2],[440,2,6.2]],
 x3z3:[
  [1,2,6.2],[13,2,6.2],[179,3,9],
  [89,3,9,{1:[-256.4,-570.6],8:[64.8,-503.6]}],
  [416,3,9,{8:[-16.8,-509.6],9:[-78.6,-512.4],10:[-117.3,-520.2],
   11:[-133.9,-525.7],12:[-239.5,-572.7],13:[-285.4,-596.4],
   14:[-430.1,-669.6],15:[-463.6,-686.4]}],
  [76,4,12.4],[202,4,12.4],
  [88,4,12.4,{8:[503.1,-170.1],9:[479.9,-192.4],11:[430.9,-247.2],12:[396,-289.4]}]
 ]
}

export function applySections(id,d){
 for(const [i,lanes,width,points] of sections[id]||[]){
  const row=d.roads[i]
  if(row[2]!== (id.startsWith('x7z')?'동일로':'현충로')||!row[3])throw Error('Unexpected carriageway '+id+' '+i)
  row[1]=width
  if(points)row[0]=row[0].map((p,k)=>points[k]??p)
  const [,,forward,back]=d.roadInfo[i]||[]
  // The fifth field distinguishes fitted lanes from source tags and prevents
  // the two inner pavements from covering the opposite lanes.
  d.roadInfo[i]=[lanes,lanes,forward??null,back??null,'divided']
 }
}

// Signal and zebra rows were generated against the unmodified source
// width. Match only the same centreline and heading, including bends.
export function fitCrossing(id,d,crossing){
 const [x,z,c,s]=crossing
 for(const [i,,width] of sections[id]||[]){
  const [points]=d.roads[i]
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],u=points[j][0]-a,v=points[j][1]-b
   const len=Math.hypot(u,v)
   if(!len||(u*c+v*s)/len<.94)continue
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(len*len)))
   if(Math.hypot(x-a-u*t,z-b-v*t)>1.1)continue
   return [x,z,c,s,width,...crossing.slice(5)]
  }
 }
 return crossing
}
