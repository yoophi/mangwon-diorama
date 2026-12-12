// Run after the build with node scripts/coverage.js
import {regions,neighbors} from '../src/regions.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const load=key=>JSON.parse(readFileSync('dist/'+key+'.json'))
const fmt=n=>n.toLocaleString('ko-KR')
const sum=[0,0,0,0,0,0,0]
const rows=[]
let links=0,empty=0,blank=0,low=Infinity,high=-Infinity
for(const t of [...regions].sort((a,b)=>a.z-b.z||a.x-b.x)){
 const d=load(t.id==='c'?'map':'tiles/'+t.id)
 const heights=d.terrain.flat()
 const min=Math.min(...heights),max=Math.max(...heights)
 low=Math.min(min,low);high=Math.max(max,high)
 const trees=d.street??load('trees')
 const n=d.buildings.length,register=d.buildings.filter(b=>b[3]>0).length
 const unknown=d.buildings.filter(b=>!b[1]&&!b[3]).length
 const counts=[n,register,n-register-unknown,unknown,trees.length,d.roads.length,(d.walks??load('walks')).length]
 if(!trees.length)empty++
 if(!n)blank++
 counts.forEach((q,i)=>sum[i]+=q)
 links+=neighbors(t).filter(d=>!d.center&&d.target).length
 const url='https://yoophi.github.io/mangwon-diorama/atlas.html#'+t.id
 rows.push('| ['+t.name+']('+url+') | '+[t.x/2000,t.z/2000,...counts.map(fmt),min+'~'+max].join(' | ')+' |')
}
const n=regions.length
assert.equal(sum[0],sum[1]+sum[2]+sum[3])
const md=[
 '# 서울 입체지도 자료 범위',
 '',
 '망원 기준 '+n+'칸을 북서쪽에서 동쪽으로 한 줄씩 정리했다. 동쪽은 x, 남쪽은 z가 증가한다. 한 칸은 2 × 2 km이며 [강남대로 374](https://yoophi.github.io/mangwon-diorama/atlas.html?gangnam)는 집계에서 제외했다. 구역명은 찾기 쉬운 대표 지명이며 행정경계와 일치하지 않는다.',
 '',
 '건물 '+fmt(sum[0])+'조각 중 대장 높이가 있는 비율은 '+(100*sum[1]/sum[0]).toFixed(1)+'%다. 나머지는 층수로 추정하거나 층수가 없을 때 두 층으로 가정했다. 경계를 넘은 건물은 양쪽에서 집계한다. 도로와 보행로는 잘린 선 묶음 수다. 모형의 차량 수와 시간대별 통행량은 서로 다른 값이다.',
 '',
 '서울시 가로수 기록이 없는 곳은 '+empty+'칸, 건물 윤곽이 없는 곳은 '+blank+'칸이다. 자료가 비었다고 현장에 시설이나 나무가 없다고 볼 수 없다. 녹지 연출용 나무는 가로수 좌표에서 제외했다. 지표는 보정된 격자의 최솟값과 최댓값이다.',
 '',
 '이동 가능한 방향은 왕복을 따로 세어 '+fmt(links)+'개다. [자료 출처와 한계](EXPANSION.md)를 함께 확인할 수 있다.',
 '',
 '| 구역 열기 | x | z | 건물 조각 | 대장 높이 | 층수 추정 | 층수 미상 | 가로수 | 도로 | 보행로 | 지표 m |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
 '| 전체 | | | '+sum.map(fmt).join(' | ')+' | '+low+'~'+high+' |',
 ...rows,''
].join('\n')
writeFileSync('COVERAGE.md',md)
console.log(n,links,sum,low,high,empty,blank)
