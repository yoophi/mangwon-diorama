import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {runInNewContext} from 'node:vm'

test('공유 모듈 변경 시 세 진입점이 갱신되고 컴파일 실패 시 직전 빌드가 보존된다',t=>{
 const dir=mkdtempSync(join(tmpdir(),'seoul-pages-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 mkdirSync(join(dir,'src'))
 for(const file of ['map-ui.css','map-controls.html','map-entry.html','atlas.html','metro.html','mangwon.html']){
  cpSync('src/'+file,join(dir,'src',file))
 }
 const source=(name,text)=>writeFileSync(join(dir,'src',name+'.js'),text)
 for(const name of ['entry','atlas','metro'])source(name,"import './shared.js'")
 const build=()=>execFileSync(process.execPath,[resolve('scripts/pages.js')],{cwd:dir,stdio:'pipe'})
 const snapshot=()=>Object.fromEntries(readdirSync(join(dir,'dist'),{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()).map(f=>[join(f.parentPath,f.name),readFileSync(join(f.parentPath,f.name),'utf8')]))
 source('shared','console.log(1)')
 build()
 const first=snapshot()
 source('shared','console.log(2)')
 build()
 const second=snapshot()
 for(const page of ['mangwon','atlas','metro']){
  const file=join(dir,'dist',page+'.html')
  assert.notEqual(first[file],second[file],page)
 }
 assert.equal(readdirSync(join(dir,'dist/chunks')).length,1)
 source('atlas','const =')
 assert.throws(build,/src\/atlas\.js/)
 assert.deepEqual(snapshot(),second)
})

test('청크 요청 실패 시 현재 지도 주소를 유지하고 한 번만 새로고침한다',()=>{
 const html=readFileSync('dist/metro.html','utf8')
 const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('retryMapLoad'))[1]
 const original='https://example.org/seoul-tour/metro.html?walk=yeonnam#v=42'
 const status={},requests=[]
 const location={href:original,replace:url=>requests.push(url.href)}
 const history={replaceState:(_,__,url)=>{location.href=url.href}}
 function load(){
  const window={}
  runInNewContext(script,{window,URL,location,history,document:{querySelector:()=>status}})
  return window.retryMapLoad()
 }
 assert.equal(load(),true)
 assert.ok(new URL(requests[0]).searchParams.has('_mapRetry'))
 location.href=requests[0]
 assert.equal(load(),false)
 assert.equal(location.href,original)
 assert.equal(requests.length,1)
 assert.match(status.textContent,/다시 시도/)
})
