// Keep the observed hourly ratios independent of camera and playback speed.
export function sensor(name){
 if(name==='강변북로')return 'B-36'
 if(name==='선유로'||name==='서부간선로'||name==='성산대교')return 'C-04'
 if(name==='농수산시장로'||name==='월드컵대교')return 'C-02'
 return 'D-16'
}
export function density(station,minute){
 const hour=Math.floor(minute/60)%24
 return station.rate[hour]/Math.max(...station.rate)
}
export function setDemand(cars,stations,minute){
 const ratios=Object.fromEntries(Object.entries(stations).map(([id,data])=>[id,density(data,minute)]))
 let count=0
 for(const car of cars){
  car.active=!!car.key||car.rank<ratios[car.station]
  if(car.active)count++
 }
 return count
}
export function isStationSegment(points,name){
 if(name!=='월드컵로')return false
 // Only the central segment is replaced by the four-lane station simulation.
 const zs=[points[0][1],points.at(-1)[1]]
 return Math.min(...zs)===-317.5&&Math.max(...zs)===103.6
}
export function demandByHour(cars,stations){
 const copy=cars.map(({station,rank,key})=>({station,rank,key}))
 return Array.from({length:24},(_,h)=>setDemand(copy,stations,h*60))
}

// Reflect along the same checked path, preserving distance at both ends.
export function advanceWalker(ped,dt){
 const L=ped.line.length
 if(!L)return
 const speed=Math.abs(ped.v)
 const phase=((ped.v<0?2*L-ped.t:ped.t)+speed*dt)%(2*L)
 ped.t=Math.min(phase,2*L-phase)
 ped.v=phase<L?speed:-speed
}

// Limit each step before moving. A following car must never jump the queue.
export function stationStep(car,lane,stop,red,dt){
 const dir=Math.sign(car.v)
 let step=Math.abs(car.v)*dt
 const remaining=(stop-car.t)*dir
 if(red&&remaining>=0)step=Math.min(step,remaining)
 for(const other of lane){
  if(!other.active||other.lane!==car.lane)continue
  const ahead=(other.t-car.t)*dir
  const gap=6+(car.key===5?3.3:0)+(other.key===5?3.3:0)
  if(ahead>0)step=Math.min(step,Math.max(0,ahead-gap))
 }
 return dir*step
}
