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
fs.writeFileSync('docs/FEATURES.md','# MC Pulse feature guide\n\n [Dashboard](../README.md) · [First session](HANDBOOK.md) · [Search the interactive guide](https://mahesh-mc9.github.io/mc-pulse/guide/)\n\nUse **Ctrl + F** or **⌘ + F** to find a task. Each topic gives the path, steps and a fictional example. In Simple mode choose **All tools** to see the complete workspace.\n\n**Popular tasks** · [Import a statement](#import-compatibility) · [Check a balance](#reconciliation) · [Look ahead](#unified-timeline) · [Verify a backup](#backup-health)\n\n## Topic index\n\n'+rows.map(([name])=>'- ['+name+'](#'+name.toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-')+')').join('\n')+'\n\n'+rows.map(([name,path,how,example])=>'## '+name+'\n\n**'+path+'**\n\n'+how+'\n\n> **Example** · '+example+'\n').join('\n'))
