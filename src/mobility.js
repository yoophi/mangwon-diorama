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
