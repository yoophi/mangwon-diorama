// The cadastral outline covers a parking level. Its top is open to the sky.
// Reconstruct the visible strip along the two endpoints of its long edge.
export function promenade(p,h,box,tree){
 const [x0,z0]=p.at(-2),[x1,z1]=p.at(-3)
 const a=Math.atan2(z1-z0,x1-x0),u=Math.cos(a),v=Math.sin(a)
 const at=(t,w)=>[x0+u*t-v*w,z0+v*t+u*w]
 // Keep court stripes on one horizontal plane with the playing surface.
 let courtY
 function plank(t,w,y,len,depth,height,c,rot=0){
  const [x,z]=at(t,w)
  box(x,(courtY??h(x,z))+y,z,len,height,depth,c,a+rot)
 }
 for(let i=1;i<380;i+=2){
  const green=i>142&&i<340
  plank(i,9,.19,2.06,17.9,.4,green?0x829972:0xb9b5a5)
  plank(i,1.35,.45,2.08,2.3,.14,0xd4cbb8)
  plank(i,17.6,.63,2.09,.48,.59,0xadaba3)
  if(green)plank(i,8.7+Math.sin(i*.15)*2.6,.46,2.65,2.75,.14,0xd4ba91,Math.cos(i*.15)*.34)
 }
 for(let i=148;i<337;i+=8)tree(...at(i,i%16<8?4:14),.72)
 // Four court markings approximate the aerial layout. No occupancy is implied.
 for(const t of [4,43,83,136]){
  plank(t,16.9,4.2,.22,.22,7.5,0x6a716f)
  plank(t,16.6,8.05,1.25,.65,.42,0xd2d6d2)
 }
 for(let i=0;i<4;i++){
  const t=19+i*34
  courtY=Math.max(...[-16,0,16].flatMap(dt=>[1.5,9,16.5].map(w=>h(...at(t+dt,w)))))
  plank(t,9,.5,33,15,.18,0x9eac88)
  plank(t,9,.61,23.77,10.97,.08,0x719986)
  for(const sign of [-1,1]){
   for(const w of [4.115,5.485])plank(t,9+sign*w,.68,23.77,.105,.03,0xf1eeda)
   for(const d of [6.4,11.88])plank(t+sign*d,9,.68,.105,d>7?11:8.23,.03,0xf1eeda)
  }
  plank(t,9,.69,12.8,.1,.03,0xf1eeda)
  plank(t,9,1.13,.08,11.8,.92,0x556460)
  plank(t,9,1.62,.13,11.8,.075,0xe9e9db)
 }
}
