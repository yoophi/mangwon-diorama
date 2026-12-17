import {lockPageZoom} from './page-zoom.js'
import {gallery} from './fallback.js'
lockPageZoom(window)
const scene=document.querySelector('#scene')
scene.addEventListener('webglcontextlost',e=>{e.preventDefault();gallery()})
scene.addEventListener('webglcontextrestored',()=>location.reload())
if(!window.WebGL2RenderingContext)gallery()
else import('./main.js').catch(err=>{
 if(err instanceof TypeError&&window.retryMapLoad?.())return
 console.error(err)
 gallery()
})
