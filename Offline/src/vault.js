// Optional incremental local writes. The base and every patch share one lock and revision.
let patches=[],baseSnapshot
function deltaFor(before,after){
 const delta={prefs:after.prefs,groups:{}}
 for(const key of collections){
 const prior=new Map(before[key].map(t=>[t.id,t])),updated=[]
 for(const t of after[key]){
 if(JSON.stringify(t)!==JSON.stringify(prior.get(t.id)))updated.push(t)
 prior.delete(t.id)
 }
 const order=after[key].some((t,i)=>before[key][i]?.id!==t.id&&i<before[key].length)
 if(prior.size||updated.length||order)delta.groups[key]={removed:[...prior.keys()],updated,order:order?after[key].map(x=>x.id):null}
 }
 return delta
}
function advance(d,delta){
 const next={...d,prefs:delta.prefs}
 for(const [key,g] of Object.entries(delta.groups)){
 if(!collections.includes(key))throw Error('Unknown change group')
 const items=new Map(d[key].map(t=>[t.id,t]))
 for(const k of g.removed)items.delete(k)
 for(const t of g.updated)items.set(t.id,t)
 next[key]=g.order?g.order.map(k=>items.get(k)):[...items.values()]
 if(next[key].length!==items.size)throw Error('Incomplete change group')
 }
 return validate(next)
}
async function snapshotBeforeLast(x,p,log){
 if(log===undefined&&arguments.length<3)log=await readStore('journal')
 if(!log?.list?.length)return x
 if(log.end!==revision)throw Error('Different app version changed this database. Export from the latest version first.')
 patches=log.list
 let value=x
 for(const item of patches){
 previous=value
 value=advance(value,await unpack(item,p,true))
 }
 return value
}
async function saveRevision(next,pass,full){
 const reset=pass!==secret
 const incremental=!full&&!reset&&next.prefs.incremental&&patches.length<6&&baseSnapshot
 if(incremental){
 const list=patches.concat(await seal(deltaFor(db,next),pass))
 await persist(null,null,{list,end:revision+1})
 patches=list
 }else{
 const data=await seal(next,pass)
 const undo=!reset&&!patches.length&&baseSnapshot?baseSnapshot:await seal(db,pass)
 await persist(data,undo,null,reset)
 baseSnapshot=data;patches=[]
 }
}
function guardMonths(before,after){
 const locked=before.prefs.closedMonths||[]
 if(!locked.length)return
 const subset=d=>d.entries.filter(t=>locked.includes(t.date.slice(0,7)))
 if(JSON.stringify(subset(before))!==JSON.stringify(subset(after)))throw Error('Reopen the affected month in Review before changing its entries.')
}
function toggleClosed(){
 const closed=db.prefs.closedMonths||[],m=period
 if(!confirm((closed.includes(m)?'Reopen ':'Lock transaction changes for ')+m+'?'))return
 return commit(d=>{d.prefs.closedMonths=closed.includes(m)?closed.filter(k=>k!==m):[...closed,m]})
}
async function restorePoints(){
 const all=[]
 if(previous)all.push(line('Before last save',previous.entries.length+' entries',button('Inspect',()=>inspectCopy(previous))))
 for(let i=0;i<3;i++){
 const item=await readStore('point'+i)
 if(!item||previous&&item.rev===revision-1)continue
 all.push(line('Revision '+item.rev,item.at,button('Inspect',async()=>inspectCopy(await unpack(item.data,secret)))))
 }
 ask('Recovery points',all.join('')||'No previous saves.','')
}
function inspectCopy(copy){
 ask('Review recovery point',compareSnapshot(copy)+button('Select missing records',()=>selective(copy)),()=>previewRestore(copy),'Full restore preview')
}
function recoverGroups(d,copy,selection){
 const requested=collections.filter(k=>selection[k])
 if(!requested.length)throw Error('Choose a group')
 const keys=new Map(collections.map(k=>[k,new Set(d[k].map(t=>t.id))]))
 const added=new Map(),paired=new Set()
 for(const r of d.entries)if(r.transferSources)for(const row of originalRows(r))paired.add(row.id)
 for(const k of requested)for(const t of copy[k])if(!keys.get(k).has(t.id)){
 if(t.loan&&keys.get('loans').has(t.loan))throw Error('A missing linked payment changes an existing loan. Compare the full snapshot or restore the payment in Planner.')
 if(t.transferSources&&originalRows(t).some(row=>keys.get('entries').has(row.id)))throw Error('An original transfer entry is already present. Review the pair first.')
 if(k==='entries'&&paired.has(t.id))throw Error('This entry is already part of a matched transfer.')
 d[k].push(structuredClone(t))
 added.set(t.id,k)
 }
 for(const [name,group] of [['investLog','assets'],['rateLog','loans']]){
 const rows=(copy.prefs[name]||[]).filter(t=>added.get(t.asset||t.loan)===group)
 if(rows.length)(d.prefs[name]??=[]).push(...structuredClone(rows.filter(r=>!(d.prefs[name]||[]).some(old=>JSON.stringify(r)===JSON.stringify(old)))))
 }
 for(const loan of d.loans)if(added.has(loan.id)&&copy.entries.some(t=>t.loan===loan.id&&!d.entries.some(r=>r.id===t.id)))throw Error('Include linked payment entries when recovering a loan.')
}
function selective(copy){
 const list=collections.map(k=>{
 const ids=new Set(db[k].map(t=>t.id))
 const missing=copy[k].filter(t=>!ids.has(t.id))
 return {k,missing}
 }).filter(g=>g.missing.length)
 ask('Recover missing records','<p>Choose groups to add. Existing IDs are kept. Include linked accounts and loans if needed. A linked payment cannot be added to an existing loan here. Restore linked loans and entries together.</p>'+list.map(g=>'<label><input type="checkbox" name="'+g.k+'"> '+g.k+' · '+g.missing.length+'</label>').join(''),list.length?f=>commit(d=>{
 recoverGroups(d,copy,f)
 }):null,'Recover selected')
}
function archiveFY(){
 const y=+period.slice(0,4)-(+period.slice(5)<4?1:0)
 const rows=db.entries.filter(t=>t.date>=y+'-04-01'&&t.date<(y+1)+'-04-01')
 ask('Archive FY '+y+'–'+(y+1),line('Entries · April to March',rows.length)+password(true)+'<p>Encrypted year extract with related account and plan context. The live ledger stays intact. Use selective recovery for missing entries. Use a full backup for migration.</p>',async f=>{
 const links=new Set(rows.map(t=>t.id))
 const copy=structuredClone(db)
 copy.entries=structuredClone(rows).map(r=>{if(r.refundOf&&!links.has(r.refundOf))delete r.refundOf;return r})
 copy.prefs={classic:{},review:[],archiveYear:y}
 validate(copy)
 download('Pulse-FY-'+y+'.json',JSON.stringify(await seal(copy,checked(f))))
 modal.close()
 },'Export year')
}
function undoNotice(){
 document.getElementById('quick-undo')?.remove()
 const b=document.createElement('button'),rev=revision
 b.id='quick-undo';b.className='btn btn-primary';b.textContent='Saved · Undo'
 b.onclick=()=>{b.remove();if(rev===revision&&!operations&&!modal.open)replay(false).catch(report);else toast('Open Recovery to review recent changes')}
 document.body.append(b)
 setTimeout(()=>b.remove(),5000)
}
function storageMode(){
 const on=!!db.prefs.incremental
 if(!on&&!confirm('Use incremental saves in this edition only? Older HTML versions cannot read pending changes. Turn off before returning to older versions. Full encrypted exports always include the latest records.'))return
 return commit(d=>{d.prefs.incremental=!on})
}
function recoveryTools(){
 const map=new Map(),duplicates=[],batches=new Map()
 for(const t of db.entries){
 for(const source of originalRows(t))if(source.batch){if(!batches.has(source.batch))batches.set(source.batch,[]);batches.get(source.batch).push(source)}
 const k=JSON.stringify([t.date,t.type,t.account,t.to||'',t.amount,merchantKey(t.name)])
 if(map.has(k)&&duplicates.length<25)duplicates.push([map.get(k),t])
 else map.set(k,t)
 }
 return block('Local recovery',line('Save mode',db.prefs.incremental?'Incremental · '+patches.length+' pending':'Full snapshot',button('Switch',storageMode))+
 button('Restore points',restorePoints)+button('Archive financial year',archiveFY)+'<p>Atomic saves retain the previous state and three rotating checkpoints. Incremental saves replay on opening and consolidate every seventh save. Changing your lock resets checkpoints.</p>')+
 block('Imported files',[...batches].reverse().map(([batch,rows])=>line((rows[0].fileLabel||'Batch '+batch.slice(0,8))+' · '+rows.length,money(totals(rows).net),button('Rollback',()=>ask('Remove this import?',line(rows.length+' records',money(totals(rows).net))+transactions(rows.slice(0,5)),()=>commit(d=>{rollbackImport(d,batch)}),'Remove batch')))).join(''))+
 block('Potential duplicates',duplicates.map(([a,b])=>line(a.date+' · '+a.name,money(a.amount),button('Inspect',()=>ask('Compare exact matches',line('Keep · '+accountName(a.account),a.ref||'No reference')+line('Remove · '+accountName(b.account),b.ref||'No reference')+'<p>Only merge when both represent the same payment. Notes and references will be combined.</p>',()=>commit(d=>{
 if([a,b].some(t=>t.transferSources||t.loan||t.bill||t.refundOf||t.stage||t.alloc||t.term||d.entries.some(x=>x.refundOf===t.id)))throw Error('Review linked records in the ledger first')
 const keep=d.entries.find(t=>t.id===a.id)
 for(const k of ['note','ref'])keep[k]=[...new Set([a[k],b[k]].filter(Boolean))].join(' · ')
 d.entries=d.entries.filter(t=>t.id!==b.id)
 }),'Merge once')))).join('')||'<small>No exact matches.</small>','','wide')
}
