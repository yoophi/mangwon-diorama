import {avoidBuildings,obstacles,walkingRadius,walkTiles} from './walk-detour.js'
import {dataVersion} from './metro-grid.js'

self.onmessage=async({data:{points,height}})=>{
 try{
  const radius=walkingRadius(height)
  const tiles=walkTiles(points,radius),polygons=[]
  async function read(){
   while(tiles.length){
    const {id,x,z}=tiles.pop()
    const r=await fetch('./metro-data/'+id+'-walk.bin'+dataVersion)
    if(!r.ok)throw Error(r.status)
    const shapes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
    for(const poly of shapes)polygons.push(poly.map(([a,b])=>[a+x,b+z]))
   }
  }
  await Promise.all([read(),read(),read()])
  const result=avoidBuildings(points,obstacles(polygons,radius),radius)
  self.postMessage(result||{error:height?'통과할 공간이 부족합니다. 키를 줄이거나 경유지를 옮겨 주세요.':'우회로를 찾지 못했습니다. 경유지를 옮겨 주세요.'})
 }catch{
  self.postMessage({error:'건물 정보를 불러오지 못했습니다. 다시 시도해 주세요.'})
 }
}
