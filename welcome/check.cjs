const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
for(const edition of ['Offline','Online']){
 const html=read(edition+'/MC_Pulse_'+edition+'.html')
 assert.match(html,/id="embedded-vault">null<\/script>/)
 assert(read('welcome/index.html').includes('MC_Pulse_'+edition+'.html'))
}
for(const file of ['index.html','demo.html']){
 for(const [,ref] of read('welcome/'+file).matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!ref.startsWith('https:')&&!ref.startsWith('#'))assert(fs.existsSync(path.resolve(__dirname,ref)),ref)
 }
}
assert.match(read('welcome/demo.html'),/sandbox="allow-scripts allow-modals"/)
for(const theme of ['Graphite','Aurora','Crystal'])for(const mode of ['light','dark'])assert(fs.existsSync(path.resolve(__dirname,'../docs/'+theme+'-'+mode+'.png')))
console.log('Checked both empty vaults, demo sandbox, site assets and six previews.')

assert.equal(read('index.html'),read('Offline/MC_Pulse_Offline.html').replace("if(location.protocol!=='file:'&&'serviceWorker' in navigator&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js')","// Hosted single-file build uses no service worker."),'Root must match Offline')
