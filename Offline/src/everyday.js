// Presentation choices live in the existing ledger. They never filter financial totals.
const homePanels=[
 ['kpi-grid','Income and expense totals'],['qcap-card','Quick entry shortcuts'],
 ['due-strip','Upcoming payments'],['nudge-pill','Spending reminder'],
 ['alloc-card','Outflow allocation'],['split-grid','Spending groups'],
 ['bento-main','Cash flow and breakdown'],['bento-2','Budget and EMIs'],
 ['bento-3','Income and activity']
]
const simplePanels=['kpi-grid','due-strip','bento-main','bento-2']
const isSimple=()=>db.prefs.homeMode==='Simple'
function visiblePanels(){
 const saved=db.prefs[isSimple()?'simplePanels':'advancedPanels']
 return Array.isArray(saved)?saved:isSimple()?simplePanels:homePanels.map(([k])=>k)
}
function applyHomePanels(){
 const selected=visiblePanels()
 app.classList.toggle('mc-simple',isSimple())
 for(const [k] of homePanels){
 const panel=app.querySelector('#app > .stack > .'+k)
 if(panel)panel.classList.toggle('mc-omitted',!selected.includes(k))
 }
}
function showDesk(name){
 desk=name
 openPulse('Desk')
}
function homePreferences(){
 if(!active)showDesk('Display')
 const saved=visiblePanels(),key=isSimple()?'simplePanels':'advancedPanels'
 const reset=isSimple()?simplePanels:homePanels.map(([k])=>k)
 ask('Customize Home · '+(isSimple()?'Simple':'Advanced'),
 '<p>Show these groups when they apply to the selected period. Each mode remembers its own choices. Hidden cards still count in your totals.</p><div class="mc-options">'+
 homePanels.map(([k,title])=>'<label><input type="checkbox" name="'+k+'" '+(saved.includes(k)?'checked':'')+'> '+esc(title)+'</label>').join('')+
 '</div>'+button('Use default groups',()=>{for(const [k] of homePanels)modal.querySelector('[name="'+k+'"]').checked=reset.includes(k)}),
 async f=>{
 await commit(d=>{d.prefs[key]=homePanels.map(([k])=>k).filter(k=>f[k])},undefined,{settings:true})
 modal.close();S.tab='home';render()
 },'Save Home')
}
let extraTools=false
function deskButtons(){
 const basics=['Import','Plan','Search','Timeline','Display','Safety']
 const compact=isSimple()&&!extraTools
 return sections.filter(k=>!compact||basics.includes(k)||k===desk).map(k=>button(k,()=>goDesk(k),k===desk?'primary':'')).join('')+
 (isSimple()?button(compact?'All tools':'Fewer tools',()=>{extraTools=!extraTools;draw()}):'')
}
async function setHomeMode(mode){
 if(!['Advanced','Simple'].includes(mode))return
 await commit(d=>{d.prefs.homeMode=mode},undefined,{settings:true})
 extraTools=false
 if(active)draw()
 else render()
}
function backupState(){
 const stamp=db.prefs.backupAt
 const age=validDate(stamp||'')?Math.round((Date.parse(today())-Date.parse(stamp))/86400000):-1
 const overdue=age<0||age>assumptions().backup
 const when=age<0?'No dated export':age===0?'Requested today':'Requested '+age+'d ago'
 return {when,overdue}
}
let verifiedLedger=-1,verification=''
function recordCheck(candidate){
 const matches=collections.every(k=>candidate[k].length===db[k].length&&candidate[k].every((row,i)=>JSON.stringify(row)===JSON.stringify(db[k][i])))
 verifiedLedger=revision
 verification=matches?'Readable · record lists match':'Readable · record lists differ'
 updateHealth()
}
function updateHealth(){
 const el=app.querySelector('.mc-health')
 if(!el)return
 const status=backupState()
 el.dataset.due=String(status.overdue)
 el.textContent='Backup · '+(verifiedLedger===revision?verification:status.when)
}
function backupDetails(){
 if(!active)showDesk('Safety')
 const {when,overdue}=backupState()
 ask('Backup health',line('Last export request',when)+line('Reminder interval',assumptions().backup+' days')+
 line('File check this session',verifiedLedger===revision?verification:'Check a saved file')+
 '<p>'+(overdue?'A fresh backup is due. ':'')+'An export request cannot confirm a saved file. Check a copy to validate readability and compare ordered record lists. This excludes preferences. The result expires on your next save or reload.</p>'+
 button('Back up everything',backupDialog,'primary')+button('Verify file',verifyBackup)+button('Recovery',()=>{modal.close();openPulse('Recovery')}))
}
function addHomeControls(launch){
 const row=document.createElement('div')
 row.className='mc-home-controls'
 const add=(label,action,cls='')=>{
 const el=document.createElement('button')
 el.type='button';el.className='btn '+cls;el.textContent=label
 el.onclick=()=>Promise.resolve().then(action).catch(report)
 row.append(el);return el
 }
 const choices=document.createElement('div')
 choices.className='mc-modes';choices.setAttribute('role','group');choices.setAttribute('aria-label','Home mode')
 for(const mode of ['Simple','Advanced']){
 const current=isSimple()===(mode==='Simple')
 const b=add(mode,()=>{if(!current)return setHomeMode(mode)})
 b.setAttribute('aria-pressed',String(current));choices.append(b)
 }
 row.prepend(choices)
 add('Customize',homePreferences)
 add('Timeline',()=>showDesk('Timeline'))
 add('Backup',backupDetails,'mc-health')
 const help=add('?',()=>{showDesk('Display');topicHelp('Simple and Advanced')},'mc-help')
 help.setAttribute('aria-label','Help with Home')
 launch.append(row)
 if(!db.accounts.length||!db.entries.length){
 const steps=document.createElement('details')
 steps.className='mc-first-steps'
 const next=db.accounts.length?'Record a payment':'Set up your first account'
 steps.innerHTML='<summary>Getting started · '+next+'</summary><p>1. Enter the balance immediately before your first payment. Use a nickname and only the last four digits.</p><p>2. Add an expense or review a statement. A ₹450 meal from ₹5,000 leaves ₹4,550.</p><p>3. Check the balance and verify a saved backup before changing devices.</p>'
 const link=(label,action)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;b.onclick=()=>{showDesk('Import');action()};steps.append(b)}
 if(!db.accounts.length)link('Create account',()=>edit('accounts'))
 else{link('Record payment',()=>edit('entries'));link('Check statement',compatibilityCheck)}
 launch.append(steps)
 }
}
function topicHelp(title){
 openManual()
 const root=modal.querySelector('.mc-book')
 const topic=[...root.querySelectorAll('details')].find(d=>d.querySelector('summary').textContent.toLowerCase().includes(title.toLowerCase()))
 if(!topic)return
 topic.open=true
 topic.querySelector('summary').focus({preventScroll:true})
 topic.scrollIntoView({block:'nearest'})
}
const deskHelp={Reconcile:'Reconciliation',Overview:'Rules and recurring',Import:'Import compatibility',Plan:'salary cycle',Calendar:'Calendar and reminders',Search:'Correct or find',Review:'Financial health',Cards:'Rewards and purchase',Personal:'Household and documents',Display:'Appearance, motion',Safety:'Backup health',Timeline:'Unified timeline',AI:'Optional model'}
const routeHelp={Centre:'Read the Command',Control:'Reconciliation',Recovery:'Recovery and missing',Accounts:'Manage bank',Overview:'Manage bank',Ledger:'Correct or find',Settings:'Where is Advanced',Wealth:'Net worth',Forecast:'Forecast and',Planner:'Goals, loans',Merchants:'Merchant refunds',Insights:'Categories and trends'}
function helpButton(title){
 const rules=[[/reconcil|account checks|statement coverage/i,'Reconciliation'],[/import|statement format/i,'Import compatibility'],[/backup|database health|local records/i,'Backup health'],[/transfer|installment|refund/i,'Card bills'],[/timeline/i,'Unified timeline'],[/forecast|low points|events/i,'Forecast and'],[/motion|privacy|device/i,'Appearance, motion'],[/reward/i,'Rewards and purchase'],[/goal|loan|insurance/i,'Goals, loans'],[/budget|salary/i,'salary cycle'],[/net worth|asset|wealth/i,'Net worth'],[/merchant/i,'Merchant refunds']]
 const target=rules.find(([pattern])=>pattern.test(title))?.[1]||(page==='Desk'?deskHelp[desk]:routeHelp[page])
 const help=document.createElement('button')
 help.type='button';help.className='mc-help';help.textContent='?'
 help.setAttribute('aria-label','Help with '+title)
 help.onclick=()=>topicHelp(target||'First five')
 return help
}

