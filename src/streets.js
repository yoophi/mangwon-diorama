// A close-range mesh follows the same triangle surface as the terrain.
export function roads(T,D,h){
 const v=[],colors=[],color=new T.Color()
 function strip(x,z,X,Z,offset,width,lift,c){
  const len=Math.hypot(X-x,Z-z)
  if(len<.1)return
  const u=(Z-z)/len,w=(X-x)/len
  color.set(c)
  for(const j of [0,1,2,2,1,3]){
   const d=offset+(j%2-.5)*width
   const a=Math.min(1000,Math.max(-1000,(j>1?X:x)-u*d)),b=Math.min(1000,Math.max(-1000,(j>1?Z:z)+w*d))
   v.push(a,h(a,b)+lift,b);colors.push(color.r,color.g,color.b)
  }
 }
 for(const [p,width,name,one] of D.roads){
  if(width<3.5)continue
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[X,Z]=p[i],n=Math.ceil(Math.hypot(X-x,Z-z)/4.5),dx=(X-x)/n,dz=(Z-z)/n
   for(let j=0;j<n;j++){
    const a=x+j*dx,b=z+j*dz

    const draw=(...args)=>strip(a,b,a+dx,b+dz,...args)
    const y=width>7?.089:.057
    if(width>=6){
     for(const sign of [-1,1])draw((width*.5+.14)*sign,.28,y+.006,0xbfbdb3)
    }
    draw(0,width,y,width>=6?0x59616a:0x838483)
    if(width>=6){
     if(!one)draw(0,.135,y+.023,0xfbc462)
     for(const sign of [-1,1]){
      draw((width/2-.18)*sign,.12,y+.02,0xe9d9ab)
      if(width>10&&j%2===0)draw(width/4*sign,.15,y+.025,0xe3e6dd)
     }
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;return m
}
