// Habit, illustrative crown width / height for mature trees, bark and seasonal leaf colours.
import {species} from './botany.js'
import {extraSpecies} from './species.js'

const habits={
 느티나무:['fan',1.03,0x725343],
 은행나무:['spire',.67,0x73604c],
 회화나무:['open',.99,0x675345],
 비술나무:['fan',.93,0x6b584d],
 소나무:['pine',.92,0x965536],
 반송:['pine',1.33,0x874f32],
 향나무:['column',.51,0x87513c],
 측백나무:['column',.45,0x754e39],
 중국굴피:['open',.82,0x705546,[0x9bc669,0x528344,0xd9ac43]],
 모감주나무:['round',.91,0x766252,[0x9ec757,0x9cb03f,0xe8a237]],
 물푸레나무:['open',.82,0x827463,[0x9cce69,0x5a8546,0xddac48]],
 음나무:['fan',.87,0x806952,[0x92ba58,0x537b39,0xd1953d]],
 살구나무:['round',1.02,0x7b4733,[0xffd9d4,0x74963d,0xe39033]],
 가중나무:['open',.75,0x74634e,[0x95bc66,0x637c42,0xd6ae44]],
 위성류:['round',1.1,0x7d5642,[0xe4b6be,0x829f73,0xc5a553]],
 굴참나무:['round',.92,0x554232,[0x99b65d,0x556d35,0xb06b31]]
}
export function profile({species:name,height,age,girth,crown}){
 const [habit,ratio,bark,palette]=habits[name]
 const old=Math.min(1,age/600)
 const width=crown??Math.max(girth*1.5,height*ratio*(.86+old*.28))
 return {habit,bark,old,width,evergreen:habit==='pine'||habit==='column',
  colors:palette??(species[name]||extraSpecies[name]).slice(5)}
}
