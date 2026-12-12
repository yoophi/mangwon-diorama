export const meters=([,floors,,height])=>height??((floors||2)*3.18+.5)
export function heightText(b){
 return (b[1]?b[1]+'층':'층수 미상')+' · '+(b[3]?'대장 '+b[3]:'추정 '+meters(b).toFixed(1))+' m'
}
