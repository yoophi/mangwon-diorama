import models from './yeoksam.json' with {type:'json'}

const details={
 'science-centre':{name:'한국과학기술회관',layer:'other',palette:'silver',number:22,
  feature:'1관 13층 57.04 m · 2관 11층 52.87 m',alias:'역삼동 635-2 635-4 과총 KOFST 사이언스플라자'},
 'youth-library':{name:'국립어린이청소년도서관',layer:'business',palette:'cream',number:21,
  feature:'본관 4층 20.9 m',alias:'역삼동 635-1 어린이 도서관 NLCY'}
}
export const yeoksam=models.map(s=>{
 const detail=details[s.id],address='강남구 테헤란로7길 '+detail.number
 return {...s,...detail,address,alias:detail.alias+' '+address,yeoksam:true,
  width:Math.ceil(Math.hypot(s.w,s.d))+10,frame:s.w+10}
})
