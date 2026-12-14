// Local 15.625 m grid in c. The Seoul 1:5000 F001 15 m contour skirts
// the SW edge. F002 spots constrain the approach, not the pavilion itself.
// Interior heights are estimates from the two stairways and retaining wall.
// See docs/LOCAL-BUILDINGS.md for controls and limitations.
const terrace=[
 // x = 15.625 ... 140.625, z starts at 515.625
 [17.8,16.2,15.3,14.5,13.5,12.5,11.1,12.5,14.5],
 [16.4,15.6,14.7,14.1,13.2,11.9,10.6,12.5,14.3],
 [15.2,15.2,14.7,14.2,13.8,13.2,12.4,13.2,14.5],
 [14.3,14.5,15.1,14.9,14.6,13.7,13.2,13.4,14.3],
 [15.9,15.5,15.4,14.9,16.1,16.6,13.5,13.5,14.2],
 [17.8,16.6,16.1,15.5,14.7,17.4,14.5,13.8,14.1],
 [17.9,17.8,16.7,16.1,14.8,14.6,14.8,14.4,14.5],
 [14.2,16.4,17.1,16.7,16.1,15.6,15,14.9,14.9],
 [10.6,13.2,15.6,16.4,16.3,16.1,15.7,15.4,15.1]
]
export function gradeMangwonjeong(ground,index,step){
 // Blend the edge correction into the existing relief over two cells.
 const last=terrace.length-1
 for(let j=-2;j<=last+2;j++)for(let i=-2;i<=last+2;i++){
  const u=Math.max(0,Math.min(i,last)),v=Math.max(0,Math.min(j,last))
  const k=index((i+1)*step,(j+33)*step)
  const weight=Math.max(0,1-Math.hypot(i-u,j-v)/3)
  ground[k]+=(terrace[v][u]-ground[k])*weight
 }
}

// Crown centres and approximate radii from Seoul orthophotography.
// Replace the old scattered garden samples only, leaving street trees alone.
export const crowns=[
 [74,583,3.3],[78,587,4.1],[81,580,4.7],[86,576,4.1],
 [91,567,3.6],[94,574,5.1],[99,570,3.5],[102,579,4.6],
 [106,587,4.8],[106,594,4.1],[104,600,3.8],[97,604,4.3],
 [93,603,3],[85,572,2.6]
]
export function plantMangwonjeong(d,inside){
 const garden=d.areas.find(([p,kind])=>kind==='garden'&&inside([92.65,590.67],p))[0]
 d.trees=d.trees.filter(t=>!inside(t,garden))
 d.trees.push(...crowns,[45,557.5,4.6],[50,560,3.4])
}
