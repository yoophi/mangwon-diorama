import {characters} from './kenney.js'
import {sizes} from './walk-giant.js'

const prefix='metro.walk.'
function read(key){
 try{return localStorage.getItem(prefix+key)}catch{return null}
}
export function saveWalkSetting(key,value){
 try{localStorage.setItem(prefix+key,String(value))}catch{}
}

// Shared links override only the requested option on this visit. Only explicit
// changes in the controls write a new default.
export function walkSettings(params){
 const allowed=['rear','first','bird']
 const mode=[params.get('camera'),read('camera')].find(v=>allowed.includes(v))||'rear'
 const giant=params.get('giant')
 const height=[giant===''?'150':giant,read('height')].find(v=>['0',...sizes.map(String)].includes(v))
 const character=[params.get('character'),read('character')].find(v=>characters.includes(v))||characters[0]
 const tilt=Number(read('tilt'))
 return {mode,character,passThrough:read('passThrough')==='true',height:Number(height)||0,tilt:Number.isInteger(tilt)&&tilt>=10&&tilt<=90?tilt:60}
}
