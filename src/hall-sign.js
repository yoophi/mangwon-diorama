// Original single-stroke lettering for the 25 entrance signs. Unit coordinates
// run top to bottom. Quads share the lit facade batch, without a font or texture.
const strokes={
 'ᄀ':['009099'],'ᄂ':['000999'],'ᄃ':['90000999'],'ᄅ':['009095050999'],
 'ᄆ':['0090990900'],'ᄇ':['00099990','0595'],'ᄉ':['404309','4399'],
 'ᄌ':['0090','404409','4499'],'ᄎ':['3070','0393','434609','4699'],
 'ᄑ':['0090','0999','2029','7079'],
 'ᅡ':['3039','3595'],'ᅣ':['3039','3393','3797'],'ᅢ':['1019','1595','9099'],
 'ᅥ':['0595','9099'],'ᅧ':['0393','0797','9099'],'ᅵ':['5059'],
 'ᅩ':['0999','5059'],'ᅭ':['0999','3039','7079'],'ᅮ':['0090','5059'],'ᅳ':['0595']
}
const finals={'ᆼ':'ᄋ','ᆨ':'ᄀ','ᆫ':'ᄂ','ᆷ':'ᄆ'}
export function hallSign(name,size,quad){
 for(const [i,ch] of [...name].entries()){
  const [first,vowel,last]=ch.normalize('NFD')
  function glyph(letter,x,y,w,h){
   function point(a,b){return [size*(i-name.length/2+.1+.8*(x+a*w)),size*(.45-.9*(y+b*h))]}
   function line([a,b],[c,d]){
    const t=.041*size/Math.hypot(a-c,b-d),u=(b-d)*t,v=(c-a)*t
    quad([a+u,b+v],[c+u,d+v],[c-u,d-v],[a-u,b-v])
   }
   if(letter==='ᄋ'){
    const at=j=>point(.5+.5*Math.cos(j*Math.PI/6),.5+.5*Math.sin(j*Math.PI/6))
    for(let j=0;j<12;j++)line(at(j),at(j+1))
   }else for(const path of strokes[letter]){
    const at=j=>point(+path[j]/9,+path[j+1]/9)
    for(let j=2;j<path.length;j+=2)line(at(j-2),at(j))
   }
  }
  const h=last?.56:1
  if('ᅩᅭᅮᅳ'.includes(vowel)){
   glyph(first,.15,0,.7,h*.58)
   glyph(vowel,0,h*.73,1,h*.27)
  }else if('ᅪᅯ'.includes(vowel)){
   glyph(first,0,0,.52,h*.58)
   glyph(vowel==='ᅪ'?'ᅩ':'ᅮ',0,h*.73,.6,h*.27)
   glyph(vowel==='ᅪ'?'ᅡ':'ᅥ',.68,0,.32,h)
  }else{
   glyph(first,0,.05,.54,h-.1)
   glyph(vowel,.69,0,.31,h)
  }
  if(last)glyph(finals[last],.16,.7,.68,.3)
 }
}
