const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')
for(const edition of ['Offline','Online']){
 const html=read(edition+'/MC_Pulse_'+edition+'.html')
 assert.match(html,/id="embedded-vault">null<\/script>/)
 assert(read('welcome/index.html').includes('MC_Pulse_'+edition+'.html'))
}
for(const file of ['index.html','demo.html','scroll.html','../guide/index.html']){
 for(const [,ref] of read('welcome/'+file).matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!ref.startsWith('https:')&&!ref.startsWith('#'))assert(fs.existsSync(path.resolve(__dirname,path.dirname(file),ref.split(/[?#]/)[0]||path.basename(file))),ref)
 }
}
assert.match(read('welcome/demo.html'),/sandbox="allow-scripts allow-modals allow-forms"/)
for(const theme of ['Graphite','Aurora','Crystal'])for(const mode of ['light','dark'])for(const prefix of ['','phone-'])assert(fs.existsSync(path.resolve(__dirname,'../docs/'+prefix+theme+'-'+mode+'.png')))
console.log('Checked both empty vaults, demo sandbox, site assets and twelve previews.')

assert(read('index.html').replaceAll('\r\n','\n')===require('./host.cjs')(),'Rebuild Pages using node welcome/host.cjs')
