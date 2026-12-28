// Optional fields use paise like the main ledger. Missing fields leave legacy records intact.
const isoDay=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
const movement=(a,t)=>a.id===t.account?signed(t):a.id===t.to?t.amount:0
const funds=a=>a.kind!=='Credit card'
const optDate=(k,l,v)=>input(k,l,v||'','date','')
const field=(k,l,v)=>input(k,l,v??'','text','')
const fee=(k,l,v)=>num(k,l,(v||0)/100)
const numeric=(k,l,v)=>input(k,l,v||0,'number','min=0 step=1 required')
const amountMap=(obj,keys)=>{for(const k of keys.split(' '))if(k in obj)obj[k]=cents(obj[k]);return obj}
const amountText=n=>money(Math.round(n))
const partRows=t=>t.alloc?JSON.parse(t.alloc):[[t.category,t.amount]]
function allocated(rows){
 return rows.flatMap(t=>t.alloc?partRows(t).map(([category,amount])=>({...t,category,amount})):t)
}
function validateExtra(d){
 const returns=new Map()
 for(const t of d.entries){
 if(t.transferSources){
 if(t.type!=='Transfer')throw Error('Restore the original pair before changing this transfer.')
 const original=JSON.parse(t.transferSources)
 if(!Array.isArray(original)||original.length!==2||original[0].id!==t.id||original[0].account!==t.account||original[1].account!==t.to||original.some(row=>row.amount!==t.amount||row.transferSources))throw Error('Check the linked transfer sources.')
 }
 if(t.alloc){
 const parts=partRows(t)
 if(t.type!=='Expense'||!Array.isArray(parts)||parts.some(p=>!Array.isArray(p)||typeof p[0]!=='string'||!p[0].trim()||!Number.isSafeInteger(p[1])||p[1]<=0)||sum(parts,p=>p[1])!==t.amount)throw Error('Clear the split before changing this purchase amount or type.')
 }
 if(t.refundOf){
 if(!returns.has(t.refundOf))returns.set(t.refundOf,[])
 returns.get(t.refundOf).push(t)
 }
 }
 if(returns.size){
 const lookup=new Map(d.entries.map(t=>[t.id,t]))
 for(const [key,rows] of returns){
 const t=lookup.get(key)
 if(t?.type!=='Expense'||rows.some(r=>!['Income','Refund'].includes(r.type)||r.date<t.date)||sum(rows,r=>r.amount)>t.amount)throw Error('Check linked refunds. Unlink the credit before deleting or changing its purchase.')
 }
 }
 for(const a of d.accounts)if(a.statement!=null&&(!Number.isInteger(+a.statement)||+a.statement<0||+a.statement>31))throw Error('Invalid statement day')
}
function splitPurchase(t){
 const parts=t.alloc?partRows(t):[[t.category,t.amount]]
 ask('Split purchase',line(t.name,money(t.amount))+'<p>Enter one category and rupee amount per line, separated by |. The parts must add up exactly. Clear the field to remove a split.</p><textarea name="parts" rows="6" class="inp" placeholder="Groceries | 300">'+esc(parts.map(([k,n])=>k+' | '+(n/100).toFixed(2)).join('\n'))+'</textarea>'+fee('delivery','Delivery fees included ₹',t.delivery)+fee('discount','Discount already applied ₹',t.discount),f=>commit(d=>{
 const row=d.entries.find(r=>r.id===t.id)
 const items=f.parts.trim().split('\n').map(r=>{const i=r.lastIndexOf('|');if(i<1)return ['',0];return [r.slice(0,i).trim(),cents(r.slice(i+1).trim())]})
 if(!f.parts.trim()||items.length===1&&items[0][0]===row.category&&items[0][1]===row.amount)delete row.alloc
 else row.alloc=JSON.stringify(items)
 Object.assign(row,amountMap({delivery:f.delivery,discount:f.discount},'delivery discount'))
 }))
}
const linkedCredits=(t,rows=db.entries)=>rows.filter(r=>r.refundOf===t.id)
function trackReturn(t){
 const linked=linkedCredits(t)
 const avail=latest(db.entries.filter(r=>['Refund','Income'].includes(r.type)&&r.date>=t.date&&!r.refundOf&&r.amount<=t.amount))
 ask('Refund or reimbursement',line(t.name,money(t.amount))+linked.map(r=>line(r.date+' · '+r.name,money(r.amount),button('Unlink',()=>commit(d=>{delete d.entries.find(e=>e.id===r.id).refundOf})))).join('')+
 select('stage','Progress',['Purchased','Returned','Refund initiated','Reimbursement requested','Cancelled'],t.stage)+fee('expected','Expected credit ₹',t.expected??t.amount)+optDate('expectedDate','Expected by',t.expectedDate)+
 select('link','Match an existing credit',[['','No new match'],...avail.map(r=>[r.id,r.date+' · '+r.name+' · '+accountName(r.account)+' · '+money(r.amount)])])+
 select('treatment','When matching a credit',[['preserve','Keep original classification'],['refund','Merchant refund · reduce spending'],['income','Reimbursement · keep as income']])+
 '<p>Record the credit in the ledger first. A match never adds a second payment.</p>',f=>commit(d=>{
 const row=d.entries.find(r=>r.id===t.id)
 if(cents(f.expected)>row.amount)throw Error('Expected amount exceeds the purchase.')
 Object.assign(row,{stage:f.stage,expected:cents(f.expected),expectedDate:f.expectedDate})
 if(f.link){
 const credit=d.entries.find(r=>r.id===f.link)
 credit.refundOf=t.id
 if(f.treatment==='refund'){credit.type='Refund';credit.category=row.category}
 if(f.treatment==='income')credit.type='Income'
 }
 }))
}
function refundState(t){
 const got=sum(linkedCredits(t),r=>r.amount),left=(t.expected??t.amount)-got
 return {got,left,label:got>0?(left<=0?'Matched':'Partially received'):t.stage||'Purchased'}
}
function cardCycle(a,entries,asOf=today()){
 if(!+a.statement)return null
 const m=asOf.slice(0,7),cycle=due({day:+a.statement},m)<=asOf?m:shift(m,-1)
 const close=due({day:+a.statement},cycle),open=isoDay(due({day:+a.statement},shift(cycle,-1)),1)
 const deadline=a.day?due(a,due(a,cycle)<=close?shift(cycle,1):cycle):''
 let closing=a.opening,payments=0,credits=0,charges=0
 for(const t of entries){
 if(t.date>asOf)continue
 const v=movement(a,t)
 if(t.date<=close)closing+=v
 else if(v<0)charges-=v
 else if(t.type==='Transfer')payments+=v
 else credits+=v
 }
 const billed=Math.max(0,-closing),remaining=Math.max(0,billed-payments-credits)
 return {open,close,deadline,billed,remaining,payments,credits,charges,minimum:Math.min(remaining,Math.max(0,(a.minimum||0)-payments)),outstanding:Math.max(0,-closing+charges-payments-credits)}
}
function cardOptions(a){
 ask('Card terms · '+a.name,input('statement','Statement day',a.statement||1,'number','min=1 max=31 required')+input('day','Payment due day',a.day||1,'number','min=1 max=31 required')+
 fee('minimum','Latest statement minimum ₹',a.minimum)+numeric('points','Reward points',a.points)+optDate('expires','Points expire',a.expires)+fee('cashback','Cashback earned ₹',a.cashback)+fee('annual','Annual fee ₹',a.annual)+optDate('renew','Next fee date',a.renew)+fee('waiver','Annual spending required for waiver ₹',a.waiver)+select('payFrom','Forecast payment from',[['','Choose later'],...accList().filter(([k])=>funds(db.accounts.find(x=>x.id===k)))],a.payFrom),f=>commit(d=>{
 Object.assign(d.accounts.find(x=>x.id===a.id),amountMap({...f,statement:+f.statement,day:+f.day,points:+f.points},'minimum cashback annual waiver'))
 }))
}
function cyclePanel(a){
 const c=cardCycle(a,db.entries)
 const start=a.renew?due({day:+a.renew.slice(-2)},shift(a.renew.slice(0,7),-12)):month().slice(0,4)+'-01-01'
 const spend=totals(db.entries.filter(t=>t.account===a.id&&t.date>=start&&t.date<=today())).cost
 return block(a.name+(a.last?' •'+a.last:''),(c?
 '<small>'+c.open+' – '+c.close+' · Due '+(c.deadline||'not set')+'</small>'+
 line('Statement total',money(c.billed))+line('Payments / other credits',money(c.payments)+' / '+money(c.credits))+line('Remaining billed',money(c.remaining),button('Pay',()=>edit('entries',{}, {name:a.name+' payment',account:a.payFrom||'',type:'Transfer',to:a.id,category:'Card payment',amount:c.remaining||c.outstanding})))+
 line('Minimum remaining',a.minimum?money(c.minimum):'Enter from statement')+line('New charges since close',money(c.charges))+line('Total outstanding',money(c.outstanding)):'<p>Enter the statement and due days for this card.</p>')+
 line('Points · '+(a.expires||'expiry unknown'),hidden?'••••':a.points||0)+line('Cashback',money(a.cashback||0))+line('Annual fee · '+(a.renew||'date unknown'),money(a.annual||0))+
 (a.waiver?line('Waiver estimate since '+start,money(Math.max(0,a.waiver-spend))+' to go'):'')+
 '<small>Estimates use posted transactions. Credits reduce billed debt first. Confirm the current minimum, waiver eligibility and actual due date with the issuer.</small>',button('Card terms',()=>cardOptions(a)))
}
function emiPlan(t){
 ask('Card installment plan',line(t.name,money(t.amount))+input('term','Number of installments',t.term||6,'number','min=1 max=600 required')+num('apr','Annual rate %',t.apr||0)+input('begin','First installment',t.begin||month(),'month')+
 '<p>Tracks your purchase as a repayment schedule. The original charge stays in spending once. Record payments as transfers and interest as separate expenses.</p>'+(t.term?button('Clear plan',()=>commit(d=>{delete d.entries.find(x=>x.id===t.id).term})):''),f=>commit(d=>Object.assign(d.entries.find(x=>x.id===t.id),{term:+f.term,apr:+f.apr,begin:f.begin})))
}
function paymentFor(p,rate,n){
 const r=rate/1200
 return Math.round(r?p*r/(1-(1+r)**-n):p/n)
}
function reviewControls(t){
 return t.type==='Expense'?button(t.alloc?'View split':'Split',()=>splitPurchase(t))+button('Refund',()=>trackReturn(t))+(db.accounts.find(a=>a.id===t.account)?.kind==='Credit card'?button('EMI',()=>emiPlan(t)):''):''
}
function asStatement(a,rows,opening,closing,from,to){
 const entries=db.entries.filter(t=>t.date>=from&&t.date<=to&&movement(a,t))
 const used=new Set(),buckets=new Map()
 for(const t of entries){const key=t.date+'/'+movement(a,t);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(t)}
 let running=opening
 const lines=rows.map(r=>{
 const amount=signed(r)
 running+=amount
 const list=(buckets.get(r.date+'/'+amount)||[]).filter(t=>!used.has(t.id))
 const byRef=r.ref?list.filter(t=>t.ref===r.ref):[]
 const exact=byRef.length?byRef:list.filter(t=>(!r.ref||!t.ref)&&merchantKey(t.name)===merchantKey(r.name))
 const match=exact.length===1?exact[0]:null
 if(match)used.add(match.id)
 return {...r,running,flag:match?'Matched':list.length?'Review description or duplicate':'Missing or duplicate'}
 })
 return {lines,entries,unmatched:entries.filter(t=>!used.has(t.id)),difference:closing-running,openingGap:opening-balance(a,db.entries.filter(t=>t.date<from)),ledgerGap:closing-balance(a,db.entries.filter(t=>t.date<=to))}
}
function statementCheck(a){
 const from=period+'-01',to=due({day:31},period)
 ask('Match statement · '+a.name,input('from','From',from,'date')+input('to','Through',to,'date')+num('opening','Statement opening ₹',balance(a,db.entries.filter(t=>t.date<from))/100,-1e12)+num('closing','Statement closing ₹',balance(a,endRows())/100,-1e12)+input('file','Statement in posting order','','file','required accept=".csv,.txt,.xlsx,.xls,.pdf"'),async f=>{
 const rows=await statement(f.file,a.id)
 if(!rows.length||f.from>f.to||rows.some(r=>!validDate(r.date)||r.date<f.from||r.date>f.to||!r.amount))throw Error('Check statement dates, range and amounts.')
 const result=asStatement(a,rows,cents(f.opening),cents(f.closing),f.from,f.to)
 const {lines,unmatched,difference,openingGap,ledgerGap}=result
 const exceptions=lines.filter(r=>r.flag!=='Matched'||r.runningBalance!=null&&r.runningBalance!==r.running)
 const report={account:a.id,valid:true,name:a.name,from:f.from,to:f.to,openingGap,ledgerGap,difference,issues:exceptions.length+unmatched.length,checked:today()}
 const review=(offset=0)=>{
 const total=unmatched.length+lines.length,end=Math.min(total,offset+60)
 const nav=(offset?button('Previous rows',()=>review(offset-60)):'')+(end<total?button('Next rows',()=>review(end)):'')
 ask('Statement review',explainGap(a,result)+line('Exceptions',report.issues)+
 '<small>Matches require date, signed amount and name or reference. Running totals follow file order. No automatic adjustments. Rows '+(offset+1)+'–'+end+' of '+total+'</small>'+nav+
 unmatched.slice(offset,end).map(t=>line('Ledger only · '+t.date+' '+t.name,money(movement(a,t)))).join('')+lines.slice(Math.max(0,offset-unmatched.length),Math.max(0,end-unmatched.length)).map(r=>line(r.date+' · '+r.name+' · '+r.flag+(r.runningBalance!=null&&r.runningBalance!==r.running?' · Balance mismatch':''),money(signed(r))+' → '+money(r.running))).join(''),()=>commit(d=>{(d.prefs.checks??=[]).unshift(report)}),'Save review')
 }
 review()
 },'Compare')
}
