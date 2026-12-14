export const meters=([,floors,,height,,,campus])=>height??campus?.height??((floors||2)*3.18+.5)
export function heightText(b){
 if(b[7])return b[1]+'층 · '+({register:'대장',osm:'OSM',estimate:'추정'})[b[7].source]+' '+b[3]+' m'
 if(b[6]?.assumed)return '층수 미상 · 추정 '+meters(b).toFixed(1)+' m'
 if(b[6]?.note)return b[6].note
 return (b[1]?b[1]+'층':'층수 미상')+' · '+(b[3]?'대장 '+b[3]:'추정 '+meters(b).toFixed(1))+' m'
}
export function provenance(b){
 if(b[7])return '공동주택 전용 모형 · '+({register:'서울시 표제부 높이',osm:'OpenStreetMap 높이',estimate:'층수 기반 추정 높이'})[b[7].source]
 if(b[6]?.assumed)return '대형 교사동의 층수 자료가 없어 '+b[6].assumed+'층으로 가정'
 if(b[6]?.osmFloors)return 'OpenStreetMap 층수 · 높이는 추정'
 if(b[6]?.note)return "캠퍼스 전용 모형"
 if(b[5]==='망원나들목체육관')return '주소와 면적으로 대조 · 시설 안내 2층, 대장 3층'
 if(b[3]!=null)return '서울시 표제부에 기록된 높이'
 return b[1]?b[1]+'층 × 3.18 m + 0.5 m로 계산':'층수 자료가 없어 2층으로 가정'
}
