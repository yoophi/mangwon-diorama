// One compact palette index per footprint. Use source coordinates before
// rounding or simplifying, so the same house keeps its finish across maps.
const walls=[0xd9c7b6,0xe2d7c7,0xb6bcbc,0xd4c2b6,0xc99981,0xc2c4be,0xbbc5c5,0xe6ddd2,
 0xae6753,0xa16150,0xbd8168,0x99574a,0xeadfce,0xd3d6cf,0xc0cacf,0xefe9da,0x687666,0xd5bda2,0xe7dbc4,0xbb7964,0xc3cecc,0xd4cbbb]
const roofs=[0x8da196,0x739489,0xb28d7a,0x928e87,0x819b98,0xb7a38e,0xa67863,0x978978,
 0xabb8b9,0xabb2af,0x9caca8,0xb9b6ae,0xb3bdc1,0x577e7b,0x586974,0x8baa62]
export function finishCode([p,f,k,,,name,campus]){
 if(name==='망원나들목체육관')return 16*16+12
 const [x,z]=p[0]
 let h=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)^p.length
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 if(campus){
  if(campus.kind==='ecc')return 20*16+15
  if(campus.kind==='gate')return 20*16+14
  if(campus.kind==='hall')return 19*16+11
  if(campus.kind==='underwood')return 21*16+6
  if(campus.kind==='portico')return 12*16+11
  if(campus.kind)return 21*16+14
  return (17+(h&3))*16+13+((h>>>8)&1)
 }
 const wall=k.includes('벽돌')?8+(h&3):f>7?12+(h&3):h&7
 return wall*16+(f>7?8+((h>>>8)&3):(h>>>8)&7)
}
export const wallColor=id=>walls[id>>4]
export const roofColor=id=>roofs[id&15]
