function expireReviews(before,after){
 const reviews=after.prefs.checks?.filter(x=>x.valid)
 if(!reviews?.length)return
 const changed=new Map()
 const mark=t=>{for(const a of [t.account,t.to])if(a&&(!changed.has(a)||changed.get(a)>t.date))changed.set(a,t.date)}
 const old=new Map(before.entries.map(t=>[t.id,t]))
 for(const t of after.entries){
 const prev=old.get(t.id)
 if(!prev||['date','account','amount','to','name','ref','type'].some(k=>t[k]!==prev[k])){if(prev)mark(prev);mark(t)}
 old.delete(t.id)
 }
 old.forEach(mark)
 for(const r of reviews)if(changed.get(r.account)<=r.to||before.accounts.find(a=>a.id===r.account)?.opening!==after.accounts.find(a=>a.id===r.account)?.opening)r.valid=false
}
let coverCache
function coverage(){
 if(coverCache?.db===db&&coverCache.period===period)return coverCache
 const months=Array.from({length:6},(_,i)=>shift(period,i-5)),activity=new Set(),checks=new Map()
 for(const t of db.entries)for(const a of [t.account,t.to])if(a)activity.add(a+t.date.slice(0,7))
 for(const r of db.prefs.checks||[]){
 const m=r.from.slice(0,7)
 if(r.account&&r.from===m+'-01'&&r.to===due({day:31},m)&&!checks.has(r.account+m))checks.set(r.account+m,r)
 }
 let verified=0,expected=0
 const rows=db.accounts.map(a=>{
 const p=db.prefs.profiles?.find(x=>x.id===a.id)||{}
 const states=months.map(m=>{
 if((p.expected?p.expected==='No':!['Bank','Credit card'].includes(a.kind))||p.opened>due({day:31},m)||p.closed&&p.closed<m+'-01'||m>month())return '—'
 expected++
 const r=checks.get(a.id+m)
 if(r?.valid&&![r.issues,r.difference,r.openingGap,r.ledgerGap].some(v=>v!==0)){verified++;return 'Verified'}
 if(r)return r.valid?'Review':'Recheck'
 return activity.has(a.id+m)?'Pending':db.prefs.quiet?.includes(a.id+m)?'No activity':'Unknown'
 })
 return {a,states}
 })
 return coverCache={db,period,months,rows,verified,expected}
}
function coverageSummary(){const v=coverage();return v.verified+' / '+v.expected}
function importDesk(){
 const v=coverage()
 const table='<div class="ed-table"><table><thead><tr><th>Account</th>'+v.months.map(m=>'<th>'+m+'</th>').join('')+'<th>Review '+period+'</th></tr></thead><tbody>'+v.rows.map(({a,states})=>'<tr><th>'+esc(accountName(a.id))+'</th>'+states.map((s,i)=>'<td data-month="'+v.months[i]+'">'+s+'</td>').join('')+'<td>'+button('Match',()=>statementCheck(a))+button('Columns',()=>mapColumns(a))+(['Unknown','No activity'].includes(states.at(-1))?button(states.at(-1)==='Unknown'?'Mark quiet':'Undo quiet',()=>commit(d=>{
 const key=a.id+period,arr=d.prefs.quiet??=[]
 d.prefs.quiet=arr.includes(key)?arr.filter(k=>k!==key):arr.concat(key)
 })): '')+'</td></tr>').join('')+'</tbody></table></div>'
 const credits=new Map(),pairs=[]
 for(const r of db.entries)if(!r.refundOf&&['Income','Refund'].includes(r.type)){
 const k=r.amount+'|'+r.account
 if(!credits.has(k))credits.set(k,[])
 credits.get(k).push(r)
 }
 for(const t of latest(monthRows(period)))if(t.type==='Expense'&&!t.stage&&pairs.length<20){
 const r=credits.get(t.amount+'|'+t.account)?.find(r=>r.date>=t.date&&r.date<=isoDay(t.date,90))
 if(r)pairs.push(line(t.name+' → '+r.name,money(t.amount),button('Review',()=>trackReturn(t))))
 }
 return block('Statement coverage · '+coverageSummary(),'<div id="drop-statements">Drop statements here or choose Review multiple files</div>'+table+'<p>Pending means entries exist without a complete check. Unknown means no evidence. Mark quiet only after confirming zero activity. A dash means no statement expected. Match in posting order to verify balances.</p>'+button('Single statement or backup',importFile),button('Review multiple files',batchReview,'primary'),'wide')+
 block('Possible transfers',transferPairs().map(([a,b])=>line(a.date+' · '+a.name+' → '+b.name,money(a.amount),button('Compare',()=>matchTransfer(a,b)))).join('')||'No same-day matches')+
 block('Possible refunds · '+period,'<small>Same account and amount within 90 days. Confirm the actual credit before linking.</small>'+pairs.join(''))
}
function batchReview(){
 if(!db.accounts.length)return edit('accounts')
 ask('Review multiple files',select('account','Fallback account and column format',accList())+dateChoice()+input('files','Statements','','file','required multiple accept=".csv,.txt,.xls,.xlsx,.pdf"')+'<p>Choose files with the same column layout. Only unique last-four matches override the fallback. Check every proposed account. PDF parsing can miss rows. For scanned pages without browser OCR, import a .ocr.txt export via this queue. Confirm all recognized rows. Unsigned positives default to income.</p>',async(f,form)=>{
 const rows=[],reports=[],seen=new Map(),refs=new Set()
 function detect(t){
 const key=JSON.stringify([t.account,t.amount,Math.sign(signed(t)),merchantKey(t.name)]),ref=t.account+'|'+t.ref
 const near=seen.get(key)||new Set(),exact=near.has(t.date)||t.ref&&refs.has(ref)
 const similar=[-2,-1,1,2].some(n=>near.has(isoDay(t.date,n)))
 near.add(t.date);seen.set(key,near);if(t.ref)refs.add(ref)
 return exact?'Duplicate?':similar?'Nearby match?':''
 }
 for(const t of db.entries){detect(t);if(t.transferSources)originalRows(t).forEach(detect)}
 const files=Array.from(form.elements.files.files)
 const status=document.createElement('p')
 status.setAttribute('role','status');form.prepend(status)
 form.querySelector('footer button').disabled=true
 for(const [index,file] of files.entries()){
 const batch=id()
 status.textContent='Reading '+(index+1)+' of '+files.length+' · '+file.name
 let src
 try{src=await statement(file,f.account,{order:f.order});if(!src.length)throw Error('No readable rows')}
 catch(err){reports.push(line(file.name,'Skipped · '+err.message));continue}
 const {bad,checked}=checkSequence(src)
 const dates=[],accounts=new Set()
 for(const [rowIndex,t] of src.entries()){
 const suffix=String(t.note||'').match(/(\d{4})\D*$/)?.[1],matches=db.accounts.filter(a=>suffix&&a.last===suffix)
 const account=matches.length===1?matches[0].id:f.account
 const guess=classifyRecord(t.name)
 const entry={...t,account,id:id(),batch,fileLabel:file.name.replace(/\d{5,}/g,'••••'),source:'Import',note:suffix?'Source •'+suffix:'',category:t.category||guess.category}
 const valid=validDate(t.date)&&t.amount>0&&t.name
 if(valid){dates.push(t.date);accounts.add(account)}
 const duplicateFlag=valid?detect(entry):''
 const issue=bad.has(rowIndex)?'Balance gap':t.format==='OCR'?'Confirm OCR':!valid?'Check fields':t.type==='Transfer'?'Post transfer separately':duplicateFlag
 rows.push({entry,category:entry.category,ok:!issue&&matches.length<=1,label:[issue?'Review':t.format||!matches.length?'Check':'Matched',file.name,matches.length===1?'Matched •'+suffix:matches.length?'Ambiguous':'Fallback',issue,t.category?'File category':guess.reason].filter(Boolean).join(' · ')})
 }
 dates.sort()
 const overlap=db.entries.some(t=>accounts.has(t.account)&&t.date>=dates[0]&&t.date<=dates.at(-1))
 reports.push(line(file.name,src.length+' rows · '+(checked?bad.size+' gaps in '+checked+' balance checks':'No running balance check')+' · '+(dates[0]||'?')+' – '+(dates.at(-1)||'?')+(overlap?' · overlaps ledger':'')))
 }
 if(!rows.length)return ask('No files ready',reports.join('')+button('Try again',batchReview))
 reviewPage(rows,reports.join(''))
 },'Preview')
}
function reviewPage(rows,reports,i=0,learn=false){
 const pageRows=rows.slice(i,i+25)
 const cards=pageRows.map(({entry:t,ok,label},k)=>'<fieldset><legend><label><input name="include'+k+'" type="checkbox" '+(ok?'checked':'')+'> '+(i+k+1)+' · '+esc(label)+'</label></legend>'+select('acc'+k,'Account',accList(),t.account)+optDate('date'+k,'Posting date',t.date)+field('name'+k,'Description',t.name)+input('amt'+k,'₹',t.amount/100,'number','step=".01"')+select('type'+k,'Type',types.filter(t=>t!=='Transfer'),t.type)+field('cat'+k,'Category',t.category)+'</fieldset>').join('')
 function collect(){
 const data=new FormData(modal.querySelector('form'))
 learn=data.has('learn')
 pageRows.forEach((r,k)=>{
 r.ok=data.has('include'+k)
 Object.assign(r.entry,{account:data.get('acc'+k),date:data.get('date'+k),name:data.get('name'+k),amount:cents(data.get('amt'+k)),category:data.get('cat'+k)||'Other',type:data.get('type'+k)})
 })
 }
 const nav=(i?button('Previous',()=>{collect();reviewPage(rows,reports,i-25,learn)}):'')+(i+25<rows.length?button('Next',()=>{collect();reviewPage(rows,reports,i+25,learn)}):'')
 ask('Review accounts & amounts',reports+'<p>Rows '+(i+1)+'–'+(i+pageRows.length)+' of '+rows.length+'. Review all pages. Duplicate and nearby flags refer to original values. Transfers must be entered separately.</p>'+nav+'<label><input name="learn" type="checkbox" '+(learn?'checked':'')+'> Remember my category corrections for future imports</label>'+cards+nav,()=>{
 collect()
 const selected=rows.filter(r=>r.ok)
 if(!selected.length)throw Error('Select at least one row')
 const bad=rows.findIndex(r=>r.ok&&(!validDate(r.entry.date)||!r.entry.amount||!r.entry.name.trim()||!(r.entry.amount>0)))
 if(bad>=0)throw Error('Check row '+(bad+1))
 if(!confirm('Post '+selected.length+' entries across all pages? '+(rows.length-selected.length)+' excluded.'))return
 return commit(d=>{
 const rules=new Map((d.prefs.learned||[]).map(r=>[r.key,r]))
 for(const r of selected){
 d.entries.push(r.entry)
 if(learn&&r.entry.category!==r.category){
 const key=merchantKey(r.entry.name);rules.set(key,{key,category:r.entry.category})
 }
 }
 if(learn)d.prefs.learned=[...rules.values()]
 })
 },'Import selected')
}
function portableExport(){
 ask('Encrypted portable HTML',password(true)+'<p>Creates an independent copy. Unlock with the new passphrase. Later edits stay in browser storage on that device. Export again to carry them.</p>',async f=>{
 await writing
 const payload={key:'pulse-'+edition+'-'+id(),data:await seal(db,checked(f))}
 const doc=new DOMParser().parseFromString(originalPage,'text/html')
 doc.getElementById('embedded-vault').textContent=JSON.stringify(payload)
 download('MC_Pulse_'+edition+'_'+today()+'.html','<!DOCTYPE html>\n'+doc.documentElement.outerHTML)
 modal.close()
 },'Save HTML')
}
let stopFolder=null
function folderBackups(){
 if(stopFolder){stopFolder();return draw()}
 ask('Session backups',password(true)+num('interval','Minutes between saves',30,5)+'<p>Choose a private writable folder. Saves encrypted JSON now and after changes while this tab is open. Browser sleep can delay saves. Closing or reloading stops the schedule.</p>',async f=>{
 const pass=checked(f),dir=await window.showDirectoryPicker({mode:'readwrite'})
 let last=-1,busy=false
 async function save(){
 if(busy||last===revision)return
 busy=true
 try{
 await writing
 const v=revision,handle=await dir.getFileHandle(edition+'-'+versionName(),{create:true})
 const data=JSON.stringify(await seal(db,pass))
 const file=await handle.createWritable()
 await file.write(data);await file.close()
 last=v
 }finally{busy=false}
 }
 await save()
 const timer=setInterval(()=>save().catch(e=>{stopFolder?.();report(e);draw()}),60000*+f.interval)
 stopFolder=()=>{clearInterval(timer);stopFolder=null}
 modal.close();draw()
 },'Choose folder')
}
function integrityScan(){
 const src=`onmessage=({data:{accounts,rows}})=>{
 const known=new Set(accounts),keys=new Set(),ids=new Set()
 let orphans=0,duplicates=0,invalid=0
 for(const [id,account,to,key] of rows){
 if(!known.has(account)||to&&!known.has(to))orphans++
 if(ids.has(id))invalid++
 if(keys.has(key))duplicates++
 ids.add(id);keys.add(key)
 }
 postMessage({orphans,duplicates,invalid})
 }`
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),worker=new Worker(url),v=revision
 const close=()=>{worker.terminate();URL.revokeObjectURL(url)}
 worker.onerror=()=>{close();report('Unable to run background checks.')}
 worker.onmessage=e=>{close();if(v!==revision)return
 lastDuplicateScan={...e.data,v}
 if(page==='Desk'&&desk==='Safety'&&!modal.open)draw()
 }
 worker.postMessage({accounts:db.accounts.map(a=>a.id),rows:db.entries.map(t=>[t.id,t.account,t.to,JSON.stringify([t.account,t.date,t.amount,t.type,merchantKey(t.name)])])})
}
function safetyDesk(){
 const scan=lastDuplicateScan?.v===revision?lastDuplicateScan:null
 const backup=db.prefs.backupAt
 return block('Local records',line('Accounts / entries',db.accounts.length+' / '+db.entries.length)+line('Database revision',revision)+line('Local lock',secret?'Enabled':'Off')+line('Last backup request',backup?backup+' · '+Math.round((Date.parse(today())-Date.parse(backup))/86400000)+' days ago':'No date recorded')+line('Recovery point',previous?previous.entries.length+' entries':'None')+button('Encrypted backup',backupDialog)+button('Review backup',verifyBackup)+button('Restore…',()=>window.fullRestore()),button('History',()=>openPulse('Recovery')))+
 block('Carry your data',button('Portable HTML',portableExport,'primary')+(window.showDirectoryPicker?button(stopFolder?'Stop scheduled backups':'Schedule folder backups',folderBackups):'<p>Folder scheduling unavailable in this browser.</p>')+'<p>Each edition has separate storage. Use encrypted JSON for a deliberate transfer. Restore replaces the target database.</p>')+
 block('Background check',scan?line('Missing account links',scan.orphans)+line('Repeated IDs',scan.invalid)+line('Possible duplicates',scan.duplicates)+'<p>Matches account, date, amount, type and description. Similar entries may be legitimate.</p>':'<p>Scan the current ledger without changing records.</p>',button('Scan ledger',integrityScan),'wide')+recoveryTools()
}
function compareSnapshot(candidate){
 const local=new Map(db.entries.map(t=>[t.id,t]))
 let changed=0,added=0
 for(const t of candidate.entries){
 const was=local.get(t.id)
 if(!was)added++
 else if([...new Set([...Object.keys(t),...Object.keys(was)])].some(k=>t[k]!==was[k]))changed++
 local.delete(t.id)
 }
 const differences=collections.filter(k=>k!=='entries').map(k=>{
 const byId=new Map(db[k].map(x=>[x.id,x]))
 let plus=0,modified=0
 for(const x of candidate[k]){
 const local=byId.get(x.id)
 if(!local)plus++
 else if(JSON.stringify(local)!==JSON.stringify(x))modified++
 byId.delete(x.id)
 }
 return line(k,db[k].length+' → '+candidate[k].length+' · '+plus+' added / '+modified+' changed / '+byId.size+' removed')
 }).join('')
 const compare=(title,fn)=>line(title,money(fn(db))+' → '+money(fn(candidate)))
 return '<p>Current → file · replacement preview by record ID</p>'+differences+compare('Opening balances',d=>sum(d.accounts,a=>a.opening))+compare('Outstanding principal',d=>sum(d.loans,l=>l.principal))+compare('Holdings',d=>sum(d.assets,a=>a.value))+trackedLogs.map(k=>line(k,JSON.stringify(db.prefs[k]||[])===JSON.stringify(candidate.prefs[k]||[])?'Same':'Changed')).join('')+line('Entries added / changed / removed',[added,changed,local.size].join(' / '))+line('Net flow',money(totals(db.entries).net)+' → '+money(totals(candidate.entries).net))
}
