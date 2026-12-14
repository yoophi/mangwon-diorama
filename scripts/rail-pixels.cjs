// Count solid line interiors on the 3D surface with a small colour tolerance.
module.exports=function railPixels(){
 const gl=document.querySelector('#scene').getContext('webgl2')
 const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*h*4)
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p)
 let green=0,ochre=0
 for(let i=0;i<p.length;i+=4){
  if(p[i]<4&&Math.abs(p[i+1]-168)<3&&Math.abs(p[i+2]-77)<3)green++
  if(Math.abs(p[i]-205)<3&&Math.abs(p[i+1]-124)<3&&Math.abs(p[i+2]-47)<3)ochre++
 }
 return [green,ochre]
}
