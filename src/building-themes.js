// Visibility is independent of the subject being mapped. Index by original
// building row, including rows replaced by landmarks or omitted at low LOD.
import {meters} from './heights.js'

export const uses=[
 ['미상','#969fa7'],['주거','#429b87'],['상업·업무','#da7341'],['숙박','#b34694'],
 ['교육','#477cca'],['공공·의료','#26a4be'],['산업·창고','#8671bb'],['기타','#c4b99f']
]
export const bands=['15 미만','15–30','30–60','60–100','100 이상']
export const heights=['#a8dace','#4fb9ac','#2985a7','#4657a2','#672880']
export const estimates=['#ffdfa2','#ffba64','#ef803f','#c64a31','#852238']
export const unknown='#969fa7'
function useCode(use){
 if(!use)return 0
 if(use.includes('주택'))return 1
 if(/근린생활|판매|업무/.test(use))return 2
 if(use==='숙박시설')return 3
 if(use==='교육연구시설')return 4
 if(/공공|의료/.test(use))return 5
 if(/공장|창고/.test(use))return 6
 return 7
}
// Low three bits for use, upper bits for height band + provenance.
// No two-storey rendering fallback in the analytical view.
function encode(use,h,register){
 const band=h>0&&Number.isFinite(h)?1+[15,30,60,100].filter(t=>h>=t).length+(register?0:5):0
 return use+8*band
}
export function rowCode(row){
 const [,floors,,h,use,,campus,apt]=row
 const known=!campus?.assumed&&(h>0||floors>0||campus?.height>0)
 return encode(apt?1:campus?4:useCode(use),known?meters(row):0,apt?apt.source==='register':h>0)
}
export function siteCode(site,lookup){
 const [tile,rows]=Object.entries(site.rows||{}).find(([,r])=>r.length)||[]
 const original=tile?lookup(tile,rows[0]):0
 const use=site.id==='samjung-hotel'?3:site.hospital||site.fire||site.civic||site.hall?5:original%8
 // Unsupported model-only dimensions are not surveyed building heights.
 if(site.source==='register'||site.source==='estimate'||site.source==='osm')
  return encode(use,site.height,site.source==='register')
 return original-original%8+use
}
export function themeColor(mode,code=0){
 if(mode==='use')return uses[code%8][1]
 const band=code>>3
 return !band?unknown:band<=5?heights[band-1]:estimates[band-6]
}
export async function loadThemes(version){
 const r=await fetch('metro-data/themes.bin'+version)
 if(!r.ok)throw Error(String(r.status))
 const {rows,overview}=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
 const lookup=(tile,id)=>rows[tile]?.charCodeAt(id)-32||0
 return mode=>{
  let key,draw
  function overviewFor(layers){
   const visible=Object.keys(overview).filter(k=>layers[k])
   if(!visible.length)return null
   if(key!==visible.join()){
    key=visible.join()
    draw=(ctx,{x0,z0,x1,z1})=>{
     for(const k of visible)for(const [code,points] of Object.entries(overview[k])){
      ctx.fillStyle=themeColor(mode,+code)
      for(let i=0;i<points.length;i+=2){
       const x=points[i],z=points[i+1]
       if(x>=x0&&x<=x1&&z>=z0&&z<=z1)ctx.fillRect(x-x0-24,z-z0-24,48,48)
      }
     }
    }
   }
   return draw
  }
  return {mode,overviewFor,color:(tile,id)=>themeColor(mode,lookup(tile,id)),site:s=>themeColor(mode,siteCode(s,lookup))}
 }
}
