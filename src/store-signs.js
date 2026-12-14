import * as T from 'three'

// One shared, mipmapped lightbox atlas. Only the main thread creates a canvas.
// Each panel uses a 5:1 image with a gutter above and below the lettering.
export const storeBrands=['CU','7-ELEVEN','GS25','emart24','STARBUCKS',"McDonald's",'LOTTERIA','BURGER KING','KFC']
const rowHeight=144,atlasHeight=storeBrands.length*rowHeight
const atlasV=(row,t)=>1-(row*rowHeight+136-t*128)/atlasHeight
let atlas
export function storeAtlas(){
 if(atlas)return atlas
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=atlasHeight
 const ctx=canvas.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 function rect(x,y,w,h,color){
  ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
 }
 function text(s,x,y,size,color){
  ctx.fillStyle=color;ctx.font='900 '+size+'px Arial, sans-serif'
  ctx.fillText(s,x,y,450)
 }
 rect(0,0,640,144,'#62229a')
 rect(0,8,640,14,'#a6d638')
 rect(0,111,640,25,'#a6d638')
 ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(216,11,208,122,60);ctx.fill()
 text('C',286,79,94,'#76b829');text('U',354,79,94,'#692799')
 ctx.translate(0,144)
 rect(0,0,640,144,'#fffdf4')
 for(const [y,c] of [[21,'#f77b20'],[58,'#129361'],[95,'#d82a2e']])rect(0,y,640,28,c)
 rect(234,8,172,128,'#007453')
 ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(266,14,108,116,10);ctx.fill()
 text('7',320,82,121,'#e63423');rect(290,28,59,14,'#ff8420')
 rect(270,70,100,24,'#fff');text('ELEVEN',320,84,23,'#007453')
 ctx.translate(0,144)
 rect(0,0,640,144,'#11416e')
 rect(0,12,640,9,'#1acbe3');rect(0,124,640,8,'#1acbe3')
 text('GS',267,80,96,'#fff');text('25',390,80,96,'#4fe0f6')
 // Keep the outer 80 pixels free of letters for the blank side bands.
 function panel(color){
  ctx.translate(0,rowHeight)
  rect(0,0,640,rowHeight,color)
 }
 panel('#292a2d')
 rect(0,118,640,15,'#ffb900')
 text('emart',264,70,94,'#ffbd12');text('24',448,70,94,'#ffffff')
 panel('#123c31')
 rect(0,120,640,10,'#007c54')
 text('STARBUCKS',320,77,73,'#fffdf2')
 panel('#ba1719')
 ctx.beginPath()
 ctx.moveTo(105,114)
 ctx.bezierCurveTo(105,0,150,-4,150,106)
 ctx.bezierCurveTo(150,-4,195,0,195,114)
 ctx.lineWidth=15;ctx.strokeStyle='#ffca08';ctx.stroke()
 text("McDonald's",380,80,60,'#fff')
 panel('#ed1b26')
 rect(0,117,640,11,'#ffad20')
 text('LOTTERIA',320,76,86,'#fff')
 panel('#fff0d4')
 rect(0,8,640,16,'#f6891e');rect(0,120,640,16,'#f6891e')
 text('BURGER KING',320,78,64,'#bd2512')
 panel('#be162b')
 for(const x of [124,175,438,489])rect(x,9,27,126,'#fffaf3')
 ctx.save()
 ctx.transform(1,0,-.14,1,11,0)
 text('KFC',320,82,104,'#fff')
 ctx.restore()
 atlas=new T.CanvasTexture(canvas)
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
 return atlas
}

