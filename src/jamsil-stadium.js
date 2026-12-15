import {rect} from './tour-shell.js'

// The two municipal rows form one bowl. Long axis is site-local X.
export function olympicStadium(k){
 const {s,far,near,fine,skin,ring,cap,beam,box}=k
 const n=far?16:near?(fine?108:54):32
 const {w,d,height:h}=s
 const grey=0xbab9ae,ivory=0xf1ebdb,glass=0x344c5b
 const point=(a,r,y)=>[w/2*r*Math.cos(a),y,d/2*r*Math.sin(a)]
 const row=(r,y,amp=0)=>ring(a=>point(a,r,y-amp*Math.cos(2*a)),n)
 const tier=(t,y)=>ring(a=>[(99+(w*.456-99)*t)*Math.cos(a),y,(64+(d*.456-64)*t)*Math.sin(a)],n)
 const floor=tier(0,1)
 cap(floor.map(([x,,z])=>[x,z]),1,0x648f51)
 // In atlas only one of the two terrain tiles is present at a time.
 if(s.districtBase)skin([row(.88,s.districtBase),row(.88,-s.depth)],0xaa9176)
 skin([row(.88,-s.depth),row(.96,24)],glass,true,true)
 skin([row(.96,24),row(1,h-4,4),row(.77,h-7,4),row(.77,h-8,4)],0x788492)
 skin([floor,tier(0,3)],grey)
 const steps=far?1:fine?26:near?10:5
 for(let j=0;j<steps;j++){
  const t=j/steps,u=(j+1)/steps,b=3+20*t,y=3+20*u
  const c=t<.28?0xb45237:t<.52?0x4283b6:0xd16942
  const p=tier(t,b),q=tier(u,y)
  skin(near?[p,tier(t,y),q]:[p,q],j===steps/2?grey:c)
 }
 skin([tier(1,23),row(.96,24)],grey)
 // Two straights and two semicircles around a 105 x 68 m pitch.
 const track=r=>Array.from({length:n},(_,i)=>{
  const side=i<n/2?1:-1,a=Math.PI*((i%(n/2))/(n/2-1)-.5)
  return [side*(42.2+r*Math.cos(a)),side*r*Math.sin(a)]
 })
 cap(track(46.3),1.09,0xb56248)
 cap(track(36.5),1.17,0x659650)
 if(far)return
 for(const y of [7,15,21])skin([row(.89+y/300,y),row(.89+y/300,y+1.4)],grey)
 for(let i=0;i<54;i+=near?1:3){
  const a=i*Math.PI/27,peak=h-4-4*Math.cos(2*a)
  beam(point(a,.88,0),point(a,.968,24),1.85,ivory)
  if(!near)continue
  beam(point(a,.968,24),point(a,1,peak-.98),1.42,grey)
  beam(point(a,1,peak-.92),point(a,.77,peak-3.6),1.65,i%4?grey:ivory)
  const [x,,z]=point(a,.91,2)
  box(x,2.7,z,2.3,4.9,4.6,0x223c45,false,a)
 }
 for(let i=0;i<10;i++)cap(rect((i-4.5)*10.5,0,10.5,68),1.23,i%2?0x538943:0x62954d)
 const line=(x,z,w,d)=>box(x,1.32,z,w,.08,d,ivory)
 for(const j of [-1,1]){
  line(0,j*34,105,.4)
  line(j*52.5,0,.4,68)
  line(j*36,0,.35,40.3)
  for(const sign of [-1,1])line(j*44.25,sign*20.15,16.5,.35)
 }
 line(0,0,.32,68)
 if(!near)return
 const hoop=r=>ring(a=>[r*Math.cos(a),1.34,r*Math.sin(a)],24)
 skin([hoop(9),hoop(9.3)],ivory)
 for(let i=0;i<=8;i++){
  const r=36.5+1.22*i
  k.join(track(r),track(r+.14),1.14,1.14,ivory)
 }
 const low=tier(0,3.38),high=tier(1,23.4),mid=tier(.51,13.75)
 for(let i=0;i<n;i+=fine?4:2){
  beam(low[i],high[i],.93,ivory)
  const [x,y,z]=mid[i]
  box(x,y,z,2.2,1.1,3.1,glass,false,Math.atan2(z,x))
 }
 for(const side of [-1,1]){
  for(const z of [-3.66,3.66])box(52.5*side,2.55,z,.17,2.44,.17,ivory)
  box(52.5*side,3.77,0,.18,.17,7.5,ivory)
 }
}
