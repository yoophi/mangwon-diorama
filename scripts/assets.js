import {cpSync,mkdirSync,readdirSync,copyFileSync,renameSync,statSync,existsSync,unlinkSync} from 'node:fs'
import {regions,gangnam} from '../src/regions.js'
for(const f of readdirSync('public'))if(f!=='tiles'&&f!=='map.json')cpSync('public/'+f,'dist/'+f,{recursive:true})
mkdirSync('dist/tiles',{recursive:true})
// A geometry worker may be writing the next ring. Only publish registered tiles.
const files=new Set()
for(const {id} of [...regions,gangnam]){
 files.add(id+'.webp')
 if(id!=='c')files.add(id+'.json')
}
// The shared terrain pass writes the registered map tiles.
for(const f of files){
 if(f.endsWith('.json')&&f!==gangnam.id+'.json')continue
 const src='public/tiles/'+f,dst='dist/tiles/'+f
 if(existsSync(dst)&&statSync(dst).mtimeMs>=statSync(src).mtimeMs&&statSync(dst).size===statSync(src).size)continue
 copyFileSync(src,dst+'.part')
 renameSync(dst+'.part',dst)
}
for(const f of readdirSync('dist/tiles'))if(!files.has(f)&&/^(x-?\d+z-?\d+|[ns]?[we]?|c|gangnam)\.(tmp\.)?(tmp|webp|json)$/.test(f))unlinkSync('dist/tiles/'+f)
