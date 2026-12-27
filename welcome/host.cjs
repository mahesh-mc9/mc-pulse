// Build the Pages entry point without modifying the tagged Offline file.
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replaceAll('\r\n','\n')
function build(){
 let html=read('../Offline/MC_Pulse_Offline.html')
 function replace(pattern,value){
  if(!pattern.test(html))throw Error('Offline template changed: '+pattern)
  html=html.replace(pattern,()=>value)
 }
 replace(/if\(location.protocol!=='file:'&&'serviceWorker' in navigator.*register\('\.\/sw.js'\)/,'// No service worker in hosted mode')
 replace(/ hero\.after\(launch\)/,' hero.after(launch)\n'+read('health.js'))
 replace(/ launch\.after\(intro\)/,read('first-run.js'))
 replace(/<\/head>/,'<style>'+read('first-run.css')+'</style></head>')
 return html
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../index.html'),build())
module.exports=build
