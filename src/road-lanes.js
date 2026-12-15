// Info slots: total lanes, lanes following the path, forward/reverse TOPIS IDs.
// In x/z coordinates a positive lateral offset is on the driver's right.
export function attachLanes(d){
 for(const [i,level] of Object.entries(d.roadLevels||{}))d.roads[i][8]=level
 for(const i of d.joined||[])d.roads[i][9]=true
 for(const [i,info] of Object.entries(d.roadInfo||{}))d.roads[i][7]=info
}
export function laneOffset(info,width,dir,fallback,position=.5){
 if(!info?.[0])return fallback
 const [total,forward]=info,reverse=total-forward
 const lane=dir>0?reverse+Math.floor(forward*position):Math.floor(reverse*position)
 return ((lane+.5)/total-.5)*width
}
export function laneLines(info,w){
 const [n,f]=info
 return Array.from({length:n-1},(_,i)=>[i+1===n-f?'center':'dash',w*((i+1)/n-.5)])
}
