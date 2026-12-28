const sections=['Overview','Import','Plan','Calendar','Search','Review','Cards','Personal','Display','Safety','Timeline','Reconcile',...(edition==='Online'?['AI']:[])]
let desk='Overview',calMode='Actual',question='',currentHits=[],lastDuplicateScan=null
function workspaceTabs(){
 const el=document.createElement('div')
 el.className='subtab-bar pulse-tabs ed-links'
 for(const [label,action] of [['Home',()=>render()],['Command Centre',()=>openPulse('Centre')],[edition+' workspace',()=>{}],['Ledger',()=>openPulse('Ledger')],['Settings',()=>openPulse('Settings')]]){
 const b=document.createElement('button');b.type='button';b.className='subtab-btn';b.textContent=label;b.onclick=action
 if(label.endsWith('workspace'))b.dataset.tool='Desk'
 el.append(b)
 }
 return el
}
function goDesk(s){desk=s;draw();window.scrollTo(0,0)}
function workspace(){
 const bar=deskButtons()
 const labels={Timeline:'Financial timeline',Reconcile:'Reconciliation',Display:'Display & shortcuts',Review:'Financial health',Cards:'Card intelligence',Personal:'Household & documents',Overview:'Rules & confidence',Import:'Statement review',Plan:'Spending plan',Calendar:'Financial calendar',Search:'Search the ledger',Safety:'Data health & portability',AI:'Optional AI assistant'}
 const header='<section class="wide ed-head"><div class="ed-heading"><div><small>'+edition.toUpperCase()+' · '+(portableSeed?'PORTABLE COPY':'MC PULSE')+'</small><h2>'+labels[desk]+'</h2></div>'+workspaceStepper()+'</div><nav aria-label="Workspace">'+bar+'</nav></section>'
 const content={Timeline:timelineDesk,Reconcile:reconciliationDesk,Display:displayDesk,Review:reviewFinance,Cards:cardDesk,Personal:personalDesk,Overview:overviewDesk,Import:importDesk,Plan:planDesk,Calendar:calendarDesk,Search:searchDesk,Safety:safetyDesk,AI:()=>aiPanel()}
 return header+(desk==='Import'?compatibilityDesk():'')+content[desk]()
}
function wireWorkspace(){
 if(desk==='Timeline')wireStream()
 main.querySelector('.mc-prev')?.setAttribute('aria-label','Previous month');main.querySelector('.mc-next')?.setAttribute('aria-label','Next month')
 if(desk==='Display')liveMeter()
 if(desk==='Import')wireInbox()
 $('#tool-body [name=workspaceMonth]').onchange=e=>{if(validDate(e.target.value+'-01')){period=e.target.value;draw()}}
 if(desk==='Calendar')main.querySelectorAll('[data-cal]').forEach(el=>el.onclick=()=>openDay(el.dataset.cal))
 if(desk==='Search'){
 const form=$('#ed-ask')
 form.onsubmit=e=>{e.preventDefault();mixFilter=null;question=form.elements.q.value.trim();draw()}
 }
 if(desk==='AI')wireAI()
}
const everyday={Swiggy:'Food delivery',Zomato:'Food delivery',BookMyShow:'Entertainment',Blinkit:'Groceries',Zepto:'Groceries',BigBasket:'Groceries',Uber:'Travel',Ola:'Travel',Rapido:'Travel',IRCTC:'Travel',Netflix:'Subscriptions',Spotify:'Subscriptions',PVR:'Entertainment',INOX:'Entertainment',Instamart:'Groceries'}
function classifyRecord(name){
 const key=merchantKey(name)
 const correct=(db.prefs.learned||[]).find(r=>r.key===key)
 if(correct)return {category:correct.category,reason:'Confirmed name rule'}
 const rule=db.rules.find(r=>key.includes(merchantKey(r.name)))
 if(rule)return {category:rule.category,reason:'Rule · '+rule.name}
 const brand=merchantName({name:String(name||'')},new Map(db.prefs.merchantAliases||[]))
 if(/instamart/i.test(name))return {category:'Groceries',reason:'Estimated · Instamart'}
 if(Object.hasOwn(everyday,brand))return {category:everyday[brand],reason:'Estimated · '+brand}
 return {category:'Other',reason:'Needs review'}
}
function teach(name='',value=''){
 ask('Remember a name',input('name','Exact statement description',name)+input('category','Preferred category',value)+'<p>Matches this description ignoring case and extra spaces. Applies to future suggestions only.</p>',f=>commit(d=>{
 const key=merchantKey(f.name)
 if(!key||!f.category.trim())throw Error('Enter a description and category.')
 d.prefs.learned=[...(d.prefs.learned||[]).filter(r=>r.key!==key),{key,category:f.category.trim()}]
 }))
}
function profile(a){
 const current=(db.prefs.profiles||[]).find(r=>r.id===a.id)||{}
 ask(a.name+' · Profile',field('institution','Bank or provider',current.institution)+field('owner','Owner or household',current.owner)+optDate('opened','Opened',current.opened)+optDate('closed','Closed',current.closed)+select('expected','Expect a monthly statement?',['Yes','No'],current.expected||(['Bank','Credit card'].includes(a.kind)?'Yes':'No'))+fee('minimum','Minimum balance ₹',current.minimum),f=>commit(d=>{
 if(f.closed&&f.opened>f.closed)throw Error('Check opening and closing dates')
 d.prefs.profiles=[...(d.prefs.profiles||[]).filter(x=>x.id!==a.id),{...f,id:a.id,minimum:cents(f.minimum)}]
 }))
}
const monthRows=m=>ledgerIndex().months.get(m)||[]
const edStat=(name,n,context)=>'<div><small>'+esc(name)+'</small><strong>'+esc(n)+'</strong><small>'+esc(context)+'</small></div>'
function overviewDesk(){
 const rows=monthRows(period),stats=totals(rows),unknown=rows.filter(t=>!t.category||t.category==='Other')
 const names=new Map()
 for(const t of unknown)names.set(t.name,t)
 const metrics=edStat('Net flow',money(stats.net),'Calculated · '+rows.length+' rows')+edStat('Needs review',unknown.length,'Missing or Other category')+edStat('Rules',db.rules.length+(db.prefs.learned||[]).length,'Personal library')+edStat('Statements',coverageSummary(),'Verified / expected · 6 mo')
 return block('Evidence for '+period,'<div class="shop-metrics">'+metrics+'</div><details><summary>How these figures are calculated</summary><p>Net = income − expenses + refunds − investments − loan payments. Transfers are excluded. A verified month has a saved full-month reconciliation with zero exceptions and no subsequent ledger changes affecting its balance. Entries alone do not prove statement coverage. Estimates require confirmation.</p></details>',button('Coverage',()=>goDesk('Import')),'wide')+
 block('Merchant memory',Array.from(names.values()).slice(0,10).map(t=>line(t.name,classifyRecord(t.name).reason,button('Teach',()=>teach(t.name,classifyRecord(t.name).category)))).join('')+'<p>Exact rules take priority over contains rules and brand estimates. Use Entries & imports to edit existing transactions.</p>'+(db.prefs.learned||[]).map(r=>line(r.key,r.category,button('Forget',()=>commit(d=>d.prefs.learned=d.prefs.learned.filter(v=>v.key!==r.key))))).join('')+listRules(),button('New rule',()=>teach()))+
 block('Account library',db.accounts.map(a=>{
 const v=(db.prefs.profiles||[]).find(r=>r.id===a.id)
 const n=balance(a,endRows())
 return line([accountName(a.id),[v?.institution,v?.owner].filter(Boolean).join(' / ')].filter(Boolean).join(' · '),v?.minimum&&n<v.minimum?'Below minimum':money(n),button('Profile',()=>profile(a)))
 }).join(''),button('Add account',()=>edit('accounts')))+
 block('Recurring changes',repeatSignals()||'<p>Not enough repeated purchases to compare.</p>',button('Upcoming',()=>openPulse('Forecast')),'wide')
}
function listRules(){return button('Contains rules',()=>openPulse('Ledger'))+button('Merchant groups',()=>openPulse('Merchants'))}
function repeatSignals(){
 const by=new Map()
 for(const t of db.entries)if(t.type==='Expense'&&t.date>=shift(period,-3)+'-01'&&t.date.slice(0,7)<=period){
 const key=merchantKey(t.name)
 if(!by.has(key))by.set(key,new Map())
 const m=by.get(key),monthKey=t.date.slice(0,7)
 m.set(monthKey,(m.get(monthKey)||0)+t.amount)
 }
 const out=[]
 for(const [key,m] of by){
 const prior=[1,2,3].map(i=>m.get(shift(period,-i)))
 if(!prior.every(Boolean))continue
 const avg=sum(prior,n=>n)/3,cur=m.get(period)
 if(!cur||Math.abs(cur-avg)>avg*.15)out.push(line(key,cur?money(cur)+' vs '+amountText(avg)+' avg':period>=month()?'Not seen yet':'Possible missed payment',button('Inspect',()=>{question=key;goDesk('Search')})))
 }
 return '<small>Estimated from three consecutive prior months. Flags absences and changes over 15% in monthly spend.</small>'+out.join('')
}
function searchLedger(raw){
 let q=merchantKey(raw).replace(/[?]/g,'').replace(/[,₹]/g,'')
 const limit=q.match(/\b(above|over|below|under)\s*(\d+(?:\.\d+)?)/)
 if(limit)q=q.replace(limit[0],'')
 const spans=q.match(/\blast (\d+) months?\b/),year=q.match(/\b(20\d{2}|19\d{2})(?:-(0[1-9]|1[012]))?\b/)
 let start='',end='9999-12'
 if(spans){end=month();start=shift(end,1-Math.min(1200,Math.max(1,+spans[1])));q=q.replace(spans[0],'')}
 else if(year){start=year[2]?year[0]:year[1]+'-01';end=year[2]?start:year[1]+'-12';q=q.replace(year[0],'')}
 else if(q.includes('last year')){start=(+today().slice(0,4)-1)+'-01';end=shift(start,11);q=q.replace('last year','')}
 else if(/(this|last) month/.test(q)){start=end=q.includes('last month')?shift(month(),-1):month();q=q.replace(/(this|last) month/,'')}
 const named=q.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/)
 if(named){
 const m=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(named[1].slice(0,3))+1
 start=end=(year?.[1]||period.slice(0,4))+'-'+String(m).padStart(2,'0')
 q=q.replace(named[0],'')
 }
 const card=/\b(?:credit )?card payments?\b/.test(q)
 if(card)q=q.replace(/\b(?:credit )?card payments?\b/,'')
 const cards=new Set(db.accounts.filter(a=>!funds(a)).map(a=>a.id))
 const pending=/refunds? pending|pending refunds?/.test(q)
 const interest=q.includes('interest paid')
 const high=q.includes('highest spending month')
 if(pending)q=q.replace(/refunds? pending|pending refunds?/,'')
 const type=card?'Transfer':pending||high||/\b(spend|spent|expenses?|spending)\b/.test(q)?'Expense':interest?'Loan payment':/refunds?/.test(q)?'Refund':/income/.test(q)?'Income':/transfers?/.test(q)?'Transfer':''
 const words=q.replace(/\b(show|me|my|all|transactions?|expenses?|spend|spent|how|much|did|i|on|in|for|spending|refunds?|income|transfers?|total|interest|paid|highest|month)\b/g,' ').split(/\s+/).filter(Boolean)
 const accounts=new Map(accList())
 const hits=db.entries.filter(t=>{
 const m=t.date.slice(0,7)
 if(card&&!cards.has(t.to))return false
 if(m<start||m>end||type&&type!==t.type||interest&&!t.loan)return false
 if(pending&&(!t.stage||t.stage==='Cancelled'||refundState(t).left<=0))return false
 if(limit&&!(limit[1]==='above'||limit[1]==='over'?t.amount>cents(limit[2]):t.amount<cents(limit[2])))return false
 const hay=merchantKey([t.name,t.category,t.ref,t.note,accounts.get(t.account),accounts.get(t.to),t.type,t.alloc].join(' '))
 return words.every(w=>hay.includes(w))
 })
 let note=''
 if(high){
 const months=new Map()
 for(const t of hits){const m=t.date.slice(0,7);months.set(m,(months.get(m)||0)+t.amount)}
 const top=[...months].sort((a,b)=>b[1]-a[1])[0]
 if(top)note='Highest · '+top[0]+' · '+money(top[1])
 }
 const amount=sum(hits,t=>pending?refundState(t).left:interest?t.amount-t.part:type?t.amount:t.type==='Transfer'?0:signed(t))
 return {hits:latest(hits),note,summary:(pending?'Outstanding refund':card?'Card payments':interest?'Interest and fees on linked payments':type?type+' total':'Signed total excluding transfers')+' · '+money(amount),dates:(start||'Beginning')+' – '+(end==='9999-12'?'latest':end)}
}
function searchDesk(){
 const examples=['Swiggy last 6 months','Expenses above 5000','Refunds pending','Highest spending month','Total interest paid','Compare January and February','Card payments March']
 const form='<form id="ed-ask">'+input('q','Merchant, category, account, reference or supported question',question,'search','required')+'<button class="btn btn-primary">Find</button></form>'+examples.map(s=>button(s,()=>{mixFilter=null;question=s;draw()})).join('')
 let result=''
 const compare=question.match(/^compare (\w+) (?:and|vs) (\w+)$/i)
 if(mixFilter!==null&&mixFilter===question){
 currentHits=latest(monthRows(period).filter(t=>t.type==='Expense'&&t.category===mixFilter))
 result=line(period+' · '+currentHits.length+' expenses',money(sum(currentHits,t=>t.amount)),button('Clear filter',()=>{mixFilter=null;question='';draw()}))+transactions(currentHits.slice(0,50))+button('Export category CSV',()=>exportCSV(currentHits))
 }else if(compare){
 const lookup=s=>['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(s.toLowerCase().slice(0,3))+1
 result=compare.slice(1).map(s=>{
 if(!lookup(s))return '<p>Use month names for this comparison.</p>'
 const m=period.slice(0,5)+String(lookup(s)).padStart(2,'0'),t=totals(monthRows(m))
 return line(m,'Income '+money(t.income)+' · Spending '+money(t.cost)+' · Net '+money(t.net))
 }).join('')
 }else if(question){
 const data=searchLedger(question);currentHits=data.hits
 result=data.hits.length?line(data.dates+' · '+data.hits.length+' matches',data.summary,button('CSV',()=>exportCSV(currentHits)))+'<p>'+esc(data.note)+'</p>'+transactions(data.hits.slice(0,50))+'<small>Newest 50 shown. CSV includes all matches.</small>':'<p>No matching records or unsupported wording. Try an example above.</p>'
 }
 return crossSearch(question)+block('Search locally',form+'<p>Uses filters, not AI. Month comparisons use the selected report year. Without a date, search covers all entries.</p>'+result,'','wide')
}