// Reserve a single shop bay. Use the same storey grid as the facade shader.
export function storePanel(ring,[edge,bay,label,level,before=0,after=0,shape],bottom,top,floors,onlySign=true){
 const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length]
 const length=Math.hypot(u-x,v-z),pitch=length/Math.max(1,Math.round(length/3.8))
 const width=Math.min(4.2,pitch-.24),rise=(top-bottom)/floors
 const height=Math.min(width/5,rise*.245),floor=level||1
 const y=bottom+rise*(floor-1)+Math.min(4.35,rise)-height/2-.05
 const area=ring.reduce((s,[a,b],i)=>{
  const [c,d]=ring[(i+1)%ring.length]
  return s+a*d-b*c
 },0)
 const sign=area<0?1:-1,dx=(u-x)/length,dz=(v-z)/length
 const along=pitch*(bay+.5),cx=x+dx*along,cz=z+dz*along
 const nx=-dz*sign,nz=dx*sign
 const row=storeBrands.indexOf(label)
 // Extensions are centimetres along the polygon edge, independent of its winding.
 const start=along-width/2-(onlySign?before/100:0)
 const end=along+width/2+(onlySign?after/100:0)
 const span=end-start,shift=sign*((start+end)/2-along)
 const panel={edge,cx,cz,nx,nz,y,width,height,start,end,span,shift,angle:Math.atan2(dz,dx),floor,row}
 if(onlySign&&shape==='corner'){
  panel.edges=[(edge+ring.length-1)%ring.length,edge,(edge+1)%ring.length]
  panel.path=cornerPath(ring,panel,sign)
 }
 return panel
}

export function drawStorePanel(panel,box,vertex){
 const {cx,cz,nx,nz,y,width,height,angle,row,span,shift}=panel
 box(cx+.105*nx+shift*nz,y,cz+.105*nz-shift*nx,span+.06,height+.06,.23,0x253439,angle)
 for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){
  // Keep the logo at its original scale and location inside a single continuous face.
  const d=(a-.5)*span+shift
  vertex(cx+.232*nx+d*nz,y+(b-.5)*height,cz+.232*nz-d*nx,0xffffff,.5+d/width,atlasV(row,b))
 }
}

// Sweep a lightbox across the two street walls and their chamfer. The front
// turns around the wall vertices, with a single uninterrupted logo on the door.
function cornerPath(ring,{edges,width},sign){
 const path=[]
 let previous
 for(const [k,edge] of edges.entries()){
  const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length]
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
  const nx=-dz*sign,nz=dx*sign
  const at=(a,b,fx,fz,s)=>path.push({x:a,z:b,frontX:a+.25*fx,frontZ:b+.25*fz,s})
  const stripe=.5+(k===2 ? .375 : -.375)*sign
  if(previous){
   const angle=Math.atan2(previous.nz,previous.nx)
   const turn=Math.atan2(previous.nx*nz-previous.nz*nx,previous.nx*nx+previous.nz*nz)
   for(let j=1;j<=6;j++){
    const a=angle+turn*j/6
    at(x,z,Math.cos(a),Math.sin(a),k===1 ? .5-sign*len/(2*width) : stripe)
   }
  }else at(x+.12*dx,z+.12*dz,nx,nz,stripe)
  const inset=k===2 ? .12 : 0
  at(u-inset*dx,v-inset*dz,nx,nz,k===1 ? .5+sign*len/(2*width) : stripe)
  previous={nx,nz}
 }
 return path
}

export function drawCornerPanel({path,y,height,row},emit){
 const face=(p,t)=>[p.frontX,y+(t-.5)*height,p.frontZ,0xffffff,p.s,atlasV(row,t)]
 const trim=(p,t,front)=>[front?p.frontX:p.x,y+(t-.5)*height,front?p.frontZ:p.z,0x253439]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  emit(true,[face(a,0),face(a,1),face(b,1),face(b,0)])
  for(const t of [0,1]){
   const rim=[trim(a,t,false),trim(a,t,true),trim(b,t,true)]
   if(a.x!==b.x||a.z!==b.z)rim.push(trim(b,t,false))
   emit(false,rim)
  }
 }
 for(const p of [path[0],path.at(-1)])emit(false,[trim(p,0,false),trim(p,1,false),trim(p,1,true),trim(p,0,true)])
}
