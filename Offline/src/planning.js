function planSettings(){
 const v=db.prefs.edPlan||{}
 ask('Planning assumptions',field('essential','Essential categories, comma separated',v.essential)+field('fixed','Fixed categories, comma separated',v.fixed)+fee('annual','Annual provision ₹',v.annual)+num('multiple','Financial independence · years of spending',v.multiple??25,1)+select('roll','Carry budget surplus from previous month?',['No','Yes'],v.roll)+input('from','Start carrying from',v.from||period,'month')+'<p>Carry accumulates each positive remainder using current budget amounts. A month without ledger activity adds nothing. These estimates never post transactions.</p>',f=>commit(d=>{d.prefs.edPlan={...f,annual:cents(f.annual)}}))
}
function pocket(kind){
 const debt=kind==='Settlement'
 ask(kind,input('name',debt?'Person or household':'Asset')+(debt?select('side','Direction',['Lent','Borrowed'])+fee('amount','Total ₹')+fee('paid','Repaid ₹'):fee('amount','Cost ₹')+num('rate','Annual depreciation %',10))+input('date',debt?'Due date':'Purchase date',today(),'date')+'<p>Tracking only. Record money movements separately in the ledger.</p>',f=>commit(d=>{
 const row=amountMap({...f,kind,id:id()},'amount paid')
 if(!row.amount||row.paid>row.amount||+row.rate>100)throw Error('Check amounts and rate')
 ;(d.prefs.pockets??=[]).push(row)
 }))
}
function pocketLine(r){
 const debt=r.kind==='Settlement',years=Math.max(0,(Date.parse(due({day:31},period))-Date.parse(r.date))/31557600000)
 const val=debt?r.amount-r.paid:r.amount*(1-r.rate/100)**years
 return line(r.name+' · '+(debt?r.side+' · due '+r.date:'Reducing balance · '+r.rate+'%'),amountText(val),(debt?button('Update',()=>ask('Settlement',fee('paid','Total repaid ₹',r.paid),f=>commit(d=>{
 if(cents(f.paid)>r.amount)throw Error('Exceeds amount')
 d.prefs.pockets.find(x=>x.id===r.id).paid=cents(f.paid)
 }))):'')+button('Remove',()=>{if(confirm('Remove this tracker?'))return commit(d=>d.prefs.pockets=d.prefs.pockets.filter(x=>x.id!==r.id))}))
}
function convertFX(){
 ask('Manual conversion',input('currency','Currency code','USD','text','required pattern="[A-Za-z]{3}"')+num('amount','Amount',1,.01)+input('rate','₹ per unit','','number','required min="0.000001" step="any"'),f=>edit('entries',{}, {amount:cents(+f.amount*f.rate),note:f.currency+' '+f.amount+' @ ₹'+f.rate,type:'Expense'}),'Review entry')
}
function planDesk(){
 const p=db.prefs.edPlan||{},rows=monthRows(period),expenses=allocated(rows).filter(t=>t.type==='Expense')
 const bucket=k=>{const cats=new Set((p[k]||'').split(',').map(merchantKey).filter(Boolean));return sum(expenses,t=>cats.has(merchantKey(t.category))?t.amount:0)}
 const gross=sum(expenses,t=>t.amount),ess=bucket('essential'),fixed=bucket('fixed'),prior=totals(monthRows(shift(period,-12))).cost
 const end=endRows(),cash=sum(db.accounts.filter(funds),a=>balance(a,end))
 const groups=new Map(),fees=[],monthly=new Map(),accounts=new Map(db.accounts.map(a=>[a.id,a]))
 for(const t of expenses){
 const a=accounts.get(t.account),k=(a?.kind||'Other')+' · '+(a?.name||'')+((db.prefs.profiles||[]).find(x=>x.id===t.account)?.owner?' / '+db.prefs.profiles.find(x=>x.id===t.account).owner:'')
 groups.set(k,(groups.get(k)||0)+t.amount)
 if(/\b(fees?|charges?|penalty|surcharge|commission)\b/i.test(t.name+' '+t.category))fees.push(t)
 }
 for(const t of allocated(end)){
 const m=t.date.slice(0,7)
 if(m!==period&&!(p.roll==='Yes'&&m>=p.from))continue
 if(!monthly.has(m))monthly.set(m,new Map())
 const map=monthly.get(m),k=merchantKey(t.category)
 if(['Expense','Refund'].includes(t.type))map.set(k,(map.get(k)||0)-signed(t))
 }
 const budgets=db.budgets.map(b=>{
 const k=merchantKey(b.name);let carry=0
 for(const m of [...monthly.keys()].sort())if(m<period)carry=Math.max(0,carry+b.amount-(monthly.get(m).get(k)||0))
 const spent=monthly.get(period)?.get(k)||0
 return line(b.name+' · carried '+money(carry),money(carry+b.amount-spent)+' left')+bar(spent,b.amount+carry)
 }).join('')

 return block('Monthly spending',line('Essential / remaining',p.essential?money(ess)+' / '+money(gross-ess):'Set essential categories')+line('Fixed / variable',p.fixed?money(fixed)+' / '+money(gross-fixed):'Set fixed categories')+line('Runway · cash ÷ essential spending',ess&&!hidden?(cash/ess).toFixed(1)+' months':'—')+line('Provision per month',amountText((p.annual||0)/12))+line('Net spend change vs year ago',prior?money(totals(rows).cost-prior):'No baseline')+line('Independence estimate · gross × 12 × '+(p.multiple||25),amountText(gross*12*(p.multiple||25)))+'<small>Based on the selected month, including future ledger entries. No assumed returns or inflation.</small>',button('Configure',planSettings))+
 block('Budgets & carry',budgets+'<p>Uses net category spending and splits. Carry applies to this plan only.</p>',button('New budget',()=>edit('budgets')))+
 block('Payment accounts',Array.from(groups,([key,total])=>line(key,money(total))).join('')+line('Possible fees · keyword matches',money(sum(fees,t=>t.amount)),button('Inspect',()=>ask('Possible fees',transactions(fees.slice(0,50))||'No matches')))+button('Currency conversion',convertFX)+button('ATM withdrawal',()=>{
 const cash=db.accounts.find(a=>a.kind==='Cash'),bank=db.accounts.find(a=>a.kind==='Bank')
 if(!cash||!bank)throw Error('Add a Bank and Cash account first.')
 edit('entries',{}, {type:'Transfer',account:bank.id,to:cash.id,name:'Cash withdrawal'})
 }))+
 block('Personal balances & assets',(db.prefs.pockets||[]).map(pocketLine).join('')+button('Lent or borrowed',()=>pocket('Settlement'))+button('Depreciation',()=>pocket('Asset')))
}
let calendarDays
function calendarDesk(){
 const start=period+'-01',end=due({day:31},period),days=+end.slice(-2),acc=new Set(db.accounts.filter(funds).map(a=>a.id))
 const impact=t=>(acc.has(t.account)?signed(t):0)+(acc.has(t.to)?t.amount:0)
 let cash=sum(db.accounts.filter(funds),a=>a.opening)+sum(db.entries.filter(t=>t.date<start),impact)
 const actual=monthRows(period),dueRows=pending(db,period).map(b=>({...b,date:due(b,period)}))
 const future=Math.round((Date.parse(end)-Date.parse(today()))/86400000)
 const forecast=calMode==='Projected'&&future>=0&&future<=730?forecastData(db,today(),future):null
 calendarDays=new Map()
 let html=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat(new Date(start).getUTCDay())
 for(let day=1;day<=days;day++){
 const date=due({day},period),events=actual.filter(t=>t.date===date)
 cash+=sum(events,impact)
 const point=forecast?.points.find(x=>x.date===date)
 const rows=calMode==='Scheduled'?dueRows.filter(t=>t.date===date):point?[...(date===today()?events:[]),...forecast.records.filter(t=>t.date===date)]:events
 const close=calMode==='Scheduled'?null:point?point.total:cash
 calendarDays.set(date,{rows,close})
 const flow=sum(rows,impact)
 html+='<button type="button" data-cal="'+date+'" aria-label="'+date+' · '+rows.length+' entries" class="'+(date===today()?'ed-today':'')+'"><b>'+day+'</b><small>'+esc(rows.length?money(flow):'')+'</small><small>'+(rows.length||'')+'</small></button>'
 }
 return block('Cash movement · '+period,'<p>Day, change in non-card balances and number of events. Select a day to see amounts and closing cash. Scheduled shows unposted bills. Projection adds pending schedules and configured card payments from today for up to 730 days.</p>'+(calMode==='Projected'&&future>730?'<p>Outside projection range. Actual entries shown.</p>':'')+'<div class="ed-grid">'+html+'</div>', ['Actual','Scheduled','Projected'].map(k=>button(k,()=>{calMode=k;draw()},calMode===k?'primary':'')).join(''),'wide')
}
function openDay(date){
 const {rows,close}=calendarDays.get(date)
 ask(date+' · '+calMode,(close===null?'':line('Closing cash',money(close)))+rows.map(t=>line(t.name+' · '+t.type+' · '+accountName(t.account),money(t.amount))).join('')+button('Add entry',()=>edit('entries',{}, {date})))
}
