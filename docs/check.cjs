// Run from any directory with Node.js. No network or packages required.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const files=['.','.github','.github/ISSUE_TEMPLATE','docs','Offline','Online']
 .flatMap(dir=>fs.readdirSync(dir).filter(n=>n.endsWith('.md')).map(n=>path.join(dir,n)))
let count=0
for(const f of files){
 for(const [,link] of read(f).matchAll(/\]\(([^)\s]+)\)/g)){
  if(/^[a-z]+:/i.test(link))continue
  const [name,id]=decodeURIComponent(link).split('#')
  const dest=name?path.join(path.dirname(f),name):f
  assert.ok(fs.existsSync(dest),f+' missing '+link)
  if(id&&dest.endsWith('.md')){
   const headings=[...read(dest).matchAll(/^#+ (.+)$/gm)].map(m=>m[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'))
   assert.ok(headings.includes(id),f+' missing section '+link)
  }
  count++
 }
}
for(const name of ['CONTRIBUTING','PRIVACY','DISCLAIMER','SECURITY','THIRD_PARTY_NOTICES']){
 const f=name+'.md'
 for(const ed of ['Offline','Online'])assert.equal(read(f),read(ed+'/'+f),ed+' policy drift in '+f)
}
const guide=read('docs/FEATURES.md')
for(const row of read('guide/topics.txt').trim().split('\n')){
 const [title,route,how,example]=row.split('|')
 assert.ok(guide.includes('## '+title+'\n\n**'+route+'**\n\n'+how+'\n\n> **Example** · '+example),'Rebuild the guide for '+title)
}
console.log('PASS',files.length,'Markdown files,',count,'local links, policy copies and guide topics')
