// Offline conversion only. See docs/KENNEY-MODELS.md for the CC0 archives.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {unzipSync,zlibSync,unzlibSync} from 'three/addons/libs/fflate.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const directory=process.argv[2]
if(!directory)throw Error('Pass a directory containing the three Kenney ZIPs')
const loader=new GLTFLoader()
// Read the original atlas separately so the converter needs no browser.
loader.register(()=>({name:'geometry-only',loadMaterial:async()=>undefined}))
const base64=bytes=>Buffer.from(bytes).toString('base64')
// Blocky Characters 2.0 uses unfiltered, 8-bit indexed PNGs without alpha.
// Check that contract before sampling the palette. All skins share the same UV layout.
function characterAtlas(model){
 const ids='mabcefijklpq',columns=4,size=512,width=size*columns
 const pixels=Buffer.alloc(size*size*ids.length*4)
 for(const [i,id] of [...ids].entries()){
  const png=Buffer.from(model('Textures/texture-'+id+'.png'))
  const chunks=[]
  let palette
  for(let p=8;p<png.length;){
   const len=png.readUInt32BE(p),type=png.toString('ascii',p+4,p+8),data=png.subarray(p+8,p+8+len)
   if(type==='IHDR'&&data.toString('hex')!=='00000400000004000803000000'||type==='tRNS')throw Error('Unexpected character texture '+id)
   if(type==='PLTE')palette=data
   if(type==='IDAT')chunks.push(data)
   p+=len+12
  }
  const rows=unzlibSync(Buffer.concat(chunks))
  for(let y=0;y<size;y++){
   const row=1025*(y*2+1)
   if(rows[row]!==0)throw Error('Unexpected PNG filter '+id)
   for(let x=0;x<size;x++){
    const offset=4*((Math.floor(i/columns)*size+y)*width+(i%columns)*size+x)
    const k=rows[row+2*x+2]*3
    pixels[offset]=palette[k];pixels[offset+1]=palette[k+1];pixels[offset+2]=palette[k+2];pixels[offset+3]=255
   }
  }
 }
 return {ids,columns,size,atlas:base64(zlibSync(pixels))}
}
async function pack(file,name,texture,group){
 const archive=unzipSync(readFileSync(join(directory,file+'.zip')))
 const model=path=>archive['Models/GLB format/'+path]
 const {scene}=await loader.parseAsync(model(name+'.glb').buffer,'')
 scene.updateMatrixWorld()
 const batches={}
 scene.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  g.deleteAttribute('tangent')
  for(const [key,part] of Object.entries(group(o.name,g)))(batches[key]??=[]).push(part)
 })
 const parts={}
 for(const [key,list] of Object.entries(batches)){
  const g=mergeVertices(mergeGeometries(list))
  const {position,uv,normal}=g.attributes
  const round=(a,s)=>Array.from(a.array,v=>Math.round(v*s))
  parts[key]=[round(position,10000),round(normal,127),round(uv,10000),Array.from(g.index.array)]
 }
 const atlas=texture?{atlas:base64(model('Textures/'+texture+'.png'))}:characterAtlas(model)
 const data={name,...atlas,parts:base64(zlibSync(Buffer.from(JSON.stringify(parts))))}
 writeFileSync('src/kenney/'+name+'.json',JSON.stringify(data)+'\n')
}

await pack('blocky-characters','character-m',null,(name,g)=>({
 [name==='head'?'torso':name]:g
}))
await pack('car-kit','sedan','colormap',(name,g)=>{
 // Align +Z with the road's local +X. Fit the existing 4.28 × 1.87 m envelope.
 g.translate(0,0,.025).rotateY(Math.PI/2).scale(4.28/2.55,1.64/1.30,1.87/1.5)
 if(name!=='body')return {wheels:g}
 // Only the red paint swatch receives per-car colour. Keep glass and trim.
 const uv=g.attributes.uv,paint=[],trim=[]
 for(let i=0;i<g.index.count;i+=3){
  const tri=g.index.array.slice(i,i+3)
  const red=j=>Math.round(uv.getX(j)*512)===432&&Math.floor(uv.getY(j)*4)===1
  if(tri.every(red))paint.push(...tri)
  else if(tri.some(red))throw Error('Unexpected sedan paint UV')
  else trim.push(...tri)
 }
 if(!paint.length)throw Error('Missing sedan paint')
 const shell=g.clone().setIndex(paint)
 for(const i of new Set(paint))shell.attributes.uv.setY(i,uv.getY(i)+.25)
 return {paint:shell,trim:g.setIndex(trim)}
})
await pack('train','train-electric-subway-a','colormap',(_,g)=>({cab:g.translate(.0875,0,0)}))
