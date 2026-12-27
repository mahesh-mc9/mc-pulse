let cache={},writing=Promise.resolve(),operations=0,starting=true,failed=false
function commit(change,pass,options={}){
 operations++
 const task=writing.then(()=>saveSnapshot(change,pass??secret,options))
 writing=task.catch(()=>{}).finally(()=>operations--)
 return task
}
addEventListener('beforeunload',e=>{if(operations||failed){e.preventDefault();e.returnValue=true}})
const queued=new Map()
function queueSetting(k,v){
 if(starting||!oldKeys.includes(k))return
 cache[k]=v
 queued.set(k,v)
 const promise=commit(d=>writeSetting(d,k,v),undefined,{settings:true})
 promise.then(()=>{if(queued.get(k)===v)queued.delete(k)}).catch(e=>{
 failed=true
 report(Error('Change was not saved: '+e.message+' Existing saved records are unchanged.'))
 })
}
window.pulseStore={
 getItem(k){return rawKeys.includes(k)?cache[k]:JSON.stringify(cache[k])},
 setItem(k,v){queueSetting(k,rawKeys.includes(k)?v:JSON.parse(v))},
 removeItem(k){queueSetting(k,undefined)}
}
function refreshClassic(){
 cache=project(db)
 for(const [k,v] of queued)cache[k]=v
 window.updateOriginal?.(cache)
}
function startClassic(){
 document.documentElement.dataset.edition=edition
 cache=project(db)
 useLook()
 const el=document.createElement('script')
 el.textContent=document.getElementById('original-code').textContent
 document.body.append(el)
 if(!window.applyPulseData)throw Error('Could not initialize the original interface')
 starting=false;ready=true;locked=false;root.hidden=true;active=false
 publish()
 installMotion()
 if(db.prefs.review.length)toast(db.prefs.review.length+' records need review in Transactions → Advanced tools')
}
function replaceAll(data,fromSync=false){
 validate(data)
 if(data.prefs.archiveYear!=null)throw Error('Year extracts support selective recovery only.')
 if(!fromSync&&remote){
 if(syncing)throw Error('Wait for the current sync to finish before restoring.')
 disconnect()
 }
 return commit(d=>Object.assign(d,structuredClone(data)),undefined,{restore:true})
}
function backupDialog(){
 if(!ready)return
 if(!active)openPulse('Settings')
 ask('Full MC Pulse backup','<p>Includes all accounts, transactions, plans, settings and migration history.</p>'+password(true)+button('Plain JSON',plainBackup),async f=>{
 await writing
 download(versionName(),JSON.stringify(await seal(db,checked(f))))
 await commit(d=>d.prefs.backupAt=today(),undefined,{settings:true})
 modal.close()
 },'Encrypted backup')
}
async function plainBackup(){
 if(!confirm('Save all financial records and settings in a readable JSON file?'))return
 await writing
 download(versionName(),JSON.stringify(db))
 await commit(d=>d.prefs.backupAt=today(),undefined,{settings:true})
 modal.close()
}
window.fullBackup=backupDialog
window.fullRestore=()=>{
 if(!active)openPulse('Settings')
 restoreFile()
}
window.copyFull=async()=>{
 if(!confirm('Copy the complete readable backup to your clipboard?'))return
 await writing
 try{await navigator.clipboard.writeText(JSON.stringify(db));toast('Complete backup copied')}catch{backupDialog()}
}
window.pulseReady=()=>ready
window.pulseSettled=()=>writing
window.applyPulseRules=()=>commit(d=>{
 for(const e of d.entries){
 const rule=d.prefs.learned?.find(r=>r.key===merchantKey(e.name))||d.rules.find(r=>e.name.toLowerCase().includes(r.name.toLowerCase()))
 if(rule)e.category=rule.category
 }
}).catch(report)
window.changeDue=(key)=>{
 const b=db.bills.find(b=>b.id===key)
 if(!b)return
 const cycle=month()
 const post=()=>commit(d=>{
 const index=d.entries.findIndex(e=>e.bill===key&&e.cycle===cycle)
 if(index>=0){
 const t=d.entries[index]
 if(t.billMatched){delete t.bill;delete t.cycle;delete t.billMatched}
 else d.entries.splice(index,1)
 }
 else d.entries.push({account:b.account,to:b.to||'',name:b.name,category:b.category,type:b.type,amount:b.amount,date:today(),bill:key,cycle,source:'Recurring',id:id()})
 }).catch(report)
 if(db.entries.some(t=>t.bill===key&&t.cycle===cycle))return post()
 return postOrLink(b,cycle,post)
}