// Build only the requested month or the next 90 days. Work in paise throughout.
let streamState={scope:'Report month',account:'',type:'',status:'',offset:0},streamCache
function financialStream(){
 const now=today(),upcoming=streamState.scope==='Next 90 days'
 const from=upcoming?now:period+'-01',to=upcoming?isoDay(now,89):due({day:31},period)
 const key=from+'|'+to+'|'+now
 if(streamCache?.db===db&&streamCache.key===key)return streamCache.rows
 const events=[],posted=new Set()
 for(const t of db.entries){
 if(t.bill&&t.cycle)posted.add(t.bill+'|'+t.cycle)
 if(t.date>=from&&t.date<=to)events.push({t,date:t.date,status:t.date>now?'Future entry':'Recorded'})
 }
 for(let m=from.slice(0,7);m<=to.slice(0,7);m=shift(m,1)){
 for(const t of db.bills){
 if(t.start>m||t.end&&t.end<m||posted.has(t.id+'|'+m))continue
 const date=due(t,m)
 if(date>=from&&date<=to)events.push({t,date,status:date<now?'Past due':'Scheduled'})
 }
 if(m===to.slice(0,7))break
 }
 events.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)
 streamCache={db,key,rows:events}
 return events
}
function timelineDesk(){
 const s=streamState
 if(s.period!==period){s.scope="Report month";s.period=period;s.offset=0}
 if(s.account&&!db.accounts.some(a=>a.id===s.account))s.account=''
 const rows=financialStream().filter(({t,status})=>(!s.account||t.account===s.account||t.to===s.account)&&(!s.type||s.type===t.type)&&(!s.status||s.status===status))
 const controls='<div id="mc-stream">'+select('scope','Window',['Report month','Next 90 days'],s.scope)+select('account','Account',[['','All accounts'],...accList()],s.account)+select('type','Activity',[['','All types'],...types],s.type)+select('status','Status',[['','All statuses'],'Recorded','Future entry','Scheduled','Past due'],s.status)+'</div>'
 const pageSize=35
 if(s.offset>=rows.length)s.offset=0
 const move=n=>{s.offset+=n;draw();main.querySelector('#mc-stream')?.scrollIntoView({block:'center'})}
 const nav=(s.offset?button('Previous events',()=>move(-pageSize)):'')+(s.offset+pageSize<rows.length?button('More events',()=>move(pageSize)):'')
 const body=rows.slice(s.offset,s.offset+pageSize).map(({t,date,status})=>{
 const transfer=t.type==='Transfer'
 const change=transfer&&s.account===t.to?t.amount:signed(t)
 const direction=transfer?'Moved':change<0?'Out':'In'
 const account=accountName(t.account)+(t.to?' → '+accountName(t.to):'')
 return '<article class="mc-event"><small>'+esc(date+' · '+status+' · '+t.type)+'</small>'+line(hidden?'Private':t.name,direction+' '+money(Math.abs(change)))+'<small>'+esc(hidden?'Private account':account)+'</small></article>'
 }).join('')
 return block('Unified timeline',controls+'<p>Entries and recurring schedules by date. Linking a posted payment to its cycle removes that scheduled occurrence. An unlinked entry may appear alongside a schedule.</p>'+
 '<strong role="status">'+(rows.length?(s.offset+1)+'–'+Math.min(rows.length,s.offset+pageSize)+' of '+rows.length:'No matching events')+'</strong>'+body+nav,
 button('Financial calendar',()=>goDesk('Calendar')),'wide')
}
function wireStream(){
 const form=main.querySelector('#mc-stream')
 if(!form)return
 form.onchange=e=>{
 const name=e.target.name
 streamState[name]=e.target.value;streamState.offset=0;draw()
 main.querySelector('#mc-stream [name="'+name+'"]')?.focus({preventScroll:true})
 }
}
function signedText(n){return hidden?'••••':(n<0?'−':n>0?'+':'')+money(Math.abs(n))}
function explainGap(account,result){
 const {lines,unmatched,openingGap,ledgerGap,difference}=result
 const missing=lines.filter(t=>t.flag!=='Matched')
 const external=sum(missing,signed),local=sum(unmatched,t=>movement(account,t))
 const mismatch=lines.filter(r=>r.runningBalance!=null&&r.runningBalance!==r.running)
 const cause=openingGap?'Check the prior statement closing and the starting balance first.':difference?'Check the statement dates, debit and credit signs, and omitted rows.':mismatch.length?'Check posting order and the first running balance mismatch.':missing.length||unmatched.length?'Review unmatched items below. Check descriptions, references and duplicate transactions.':'Statement and ledger agree for this range.'
 return '<section class="mc-explain"><h3>Why balances differ</h3><p>Statement minus ledger. Each signed line contributes to the closing gap.</p>'+
 line('Opening difference',signedText(openingGap))+line('Unmatched statement · '+missing.length,signedText(external))+
 line('Subtract unmatched ledger · '+unmatched.length,signedText(-local))+line('Unexplained by file rows',signedText(difference))+
 line('Closing difference',signedText(ledgerGap))+'<p>'+cause+(mismatch.length?' First balance mismatch on '+esc(mismatch[0].date)+'.':'')+'</p></section>'
}
function resolveClosing(a,delta){
 const candidates=monthRows(period).filter(t=>movement(a,t)===-delta&&delta!==0)
 return '<p>'+(delta===0?'The closing amounts agree. Match the statement to check for offsetting differences.':'The statement is '+(delta>0?'higher':'lower')+' than the ledger. Compare both opening amounts and match the original rows before adjusting anything.')+'</p>'+
 (candidates.length?line('Same amount with opposite effect',candidates.length+' possible items',button('Inspect',()=>previewRows('Possible matches only',candidates))):'')+button('Match statement',()=>statementCheck(a))
}
function reconciliationDesk(){
 return block('Reconciliation',db.accounts.map(a=>{
 const check=(db.prefs.checks||[]).find(x=>x.account===a.id&&x.from===period+'-01'&&x.to===due({day:31},period))
 const status=!check?'Unchecked':!check.valid?'Changed · recheck':check.issues||check.ledgerGap||check.difference||check.openingGap?check.issues+' exceptions · gap '+signedText(check.ledgerGap):'Matched'
 return line(hidden?'Private account':accountName(a.id),status,button('Compare balance',()=>reconcile(a))+button('Match file',()=>statementCheck(a)))
 }).join('')||'<p>Add an account before matching a file.</p>',button('Import',()=>goDesk('Import')),'wide')
}

