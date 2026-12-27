// Pending schedules and future ledger entries share one ordered timeline.
function forecastData(data,start=today(),days=90,scenario={}){
 const end=isoDay(start,days),cash=data.accounts.filter(funds),events=[]
 const balances=new Map(data.accounts.map(a=>[a.id,a.opening]))
 const add=e=>{if(e.date>=start&&e.date<=end)events.push(e)}
 for(const t of data.entries){
 if(t.date>start){add(t);continue}
 balances.set(t.account,balances.get(t.account)+signed(t))
 if(t.to)balances.set(t.to,balances.get(t.to)+t.amount)
 }
 const initial=new Map(balances)
 for(let m=start.slice(0,7);m<=end.slice(0,7);m=shift(m,1)){
 for(const b of pending(data,m)){
 const date=due(b,m)
 if(date<start&&b.type==='Income')continue
 add({...b,date:date<start?start:date,name:(date<start?'Past due · ':'')+b.name})
 }
 if(scenario.monthly)add({type:scenario.type,account:scenario.account,name:'Monthly scenario',amount:scenario.monthly,date:due({day:+start.slice(-2)},m)})
 }
 if(scenario.once)add({type:'Expense',account:scenario.account,name:'One-time scenario',amount:scenario.once,date:scenario.date})
 for(const a of data.accounts.filter(a=>!funds(a)&&cash.some(x=>x.id===a.payFrom))){
 const c=cardCycle(a,data.entries,start)
 if(c?.remaining&&c.deadline){
 const date=c.deadline<start?start:c.deadline
 const planned=sum(events.filter(t=>t.to===a.id&&t.date<=date),t=>t.amount)
 if(c.remaining>planned)add({type:'Transfer',account:a.payFrom,to:a.id,date,amount:c.remaining-planned,name:a.name+' · current bill'})
 }
 }
 const total=()=>sum(cash,a=>balances.get(a.id))
 const now=total(),minimum=new Map(initial),short=new Map()
 let low=now,committed=0
 const points=[],records=[]
 events.sort((a,b)=>a.date.localeCompare(b.date))
 let i=0
 for(let day=0;day<=days;day++){
 const date=isoDay(start,day)
 while(events[i]?.date===date){
 const t=events[i++]
 const amount=t.type==='Income'?Math.round(t.amount*(1+(scenario.raise||0)/100)):t.amount
 const delta=signed({...t,amount})
 balances.set(t.account,balances.get(t.account)+delta)
 if(t.to)balances.set(t.to,balances.get(t.to)+amount)
 if(day<30&&delta<0&&cash.some(a=>a.id===t.account)&&!cash.some(a=>a.id===t.to))committed-=delta
 records.push({...t,delta,total:total()})
 }
 for(const a of cash){
 const n=balances.get(a.id)
 if(n<0&&!short.has(a.id))short.set(a.id,date)
 if(n<minimum.get(a.id))minimum.set(a.id,n)
 }
 low=Math.min(low,total())
 points.push({date,total:total(),balances:Object.fromEntries(balances)})
 }
 return {now,low,initial,minimum,short,balances,records,points,committed,final:total()}
}
const cashToday=()=>db.entries.filter(t=>t.date<=today())
const dailyRoom=f=>Math.max(0,Math.floor((Math.min(f.low,f.now-f.committed)-(db.prefs.buffer||0))/30))
function warningList(f){
 const rules=assumptions()
 const warnings=[],now=today(),current=month(),alias=new Map(db.prefs.merchantAliases||[])
 const warn=(label,detail,open)=>warnings.push({label,detail,open})
 const inspect=t=>()=>edit('entries',t)
 for(const [key,date] of f.short)warn(accountName(key)+' · shortfall',date,()=>openPulse('Forecast'))
 for(const a of db.accounts.filter(x=>!funds(x))){
 const c=cardCycle(a,db.entries)
 if(c?.remaining&&c.deadline&&c.deadline<=isoDay(now,10))warn(a.name+' · payment to check',c.deadline+' · '+money(c.remaining),()=>openPulse('Control'))
 if(a.expires&&a.expires<=isoDay(now,30))warn(a.name+' · rewards expiry',a.expires,()=>cardOptions(a))
 if(a.renew&&a.renew<=isoDay(now,30))warn(a.name+' · annual fee',a.renew,()=>cardOptions(a))
 }
 for(const p of db.policies)if(p.date&&p.date<=isoDay(now,30))warn(p.name+' · review',p.date,()=>edit('policies',p))
 for(const l of db.loans)if(l.noc&&l.noc<=isoDay(now,30))warn(l.name+' · closure review',l.noc,()=>edit('loans',l))
 const introduced=new Map(),merchants=new Map(),seen=new Set(),cats=new Map(),prior=shift(current,-3)
 const refunds=new Map()
 for(const r of db.entries)if(r.refundOf)refunds.set(r.refundOf,(refunds.get(r.refundOf)||0)+r.amount)
 for(const t of db.entries){
 if(t.type!=='Expense'||t.date>now)continue
 if(t.expectedDate&&t.expectedDate<now&&t.stage!=='Cancelled'&&(refunds.get(t.id)||0)<t.expected)warn('Overdue refund · '+t.name,t.expectedDate,()=>trackReturn(t))
 const name=merchantKey(merchantName(t,alias))
 if(!introduced.has(name)||introduced.get(name)>t.date)introduced.set(name,t.date)
 if(t.date<prior+'-01')continue
 if(!merchants.has(name))merchants.set(name,{past:0,n:0,rows:[],total:0})
 const g=merchants.get(name)
 const recent=t.date.startsWith(current)
 if(recent){
 const key=JSON.stringify([name,t.date,t.account,t.amount])
 if(seen.has(key))warn('Possible repeat · '+t.name,t.date+' · '+money(t.amount),inspect(t))
 seen.add(key);g.rows.push(t);g.total+=t.amount
 }else{g.past+=t.amount;g.n++}
 for(const [category,value] of partRows(t)){
 const c=cats.get(category)||[0,0]
 c[+recent]+=value;cats.set(category,c)
 }
 }
 for(const [key,g] of merchants){
 const show=()=>{Object.assign(shop,{scope:'Month',account:'',q:'',key,detail:0});openPulse('Merchants');period=current;draw()}
 if(introduced.get(key)?.startsWith(current)&&g.rows.length)warn('First seen · '+key,introduced.get(key),show)
 const limit=db.prefs.shopLimits?.find(v=>v.key===key)?.limit
 if(limit&&g.total>limit)warn(key+' · purchases above limit',money(g.total-limit)+' over',show)
 for(const t of g.rows)if(g.n>=3&&t.amount>rules.spike*g.past/g.n)warn('Over '+rules.spike+'× previous average · '+t.name,money(t.amount),inspect(t))
 }
 for(const [cat,[base,n]] of cats)if(base&&n>base/3*(1+rules.category/100))warn(cat+' · >'+rules.category+'% above 3-month average',money(n)+' vs '+money(Math.round(base/3)),()=>{range='Month';category=cat;filter=query=kind=batch='';openPulse('Ledger');period=current;draw()})
 if(!db.prefs.backupAt||db.prefs.backupAt<isoDay(now,-rules.backup))warn('Backup reminder',db.prefs.backupAt||'No recent export',backupDialog)
 return warnings
}
function centre(){
 const horizon=assumptions().days,f=forecastData(db,today(),horizon),entries=cashToday(),notice=warningList(f)
 const cards=-sum(db.accounts.filter(a=>!funds(a)),a=>Math.min(0,balance(a,entries)))
 const debt=cards+sum(db.loans,l=>l.principal),worth=sum(db.accounts,a=>balance(a,entries))+sum(db.assets,x=>x.value)-sum(db.loans,l=>l.principal)
 const top=merchantGroups(entries.filter(t=>t.date.startsWith(month())),new Map(db.prefs.merchantAliases||[]),db.entries).slice(0,5)
 const history=worthHistory(),last=history.at(-1)
 const metric=(s,v)=>'<div><span>'+esc(s)+'</span><b>'+fmtVisualKpi(v)+'</b></div>'
 const glass=app.querySelector('.glass-current')?.outerHTML.replaceAll('water-','studio-water-')||''
 const spotlight='<section class="card wide studio-hero">'+glass+'<small>INDIA · '+today()+'</small><h2>Financial Command Centre</h2><div class="cc-metrics">'+metric('Liquid cash',money(f.now))+metric('Daily room · estimate',money(dailyRoom(f)))+metric('Cards + loans',money(debt))+metric('Net worth',money(worth))+'</div><p>Daily room reserves the next 30 days of scheduled outflows and your buffer, capped by the lowest projected cash balance. Unscheduled costs can reduce it.</p>'+button('+ Quick log',openQuickLog)+button('Reserve buffer',()=>ask('Minimum cash reserve',fee('buffer','Reserve ₹',db.prefs.buffer),v=>commit(d=>d.prefs.buffer=cents(v.buffer))))+button('Explain cash',()=>traceCash(f))+button('Assumptions',adjustAssumptions)+button('Accountant report',reportDialog)+button(horizon+'-day outlook',()=>openPulse('Forecast'))+'</section>'
 const panels={
 Alerts:()=>block('Needs attention · '+notice.length,notice.slice(0,6).map(n=>line(n.label,n.detail,button('Review',n.open))).join('')||'<small>No active reminders</small>',notice.length>6?button('View all',()=>ask('All reminders',notice.map(n=>line(n.label,n.detail,button('Review',()=>{modal.close();n.open()}))).join(''))):''),
 Payments:()=>block('Next scheduled events',f.records.slice(0,6).map(t=>line(t.date+' · '+t.name,money(t.delta))).join(''),button('Schedule',()=>edit('bills'))),
 Spending:()=>block('Where money went · '+month(),spendingMixCard(entries)+top.map(g=>line(g.name,money(g.net))).join(''),button('Merchants',()=>{Object.assign(shop,{scope:'Month',account:'',q:'',key:'',offset:0});period=month();openPulse('Merchants')})),
 Wealth:()=>block('Wealth movement',(last?line('Since '+last.date,money(worth-last.total)):'<p>Save a snapshot to start tracking changes.</p>')+line('Assets outside accounts',money(sum(db.assets,x=>x.value)))+line('Next '+horizon+' days · cash change',money(f.final-f.now)),button('Wealth',()=>openPulse('Wealth')))
 }
 const order=db.prefs.ccOrder||Object.keys(panels)
 return spotlight+order.filter(k=>Object.hasOwn(panels,k)).map(k=>db.prefs.panelSizes?.[k]==='Wide'?panels[k]().replace('card-lift','card-lift wide'):panels[k]()).join('')+block('Personalize',button('Size & visibility',arrangeHome)+button('Arrange panels',()=>ask('Arrange panels',order.map((k,i)=>select(k,k,['1','2','3','4'],String(i+1))).join(''),v=>commit(d=>d.prefs.ccOrder=order.slice().sort((a,b)=>v[a]-v[b]))))+appearanceButtons(),'','wide')
}
let scenario=null
function simulate(){
 ask('What if?',select('account','Account',accList().filter(([k])=>funds(db.accounts.find(a=>a.id===k))))+fee('once','One-time purchase or prepayment ₹',0)+input('date','Payment date',today(),'date','required min="'+today()+'" max="'+isoDay(today(),365)+'"')+select('type','Monthly change',['Expense','Investment','Income'])+fee('monthly','Monthly change ₹',0)+num('raise','Income change % · −100 for no income',0,-100)+input('days','Horizon in days',assumptions().days,'number','required min=30 max=365 step=1')+select('loan','Apply prepayment to',[['','No loan'],...db.loans.map(l=>[l.id,l.name])])+select('goal','Allocate monthly investment to',[['','No goal'],...db.goals.map(g=>[g.id,g.name])]),v=>{
 if(!v.account)throw Error('Add a cash or bank account first.')
 if(+v.once&&v.date>isoDay(today(),+v.days))throw Error('Choose a payment date inside the forecast horizon.')
 if(v.loan&&cents(v.once)>db.loans.find(l=>l.id===v.loan).principal)throw Error('Prepayment exceeds principal.')
 scenario=amountMap({...v,raise:+v.raise,days:+v.days},'once monthly');modal.close();draw()
 },'Simulate')
}
function forecastPage(){
 const s=scenario||{},h=s.days||assumptions().days,f=forecastData(db,today(),h,s),base=scenario?forecastData(db,today(),h):f
 const a=db.accounts.filter(funds)
 const loan=db.loans.find(l=>l.id===s.loan),goal=db.goals.find(g=>g.id===s.goal)
 const change=loan?schedule({...loan,principal:loan.principal-s.once},loan.extra):null
 const calendar=a.map(x=>'<details><summary>'+esc(x.name)+' · '+money(f.balances.get(x.id))+'</summary>'+f.points.map(p=>line(p.date,money(p.balances[x.id]))).join('')+'</details>').join('')
 return block(h+'-day forecast',forecastGraph(f,base)+line('Starting cash',money(f.now))+line('Projected cash',money(f.final))+line('Lowest daily close',money(f.low))+(scenario?line('Change vs baseline',money(f.final-base.final))+(loan?line('Illustrative remaining loan term after payment',change?change.length+' months':'Check payment'):'')+(goal&&s.type==='Investment'&&s.monthly?line('Goal at that contribution rate',Math.ceil(Math.max(0,goal.target-goal.saved)/s.monthly)+' months'):''):'')+
 '<p>Includes future entries, unposted schedules and current card dues with a selected funding account. Schedule loan EMIs and future income explicitly. Link recurring entries to avoid double counting. No assumed spending or interest. Scenario payments start today, separate from the ledger.</p>',button('What if?',simulate,'primary')+(scenario?button('Reset',()=>{scenario=null;draw()}):''),'wide')+
 block('Account low points',a.map(x=>line(x.name+(f.short.has(x.id)?' · shortfall '+f.short.get(x.id):''),money(f.minimum.get(x.id)))).join('')+calendar)+
 block('Event calendar',f.records.map(t=>line(t.date+' · '+t.name+' · '+accountName(t.account),money(t.delta)+' → '+money(t.total))).join(''))
}
function merchantIntelligence(g){
 const aliases=new Map(db.prefs.merchantAliases||[])
 const groups=merchantGroups(db.entries.filter(t=>!shop.account||t.account===shop.account),aliases)
 const metrics=x=>{
 const orders=x.rows.filter(t=>t.type==='Expense'),counts=new Map()
 let weekend=0
 for(const t of orders){const day=new Date(t.date).getUTCDay();counts.set(day,(counts.get(day)||0)+1);if(day===0||day===6)weekend+=t.amount}
 const best=[...counts].sort((a,b)=>b[1]-a[1])[0]
 const recent=m=>sum(orders.filter(t=>t.date.startsWith(m)),t=>t.amount)
 const now=recent(month()),prior=recent(shift(month(),-1))
 const acc=new Map()
 for(const t of orders)acc.set(t.account,1+(acc.get(t.account)||0))
 const key=[...acc].sort((a,b)=>b[1]-a[1])[0]?.[0]
 const first=orders.reduce((a,t)=>a<t.date?a:t.date,today())
 return '<h3>'+esc(x.name)+'</h3>'+line('Lifetime net · '+x.rows.length+' entries',money(x.net))+line('Highest purchase',money(orders.reduce((n,t)=>Math.max(n,t.amount),0)))+line('First purchase',orders.length?first:'—')+line('Most orders',best?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][best[0]]+' · '+accountName(key):'—')+line('Weekdays / weekend',money(x.gross-weekend)+' / '+money(weekend))+line('Delivery / discounts entered',money(sum(orders,t=>t.delivery||0))+' / '+money(sum(orders,t=>t.discount||0)))+line('This month / last month',money(now)+' / '+money(prior))+line('Change in purchases',prior&&!hidden?((now/prior-1)*100).toFixed(1)+'%':'—')+line('Current month × 12 / 25% saving',money(now*12)+' / '+money(now*3))
 }
 const x=groups.find(v=>v.key===g.key)
 const limit=db.prefs.shopLimits?.find(v=>v.key===g.key)?.limit||0
 ask('Merchant comparison',select('other','Compare all dates with',[['','Choose merchant'],...groups.filter(v=>v!==x).map(v=>[v.key,v.name])])+metrics(x)+'<div id="comparison"></div>'+fee('limit','Monthly purchase alert across accounts ₹ · 0 disables',limit),v=>commit(d=>{
 d.prefs.shopLimits=[...(d.prefs.shopLimits||[]).filter(r=>r.key!==g.key),{key:g.key,limit:cents(v.limit)}]
 }),'Save alert')
 $('dialog [name=other]').onchange=e=>$('#comparison').innerHTML=e.target.value?metrics(groups.find(v=>v.key===e.target.value)):''
}

