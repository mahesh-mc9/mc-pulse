// Reversible record changes live inside the same encrypted snapshot as the ledger.
const collections=Object.keys(empty()).slice(1,-1)
const trackedLogs=['investLog','rateLog','worth','benchmark']
function originalRows(t){
 if(!t.transferSources)return [t]
 const rows=JSON.parse(t.transferSources)
 if(!Array.isArray(rows)||rows.length!==2||rows[0].id!==t.id||rows[0].account!==t.account||rows[1].account!==t.to||rows.some(r=>r.amount!==t.amount||r.transferSources))throw Error('Transfer changed. Inspect its source rows before rollback.')
 return rows
}
function rollbackImport(d,key){
 d.entries=d.entries.flatMap(t=>{
 if(t.transferSources){
 const rows=originalRows(t)
 if(rows.some(r=>r.batch===key))return rows.filter(r=>r.batch!==key)
 }
 if(t.batch!==key)return [t]
 if(t.loan||t.type==='Transfer')throw Error('Legacy or linked payment. Review it in the ledger before removing this batch.')
 return []
 })
}
function protectCycles(before,after){
 const counts=d=>{
 const m=new Map()
 for(const t of d.entries)if(t.bill&&t.cycle){
 const k=t.bill+'/'+t.cycle;m.set(k,(m.get(k)||0)+1)
 }
 return m
 }
 const prior=counts(before)
 for(const [k,n] of counts(after))if(n>1&&n>(prior.get(k)||0))throw Error('This bill is already posted for that month. Review the existing payment first.')
}
function billMatches(b,m){
 return db.entries.filter(t=>!t.bill&&!t.loan&&!t.refundOf&&!t.transferSources&&t.account===b.account&&t.type===b.type&&(t.to||'')===(b.to||'')&&t.date.startsWith(m)&&t.amount===b.amount)
}
function postOrLink(b,m,create){
 const rows=billMatches(b,m)
 if(!rows.length)return create()
 ask('Possible existing payment',line(b.name+' · '+m,money(b.amount))+'<p>Link the matching payment to prevent double counting.</p>'+rows.map(t=>line(t.date,t.name,button('Link payment',()=>commit(d=>Object.assign(d.entries.find(e=>e.id===t.id),{bill:b.id,cycle:m,billMatched:1}))))).join('')+button('Post separately',create))
}
function captureChanges(before,next){
 const edits=[]
 for(const k of collections){
 const old=new Map(before[k].map((x,i)=>[x.id,[x,i]]))
 next[k].forEach((x,i)=>{
 const [prior,pos]=old.get(x.id)||[null,-1]
 if(JSON.stringify(x)!==JSON.stringify(prior))edits.push({k,before:prior,after:x,pos,index:i})
 old.delete(x.id)
 })
 for(const [prior,pos] of old.values())edits.push({k,before:prior,after:null,pos,index:-1})
 }
 const logs=[]
 for(const k of trackedLogs){
 const a=before.prefs[k]||[],b=next.prefs[k]||[]
 if(JSON.stringify(a)!==JSON.stringify(b))logs.push({k,before:a,after:b})
 }
 if(!edits.length&&!logs.length)return
 const log=next.prefs.edits??={past:[],future:[]}
 log.past.unshift({time:new Date().toISOString(),changes:structuredClone(edits),logs:structuredClone(logs)})
 log.past.length=Math.min(log.past.length,20)
 log.future=[]
}
function applyEdits(d,event,forward){
 const src=forward?'before':'after',dest=forward?'after':'before',index=forward?'index':'pos'
 for(const change of event.logs||[]){
 if(!trackedLogs.includes(change.k)||JSON.stringify(d.prefs[change.k]||[])!==JSON.stringify(change[src]))throw Error('History already changed. Review a recovery point.')
 d.prefs[change.k]=structuredClone(change[dest])
 }
 for(const item of event.changes)if(!collections.includes(item.k))throw Error('Invalid history collection')
 for(const k of collections){
 const list=event.changes.filter(c=>c.k===k)
 if(!list.length)continue
 const rows=new Map(d[k].map(x=>[x.id,x]))
 const insert=[]
 for(const c of list){
 const key=(c.before||c.after).id
 if(JSON.stringify(rows.get(key)||null)!==JSON.stringify(c[src]))throw Error('Record changed. Restore the correct version first.')
 if(!c[dest])rows.delete(key)
 else if(!c[src])insert.push(c)
 else rows.set(key,structuredClone(c[dest]))
 }
 d[k]=[...rows.values()]
 for(const c of insert.sort((a,b)=>a[index]-b[index]))d[k].splice(c[index],0,structuredClone(c[dest]))
 }
}
function replay(forward){
 return commit(d=>{
 const {past,future}=d.prefs.edits
 const event=(forward?future:past).shift()
 if(!event)throw Error('No more changes')
 applyEdits(d,event,forward)
 ;(forward?past:future).unshift(event)
 },undefined,{replay:true})
}
const versionName=()=> 'MC-Pulse-'+new Date().toISOString().replaceAll(':','-')+'-r'+revision+'.json'
async function readBackupJSON(file){
 let x
 try{x=JSON.parse(await file.text())}catch{throw Error('Cannot read backup JSON. Keep your current ledger and try another complete backup file.')}
 if(!x||Array.isArray(x)||typeof x!=='object')throw Error('Invalid backup structure. Choose a complete backup.')
 return x
}
async function verifyBackup(){
 ask('Verify a backup',input('backup','Backup JSON','','file','required accept=".json"')+input('pass','Passphrase for encrypted file','','password',''),async f=>{
 const candidate=await unpack(await readBackupJSON(f.backup),f.pass)
 recordCheck(candidate)
 ask('Readable backup · no changes made',compareSnapshot(candidate)+button('Select missing records',()=>selective(candidate))+'<p>Validated the record structure and checked decryption when encrypted. Compare these counts before restoring.</p>')
 },'Check file')
}
function showChanges(event){
 ask('Record history',(event.logs||[]).map(x=>line(x.k,x.before.length+' → '+x.after.length)).join('')+event.changes.slice(0,200).map(c=>{
 const r=c.before||c.after
 const display=x=>x?x.name+(x.date?' · '+x.date:'')+(x.amount?' · '+money(x.amount):''):'—'
 return line(c.k+' · '+display(c.before),display(c.after),!c.after&&!db[c.k].some(t=>t.id===r.id)&&!r.loan?button('Recover',()=>commit(d=>d[c.k].push(structuredClone(r)))):'')
 }).join('')+'<small>First 200 changes. Use Undo for linked loan payments or complete batches.</small>')
}
function historyPage(){
 const log=db.prefs.edits||{past:[],future:[]},batches=new Map()
 for(const t of db.entries.flatMap(originalRows))if(t.batch)batches.set(t.batch,(batches.get(t.batch)||0)+1)
 return block('Database health',line('Records',db.entries.length+' entries · '+db.accounts.length+' accounts')+line('Revision',revision)+line('Last backup requested',db.prefs.backupAt||'No export recorded')+line('Review queue',db.prefs.review.length,button('Review',()=>openPulse('Settings')))+
 button('Check storage',async()=>{
 validate(db)
 const usage=await navigator.storage?.estimate()
 ask('Storage checks',line('Ledger','Validated')+line('Origin usage',usage?Math.round(usage.usage/1048576)+' / '+Math.round(usage.quota/1048576)+' MB':'Unavailable')+line('Snapshot JSON',new Blob([JSON.stringify(db)]).size.toLocaleString()+' bytes'))
 })+button('Verify file',verifyBackup)+button('Restore preview',restoreFile)+button('Back up',backupDialog,'primary')+'<small>Weekly reminders are based on export requests. Verify the downloaded file separately.</small>')+
 block('Changes & recycle bin','<p>Last 20 record saves. Undo and redo apply to ledger collections, not display settings. Backups include retained versions.</p>'+
 (log.past.length?button('Undo',()=>replay(false)):'')+(log.future.length?button('Redo',()=>replay(true)):'')+log.past.map(e=>line(new Date(e.time).toLocaleString(),(e.changes.length+(e.logs?.length||0))+' changes · '+e.changes.filter(x=>!x.after).length+' deleted',button('Details',()=>showChanges(e)))).join(''))+
 block('Import history',[...batches].map(([key,n])=>line('Batch '+key.slice(0,8),n+' entries',button('Roll back',()=>{if(confirm('Remove this entire batch, including edited entries?'))return commit(d=>rollbackImport(d,key))}))).join(''),button('Import',importFile))+
 block('Statement formats',db.accounts.map(a=>line(a.name,(db.prefs.formats||[]).some(t=>t.account===a.id)?'Saved':'Automatic',button('Columns',()=>mapColumns(a)))).join(''))
}
function mapColumns(a){
 const v=(db.prefs.formats||[]).find(t=>t.account===a.id)||{}
 const pairs={date:'Date',name:'Description',debit:'Debit',credit:'Credit',amount:'Signed amount',type:'Direction',ref:'Reference',balance:'Running balance'}
 ask('Column names · '+a.name,'<p>CSV or selected Excel sheet. Enter exact headers for Date, Description and either Amount or Debit / Credit. Leave all blank for automatic detection.</p>'+Object.entries(pairs).map(([k,l])=>field(k,l,v[k])).join('')+select('positive','Unsigned amount without a direction',['Income','Expense'],v.positive),f=>commit(d=>{
 d.prefs.formats=(d.prefs.formats||[]).filter(r=>r.account!==a.id)
 if(Object.keys(pairs).some(k=>f[k])){
 if(!f.date||!f.name||!(f.amount||f.debit||f.credit))throw Error('Complete the required headers.')
 d.prefs.formats.push({...f,account:a.id})
 }
 }))
}
function fromSheet(rows,account,fmt={}){
 const map=(db.prefs.formats||[]).find(x=>x.account===account)
 if(!map)return parseRows(typeof bankRows==="function"?bankRows(rows):rows,'Income',fmt)
 const keys=['date','name','debit','credit','amount','type','ref','balance'].filter(k=>map[k])
 const titles={date:'Date',name:'Description',debit:'Debit',credit:'Credit',amount:'Amount',type:'Type',ref:'Reference',balance:'Balance'}
 const start=rows.findIndex(r=>keys.every(k=>r.includes(map[k])))
 if(start<0)throw Error('Headers differ from saved columns. Check Recovery → Statement formats.')
 const indices=keys.map(k=>rows[start].indexOf(map[k]))
 return parseRows([keys.map(k=>titles[k]),...rows.slice(start+1).map(row=>indices.map(i=>row[i]))],map.positive,fmt)
}
function transferPairs(){
 const inflows=new Map(),pairs=[]
 for(const t of db.entries)if(t.type==='Income'&&!t.refundOf&&!t.bill){
 const key=t.date+'/'+t.amount
 if(!inflows.has(key))inflows.set(key,[])
 inflows.get(key).push(t)
 }
 for(const t of db.entries)if(t.type==='Expense'&&!t.bill&&!t.alloc&&!t.stage&&!t.term){
 for(const other of inflows.get(t.date+'/'+t.amount)||[]){
 if(t.account!==other.account)pairs.push([t,other])
 if(pairs.length===30)return pairs
 }
 }
 return pairs
}
function matchTransfer(t,r){
 ask('Confirm self transfer',line(t.date+' · '+t.name,accountName(t.account))+line(r.date+' · '+r.name,accountName(r.account))+line('Amount',money(t.amount))+'<p>This replaces both records with one transfer and keeps account balances unchanged. Only match transfers between your own accounts.</p>',()=>commit(d=>{
 const row=d.entries.find(x=>x.id===t.id)
 row.transferSources=JSON.stringify([t,r])
 row.type='Transfer';row.category='Transfer';row.to=r.account;row.note=[t.note,r.name,r.ref,r.note].filter(Boolean).join(' · ')
 d.entries=d.entries.filter(x=>x.id!==r.id)
 }),'Match transfer')
}
