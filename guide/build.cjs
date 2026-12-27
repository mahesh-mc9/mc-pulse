// Run from the repository root before rebuilding both editions.
const fs=require('node:fs')
const read=n=>fs.readFileSync(n,'utf8').replaceAll('\r\n','\n')
const rows=read('guide/topics.txt').trim().split('\n').map(line=>line.split('|'))
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function manual(online){
 return '<div class="mc-book"><label>Find a feature<input type="search" placeholder="Try Settings, refund or backup" autocomplete="off"></label><div role="status"></div>'+
 rows.filter(([,route])=>online||!route.startsWith('Online →')).map(row=>{
 const [name,path,how,example]=row.map(safe)
 return '<details><summary>'+name+'</summary><small>'+path+'</small><p>'+how+'</p><aside><strong>Example</strong> · '+example+'</aside></details>'
 }).join('\n')+'</div>'
}
for(const ed of ['Offline','Online']){
 fs.writeFileSync(ed+'/src/manual.js',read('guide/manual.js').split('\nfilterManual(document')[0]+
 "\nfunction openManual(){\n ask('User guide',"+JSON.stringify(manual(ed==='Online'))+")\n const root=modal.querySelector('.mc-book')\n filterManual(root)\n root.querySelector('input').focus({preventScroll:true})\n}\n")
 fs.writeFileSync(ed+'/styles/manual.css',read('guide/manual.css'))
}
const page=read('guide/index.html')
fs.writeFileSync('guide/index.html',page.replace(/<!--manual-->[\s\S]*?<!--endmanual-->/,'<!--manual-->'+manual(true)+'<!--endmanual-->'))
fs.writeFileSync('docs/FEATURES.md','# MC Pulse feature guide\n\nUse Find to search by task. Examples use fictional amounts. Tools opens the workspace.\n\n'+rows.map(([name,path,how,example])=>'## '+name+'\n\n**'+path+'**\n\n'+how+'\n\n> **Example** · '+example+'\n').join('\n'))
