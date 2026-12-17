import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {relative} from 'node:path'
import {buildSync} from 'esbuild'
import {regions} from '../src/regions.js'

// A fresh Pages build has no local NGII exports. Advertise complete sets only.
const present=name=>existsSync('dist/'+name)
const tiled=dir=>regions.every(q=>present(dir+'/'+q.id+'.bin'))
const roads=present('ngii-roads/overview.bin')&&tiled('ngii-roads')
const ngiiAssets={roads,details:roads&&tiled('ngii-roads/details'),
 water:present('hydro/land.webp')&&present('hydro/vectors.bin')}

// Finish compiling all three entry points before touching the last good bundles.
const feed=process.env.TRAFFIC_FEED||''
if(feed){
 const u=new URL(feed)
 if(u.protocol!=='https:'||u.search||u.hash||u.username||u.password)throw Error('Use a public HTTPS traffic feed without credentials')
}
const {outputFiles}=buildSync({
 define:{TRAFFIC_FEED:JSON.stringify(feed),NGII_ASSETS:JSON.stringify(ngiiAssets)},
 entryPoints:{viewer:'src/entry.js',atlas:'src/atlas.js',metro:'src/metro.js'},
 bundle:true,splitting:true,format:'esm',minify:true,legalComments:'linked',
 chunkNames:'chunks/[name]-[hash]',outdir:'dist',write:false
})
const files=new Map(outputFiles.map(f=>[relative('dist',f.path),f.contents]))
const read=file=>readFileSync('src/'+file,'utf8')
const css=read('map-ui.css'),controls=read('map-controls.html'),script=read('map-entry.html')
const pages=new Map()
for(const [page,entry] of [['mangwon','viewer.js'],['atlas','atlas.js'],['metro','metro.js']]){
 // esbuild includes hashed chunk paths in the entry, so dependency changes also invalidate it.
 const hash=createHash('sha256').update(files.get(entry)).digest('hex').slice(0,16)
 const html=read(page+'.html').replace('<!-- map-ui -->','<style>\n'+css+'</style>')
  .replace('<!-- map-controls -->',controls)
  .replace('<!-- map-entry -->',script.replace('__ENTRY__',entry+'?v='+hash))
 pages.set(page+'.html',html)
}
pages.set('index.html',pages.get('metro.html'))

// Publish dependencies first. Only retire obsolete generated chunks after the HTML is ready.
mkdirSync('dist/chunks',{recursive:true})
for(const [name,data] of files)if(name.startsWith('chunks/'))writeFileSync('dist/'+name,data)
for(const [name,data] of files)if(!name.startsWith('chunks/'))writeFileSync('dist/'+name,data)
for(const [name,html] of pages)writeFileSync('dist/'+name,html)
for(const name of readdirSync('dist/chunks')){
 if(/^(?:main|chunk)-[\w-]+\.js(?:\.LEGAL\.txt)?$/.test(name)&&!files.has('chunks/'+name))unlinkSync('dist/chunks/'+name)
}