function compatibilityDesk(){
 return block('Import compatibility centre','<p>Check a file locally before posting anything. Choose an account to use its saved column mapping.</p>'+
 '<details><summary>Accepted formats and layout</summary><p>CSV or tab-separated TXT and XLS/XLSX need a date, description and either a signed amount or debit and credit columns. Add a running balance in posting order for extra checks. Use Recovery → Statement formats to map custom headers.</p><p>Text PDFs and .ocr.txt need manual review. Scans can miss rows. For backup JSON, use Safety → Review backup.</p></details>'+
 button('Check a file',compatibilityCheck,'primary')+button('Statement formats',()=>openPulse('Recovery')),'','wide')
}
function compatibilityCheck(){
 if(!db.accounts.length)return edit('accounts')
 ask('Check import compatibility',select('account','Account layout',accList())+dateChoice()+
 input('file','Statement','','file','required accept=".csv,.txt,.xlsx,.xls,.pdf"')+
 '<p>Read-only check. No entries will be saved.</p>',async(f,form)=>{
 const file=f.file
 form.querySelector('footer button').disabled=true
 const retry=button('Choose another file',compatibilityCheck)
 try{
 if(!/\.(csv|txt|xlsx?|pdf)$/i.test(file.name))throw Error('Choose a supported statement file.')
 const rows=await statement(file,f.account,{order:f.order})
 if(!form.isConnected||!modal.open)return
 if(!rows.length)throw Error('No readable records. For scanned images, export CSV or use a reviewed .ocr.txt file.')
 const {bad,checked}=checkSequence(rows)
 const issues=[],keys=new Set()
 const key=t=>JSON.stringify([t.date,t.amount,Math.sign(signed(t)),merchantKey(t.name)])
 for(const t of db.entries)if(t.account===f.account)keys.add(key(t))
 let flagged=0
 rows.forEach((t,i)=>{
 const reasons=[]
 if(!validDate(t.date))reasons.push('check date and date order')
 if(!t.name?.trim())reasons.push('missing description')
 if(!Number.isSafeInteger(t.amount)||t.amount<=0)reasons.push('check amount or conflicting debit and credit')
 if(t.type==='Transfer')reasons.push('record both accounts separately as one transfer')
 if(bad.has(i))reasons.push('running balance gap')
 if(keys.has(key(t)))reasons.push('possible duplicate')
 keys.add(key(t))
 if(t.format==='OCR')reasons.push('confirm OCR')
 if(reasons.length){flagged++;if(issues.length<80)issues.push(line('Record '+(i+1),reasons.join(' · ')))}
 })
 const uncertain=/\.(pdf|ocr\.txt)$/i.test(file.name)
 ask('Compatibility results',line('Detected records',rows.length)+line('Need review',flagged)+
 line('Running balance checks',checked?bad.size+' gaps in '+checked:'No adjacent balances')+
 '<p>'+(uncertain?'Check every extracted record against the original. ':'')+'Numbers refer to detected records, excluding headers. This check cannot detect every missing line. Confirm signs, totals and the selected account before importing.</p>'+
 (flagged>80?'<p>First 80 flagged records shown.</p>':'')+issues.join('')+retry+button('Open import',importFile))
 }catch(err){
 if(form.isConnected&&modal.open)ask('File needs attention','<p>'+esc(err.message)+'</p><p>Check the header names, worksheet and date order. Export a CSV if the source cannot be read.</p>'+retry+button('Open Recovery',()=>{modal.close();openPulse('Recovery')}))
 }
 },'Check only')
}
