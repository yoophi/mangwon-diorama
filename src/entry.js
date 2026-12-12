import {gallery} from './fallback.js'
const scene=document.querySelector('#scene')
scene.addEventListener('webglcontextlost',e=>{e.preventDefault();gallery()})
scene.addEventListener('webglcontextrestored',()=>location.reload())
if(!window.WebGL2RenderingContext)gallery()
else import('./main.js').catch(err=>{console.error(err);gallery()})
