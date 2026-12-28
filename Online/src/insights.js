function planProfile(){
 const v=db.prefs.assumptions||{}
 ask('Cash and independence assumptions',input('payday','Salary day of month',v.payday||1,'number','min=1 max=31 required')+fee('reserve','Protected cash ₹',v.reserve)+fee('needs','Monthly essentials ₹',v.needs)+fee('stash','Invested for independence ₹',v.stash)+fee('add','Monthly contribution ₹',v.add)+num('inflation','Inflation %',v.inflation??5)+num('growth','Annual return %',v.growth??7,-99)+num('years','Projection years',v.years||10,1)+'<p>These are illustrative assumptions. Edit them to match your situation.</p>',f=>commit(d=>{
 if(!Number.isInteger(+f.years)||+f.years>80||+f.inflation>100||+f.growth>100)throw Error('Check rates and years')
 d.prefs.assumptions=amountMap(f,'reserve needs stash add')
 }))
}
function previewRows(title,rows){
 let offset=0
 function show(){ask(title,line('Rows',rows.length)+transactions(rows.slice(offset,offset+25))+(offset?button('Back',()=>{offset-=25;show()}):'')+(rows.length>offset+25?button('Next',()=>{offset+=25;show()}):'')+button('Export CSV',()=>exportCSV(rows)))}
 show()
}
function reviewFinance(){
 const p=db.prefs.assumptions||{},now=today(),day=+p.payday||1
 const start=due({day},month())<=now?month():shift(month(),-1)
 const from=due({day},start),until=due({day},shift(start,1)),days=(Date.parse(until)-Date.parse(now))/86400000
 const f=forecastData(db,now,days-1),cashIds=new Set(db.accounts.filter(funds).map(a=>a.id))
 const costs=f.records.filter(t=>t.delta<0&&cashIds.has(t.account)&&!cashIds.has(t.to))
 const protectedCash=(p.reserve||0)+sum(db.prefs.profiles||[],a=>cashIds.has(a.id)?a.minimum||0:0)
 const safe=f.now+sum(costs,t=>t.delta)-protectedCash
 const cycle=db.entries.filter(t=>t.date>=from&&t.date<=now)
 const rows=monthRows(period),m=totals(rows),verified=coverage(),missing=verified.expected-verified.verified
 const unknown=rows.filter(t=>!t.category||t.category==='Other')
 const fees=rows.filter(t=>t.type==='Expense'&&/late fee|annual fee|penalty|surcharge|commission|convenience|finance charge|interest charge|processing fee/i.test(t.name+' '+t.category))
 const locked=db.prefs.closedMonths?.includes(period)
 const subscriptions=recurrenceCandidates()
 const closed=button(locked?'Reopen month':'Lock month',toggleClosed)
 return block('Until payday · '+new Date(until).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),'<div class="shop-metrics">'+edStat('Available after commitments',money(Math.max(0,safe)),safe<0?'Shortfall '+money(-safe):days+' days')+edStat('Daily allowance',money(Math.max(0,Math.floor(safe/days))),'No future income counted')+edStat('Cycle net',money(totals(cycle).net),from+' to today')+edStat('Protected',money(protectedCash),'Reserve + minimums')+'</div><p>Cash now less scheduled outflows, configured card payments and protected balances. Unscheduled costs and unfunded card bills may be missing.</p>'+button('Salary cycle',()=>previewRows('Current pay cycle',cycle))+button('Commitments',()=>ask('Cash commitments',costs.map(t=>line(t.date+' · '+t.name,money(t.delta))).join('')))+button('Test purchase',()=>ask('Purchase today',num('cost','Purchase ₹',0,.01),v=>{
 const left=safe-cents(v.cost)
 ask('After the purchase',line('Cash after planned costs and reserve',money(left))+line('Daily allowance',money(Math.max(0,Math.floor(left/days))))+line('First day below protected cash',f.points.find(t=>t.total-cents(v.cost)<protectedCash)?.date||'None in forecast')+'<p>Daily projection includes scheduled income. No entry was created.</p>')
 },'Calculate')),button('Assumptions',planProfile),'wide')+
 block('Health & closing · '+period,line('Recorded net flow',money(m.net),button('Entries',()=>previewRows(period,rows)))+line('Needs classification',unknown.length,button('Check categories',()=>previewRows('Unclassified',unknown)))+line('Unverified · last six months',missing,button('Match',()=>goDesk('Import')))+line('Potential fees · keyword matches',money(sum(fees,t=>t.amount)),button('See fees',()=>previewRows('Potential fees',fees)))+'<p>'+(!rows.length?'No records in this month.':m.net<0?'Outflows exceed income. Check large costs and refunds.':'Recorded income covers recorded outflows.')+' Locking prevents entry changes until reopened. A lock does not verify missing statements.</p>',closed)+
 block('Recurring charges · estimates','<small>Three monthly or two yearly purchases with similar spacing. Confirm recurring payments before scheduling.</small>'+subscriptions.sort((a,b)=>a.next.localeCompare(b.next)).slice(0,30).map(({last,prev,next,group})=>line(last.name+' · '+(next<now?'Not seen since ':'Next ')+(next<now?last.date:next),money(last.amount)+' · Δ '+money(last.amount-prev.amount),button('History',()=>previewRows(last.name,group)))).join(''))+
 independence(p,f.now)+timelinePanel()
}
function independence(p,cash){
 if(!p.needs)return block('Income interruption & independence','Set monthly essentials and investments to model a loss of income.',button('Set assumptions',planProfile))
 const annual=p.needs*12,multiple=+db.prefs.edPlan?.multiple||25
 let capital=p.stash,goal=annual*multiple,first=capital>=goal?0:null
 for(let n=1;n<=p.years*12;n++){
 capital=capital*(1+p.growth/100)**(1/12)+p.add
 goal*= (1+p.inflation/100)**(1/12)
 if(first===null&&capital>=goal)first=n
 }
 return block('Income interruption',line('No salary · cash ÷ essentials',hidden?'••••':Math.max(0,cash/p.needs).toFixed(1)+' months')+line('Balance after 90 days without income',money(cash-p.needs*3))+line('Projected investments · year '+p.years,amountText(capital))+line('Target · '+multiple+'× inflated annual costs',amountText(goal))+line('First crossing',hidden?'••••':first===null?'Outside horizon':shift(month(),first))+'<p>Assumes constant rates and contributions at month end. Excludes taxes, fees and unscheduled costs.</p>',button('Adjust',planProfile))
}
function timelinePanel(){
 const years=new Map()
 for(const t of db.entries){const y=t.date.slice(0,4);if(!years.has(y))years.set(y,[]);years.get(y).push(t)}
 return block('Financial timeline',button('Unified timeline',()=>showDesk('Timeline'))+[...years.keys()].sort().reverse().map(y=>{
 const rows=years.get(y),r=totals(rows)
 return line(y+' · '+rows.length+' entries',money(r.net),button('Details',()=>previewRows(y,latest(rows))))
 }).join('')+button('Net worth history',()=>openPulse('Wealth')))
}
function personalDesk(){
 const profiles=db.prefs.profiles||[],people=[...new Set(profiles.map(r=>r.owner).filter(Boolean))]
 const person=name=>{
 const ids=new Set(profiles.filter(r=>r.owner===name).map(r=>r.id))
 const rows=monthRows(period).filter(t=>ids.has(t.account))
 return line(name+' · '+ids.size+' accounts',money(totals(rows).net),button('Inspect',()=>previewRows(name,rows)))
 }
 const shares=db.prefs.shares||[],docs=db.prefs.taxDocs||[]
 return block('Household · '+period,line('Combined net · all accounts',money(totals(monthRows(period)).net))+people.map(person).join('')+'<p>Set each account owner in Profile. These are reporting groups in the same ledger. Internal transfers are excluded.</p>'+db.accounts.map(a=>line(accountName(a.id),profiles.find(x=>x.id===a.id)?.owner||'Unassigned',button('Profile',()=>profile(a)))).join(''))+
 block('Shared expenses',shares.map(s=>line(s.name+' · '+s.reason,money(s.due-s.got)+' due',button('Settle',()=>ask(s.name,fee('got','Total received ₹',s.got),f=>commit(d=>{
 if(cents(f.got)>s.due)throw Error('Check share')
 d.prefs.shares.find(x=>x.id===s.id).got=cents(f.got)
 })))+removeTracker('shares',s))).join('')+'<p>Tracking only. Record the original expense and reimbursements once in the ledger.</p>',button('Split bill',splitBill))+
 block('Tax documents',docs.map(s=>line(s.year+' · '+s.name+' · '+s.kind,s.status,button('Update',()=>taxDocument(s))+removeTracker('taxDocs',s))).join('')+'<p>Local checklist with reference notes. Keep original files separately.</p>',button('Add document',()=>taxDocument()),'wide')
}
function removeTracker(key,s){
 return button('Remove',()=>{if(confirm('Remove tracker?'))return commit(d=>d.prefs[key]=d.prefs[key].filter(x=>x.id!==s.id))})
}
function splitBill(){
 ask('Split equally',input('reason','Expense')+num('total','Bill ₹',0,.01)+input('names','Other people, comma separated')+'<p>Includes your share. Any remaining paise go to you.</p>',f=>commit(d=>{
 const names=f.names.split(',').map(s=>s.trim()).filter(Boolean)
 const due=Math.floor(cents(f.total)/(names.length+1))
 if(!names.length||!due)throw Error('Check people and total')
 for(const name of names)(d.prefs.shares??=[]).push({name,reason:f.reason,due,got:0,id:id()})
 }))
}
function taxDocument(s={}){
 ask('Document register',input('name','Document name',s.name)+input('year','Financial year beginning',s.year||(+period.slice(0,4)-(+period.slice(5)<4?1:0)),'number','required min=1900 max=9999')+select('kind','Type',['Salary','Interest','Investment','Insurance','Donation','Other'],s.kind)+select('status','Status',['Needed','Received','Filed'],s.status)+field('note','Local reference',s.note),f=>commit(d=>{d.prefs.taxDocs=[...(d.prefs.taxDocs||[]).filter(x=>x.id!==s.id),{...f,id:s.id||id()}]}))
}

function recurrenceCandidates(){
 const now=today(),since=shift(month(),-14)+'-01',groups=new Map(),aliases=new Map(db.prefs.merchantAliases||[])
 for(const t of db.entries){
 if(t.type!=='Expense'||t.date>now||t.date<since)continue
 const label=merchantName(t,aliases),key=merchantKey(label)
 if(!groups.has(key))groups.set(key,{label,rows:[]})
 groups.get(key).rows.push(t)
 }
 const results=[]
 for(const [key,{label,rows}] of groups){
 if(rows.length<2)continue
 const group=latest(rows),[last,prev,third]=group
 const gap=(a,b)=>(Date.parse(a.date)-Date.parse(b.date))/86400000
 const interval=gap(last,prev),annual=interval>=350&&interval<=380
 if(!annual&&(interval<25||interval>35||!third||Math.abs(gap(prev,third)-30)>5))continue
 const next=due({day:+last.date.slice(-2)},shift(last.date.slice(0,7),annual?12:1))
 results.push({key,label,last,prev,next,annual,group})
 }
 return results
}
window.pulseRecurring=recurrenceCandidates
