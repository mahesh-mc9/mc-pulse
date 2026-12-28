// Pure local release checks. Run inside an edition with the existing browser test tools.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {edition,output}=require('../project.json')
const root=path.resolve(__dirname,'..')
function run(...args){execFileSync(process.execPath,args,{cwd:root,stdio:'inherit'})}
run('build.cjs','--check')
const html=fs.readFileSync(path.join(root,output),'utf8')
const vaults=[...html.matchAll(/id="embedded-vault">([^<]*)<\/script>/g)]
assert.deepEqual(vaults.map(m=>m[1]),['null'])
const sibling=path.join(root,'..',edition==='Offline'?'Online':'Offline')
if(fs.existsSync(path.join(sibling,'project.json'))){
 for(const dir of ['src','ui','styles']){
 const differences={src:['manual.js','command.js','planner.js','storage.js','workspace.js','assistant.js','sync.js','local.js','adapter.js'],ui:['motion.js','mount.js','shell.html'],styles:[]}[dir]
 const files=new Set([...fs.readdirSync(path.join(root,dir)),...fs.readdirSync(path.join(sibling,dir))])
 const read=(base,k)=>fs.readFileSync(path.join(base,dir,k),'utf8').replaceAll('\r\n','\n').trim()
 for(const k of files)if(!differences.includes(k))assert.equal(read(root,k)===read(sibling,k),true,'Edition drift in '+dir+'/'+k)
 }
 const guide=fs.readFileSync(path.join(root,'src/manual.js'),'utf8')
 assert.equal(guide.includes('Optional model connection'),edition==='Online')
 assert.ok(guide.includes('Where is Advanced tools?'))
 console.log('PASS common source files match across editions')
}
for(const suite of ['run','release-unit',...(edition==='Online'?['sync-test']:[]),'release-browser','pages','periods','quality','finance','browser','seven','upgrades','touch','everyday','performance'])run('tests/'+suite+'.cjs')
console.log('PASS release checks for',edition)
