import {readFileSync,writeFileSync} from 'node:fs'

// Keep controls in the initial HTML, including the non-WebGL photo viewer.
const read=file=>readFileSync('src/'+file,'utf8')
const css=read('map-ui.css'),controls=read('map-controls.html')
for(const page of ['mangwon.html','atlas.html']){
 const html=read(page).replace('<!-- map-ui -->','<style>\n'+css+'</style>')
  .replace('<!-- map-controls -->',controls)
 writeFileSync('dist/'+page,html)
}