function forecastGraph(f,base){
 if(hidden)return ''
 const series=[...f.points,...base.points].map(p=>p.total)
 const low=Math.min(...series),high=Math.max(...series)
 const y=n=>high===low?54:94-80*(n-low)/(high-low)
 const path=list=>list.map((p,i)=>(i?'L':'M')+(600*i/(list.length-1)).toFixed(2)+' '+y(p.total).toFixed(2)).join(' ')
 const trace=path(f.points)
 return '<div class="fc-graph"><div><b>'+money(high)+'</b><small>Daily closing cash'+(f!==base?' · dashed baseline':'')+'</small></div><svg viewBox="0 0 600 104" preserveAspectRatio="none" aria-label="Daily cash trend"><defs><linearGradient id="fcFill" x2="0%" y2="100%"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs><path fill="url(#fcFill)" d="'+trace+' L600 104H0Z"/>'+(f!==base?'<path d="'+path(base.points)+'" stroke="var(--secondary)" stroke-dasharray="4 4" fill="none"/>':'')+(low<0&&high>0?'<path stroke="var(--neg)" d="M0 '+y(0)+'h600"/>':'')+'<path d="'+trace+'" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div><b>'+money(low)+'</b><span>Through '+f.points.at(-1).date+'</span></div></div>'
}
