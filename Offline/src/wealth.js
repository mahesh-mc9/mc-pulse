function returnRate(flows){
 const points=flows.filter(t=>t.amount).sort((a,b)=>a.date.localeCompare(b.date))
 if(points.length<2||points[0].amount>=0||points.at(-1).amount<=0||points[0].date===points.at(-1).date)return null
 // More than one sign change can give ambiguous roots.
 if(points.some((t,i)=>i&&t.amount<0&&points[i-1].amount>0))return null
 const npv=r=>sum(points,t=>t.amount/(1+r)**((Date.parse(t.date)-Date.parse(points[0].date))/31536000000))
 let lo=-.9999,hi=10000
 if(!(npv(lo)>=0&&npv(hi)<=0))return null
 for(let i=0;i<90;i++){const mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid}
 return (lo+hi)/2
}
const pct=r=>hidden?'••••':Number.isFinite(r)?(r*100).toFixed(2)+'%':'—'
function flowList(x){return (db.prefs.investLog||[]).filter(t=>t.asset===x.id).sort((a,b)=>a.date.localeCompare(b.date))}
function assetAnalysis(x){
 const rows=flowList(x),buys=rows.filter(t=>['Purchase','SIP'].includes(t.kind)),sales=rows.filter(t=>t.kind==='Sale')
 const invested=sum(buys,t=>t.amount),realized=sum(sales,t=>t.amount-t.cost),income=sum(rows.filter(t=>t.kind==='Distribution'),t=>t.amount)
 const flows=rows.filter(t=>t.kind!=='Valuation').map(t=>({date:t.date,amount:['Purchase','SIP'].includes(t.kind)?-t.amount:t.amount}))
 const valueDate=x.valued||today(),years=buys.length?(Date.parse(valueDate)-Date.parse(buys[0].date))/31536000000:0
 const basisKnown=invested-sum(sales,t=>t.cost)===x.basis&&flows.every(t=>t.date<=valueDate)
 const index=(db.prefs.benchmark||[]).slice().sort((a,b)=>a.date.localeCompare(b.date))
 const price=date=>index.filter(t=>t.date<=date).at(-1)?.price
 const proxy=flows.length&&price(valueDate)&&flows.every(t=>price(t.date))?-sum(flows,t=>t.amount/price(t.date))*price(valueDate):null
 ask(x.name+' · Performance',line('Valuation · '+valueDate,money(x.value))+line('Realized / unrealized',money(realized)+' / '+money(x.value-x.basis))+line('Total gain including distributions',money(realized+income+x.value-x.basis))+line('Absolute return',pct(x.basis?x.value/x.basis-1:null))+line('CAGR · single purchase',pct(basisKnown&&flows.length===1&&years>0?(x.value/invested)**(1/years)-1:null))+line('XIRR · dated flows',pct(basisKnown?returnRate([...flows,{date:valueDate,amount:x.value}]):null))+line('SIP contributions',money(sum(buys.filter(t=>t.kind==='SIP'),t=>t.amount)))+line('SIP-only XIRR',pct(basisKnown&&buys.length&&buys.every(t=>t.kind==='SIP')?returnRate([...flows,{date:valueDate,amount:x.value}]):null))+line('Same flows in benchmark',basisKnown&&proxy!==null?amountText(proxy):'—')+
 '<p>Reconstruct the full investment history, including opening purchases. Remaining basis must equal purchases less disposed cost. Valuations update the asset, other events describe history only. Edit remaining basis separately. No cash postings. A dash means missing inputs or ambiguous return.</p>'+
 button('Log event',()=>investmentEvent(x))+button('Edit holding',()=>edit('assets',x))+rows.map(t=>line(t.date+' · '+t.kind,money(t.amount),button('Remove',()=>{if(confirm('Remove history only? Current value stays unchanged.'))return commit(d=>d.prefs.investLog=d.prefs.investLog.filter(r=>r.id!==t.id))}))).join(''))
}
function investmentEvent(x){
 ask('Investment history · '+x.name,select('kind','Event',['Valuation','Purchase','SIP','Sale','Distribution'])+input('date','Date',today(),'date','required max="'+today()+'"')+fee('amount','Total value, contribution or proceeds ₹',x.value)+fee('cost','Disposed cost basis for a sale ₹',0),f=>commit(d=>{
 const data={...amountMap(f,'amount cost'),asset:x.id,id:id()}
 ;(d.prefs.investLog??=[]).push(data)
 if(f.kind==='Valuation'&&(!x.valued||f.date>=x.valued))Object.assign(d.assets.find(a=>a.id===x.id),{value:data.amount,valued:f.date})
 }))
}
function importPrices(){
 ask('Offline price updates',select('target','Dataset',['Portfolio values','Benchmark'])+input('file','CSV file','','file','accept=".csv" required')+'<p>Header and rows with Date, Name, Value. Use ISO dates. Portfolio names must match one asset exactly. Use total holding values in rupees. Benchmark levels must refer to one index. A benchmark file replaces the prior series.</p>',async f=>{
 const rows=csv(await f.file.text()).slice(1).filter(r=>r.some(Boolean)).map(([date,name,value])=>{
 const price=Number(String(value).replaceAll(',','')),items=db.assets.filter(a=>a.name===name)
 if(!validDate(date)||date>today()||!name||!(price>0&&Number.isFinite(price))||f.target==='Portfolio values'&&items.length!==1)throw Error('Check date, name and value for '+date+' '+name)
 return {date,name,price,asset:items[0]?.id}
 }).sort((a,b)=>a.date.localeCompare(b.date))
 if(!rows.length||f.target==='Benchmark'&&new Set(rows.map(t=>t.name)).size!==1)throw Error('Check that the file has rows and one benchmark.')
 ask('Review '+f.target,rows.map(t=>line(t.date+' · '+t.name,hidden?'••••':t.price)).join(''),()=>commit(d=>{
 if(f.target==='Benchmark')d.prefs.benchmark=rows
 else for(const t of rows){
 const a=d.assets.find(x=>x.id===t.asset)
 ;(d.prefs.investLog??=[]).push({asset:a.id,id:id(),kind:'Valuation',date:t.date,amount:cents(t.price)})
 if(!a.valued||t.date>=a.valued)Object.assign(a,{value:cents(t.price),valued:t.date})
 }
 }),'Apply')
 },'Preview')
}
const worthHistory=()=>[...(db.prefs.worth||[])].sort((a,b)=>a.date.localeCompare(b.date))
function saveWorth(){
 const rows=cashToday()
 const cash=sum(db.accounts.filter(funds),a=>balance(a,rows)),cards=sum(db.accounts.filter(a=>!funds(a)),a=>balance(a,rows)),holdings=sum(db.assets,a=>a.value),loans=sum(db.loans,a=>a.principal)
 const date=today(),snap={date,cash,cards,holdings,loans,total:cash+cards+holdings-loans}
 if(worthHistory().some(x=>x.date===date)&&!confirm('Refresh today’s net worth snapshot?'))return
 return commit(d=>d.prefs.worth=[...worthHistory().filter(x=>x.date!==date),snap])
}
function waterfall(){
 const history=worthHistory()
 const a=history.at(-2),b=history.at(-1)
 if(!a)return '<p>Save on two different dates to see the drivers of change. Snapshots use current valuations and outstanding balances.</p>'
 const values=[['Liquid cash',b.cash-a.cash],['Credit cards',b.cards-a.cards],['Holdings',b.holdings-a.holdings],['Loans',a.loans-b.loans]]
 let current=a.total
 const steps=values.map(([label,n])=>{const from=current;current+=n;return {label,n,from,end:current}})
 const lo=Math.min(a.total,...steps.map(t=>t.end)),hi=Math.max(a.total,...steps.map(t=>t.end))
 return line(a.date,money(a.total))+steps.map(t=>'<div class="shop-month"><span>'+esc(t.label)+'</span><span class="shop-track">'+(hidden?'':'<i style="margin-left:'+(Math.min(t.from,t.end)-lo)*100/(hi-lo||1)+'%;width:'+Math.abs(t.n)*100/(hi-lo||1)+'%;--fill:var(--'+(t.n<0?'neg':'accent')+')"></i>')+'</span><strong>'+money(t.n)+'</strong></div>').join('')+line(b.date,money(b.total))
}
function loanReview(l){
 const base=schedule(l)
 ask('Loan options · '+l.name,fee('prepay','One-time principal payment ₹',0)+fee('fee','Foreclosure or processing fee ₹',0)+num('rate','Revised annual rate %',l.rate)+optDate('noc','Closure or NOC reminder',l.noc)+button('Save rate & reminder',async()=>{
 const rate=Number($('dialog [name=rate]').value),noc=$('dialog [name=noc]').value
 if(!Number.isFinite(rate)||rate<0)throw Error('Invalid rate')
 await commit(d=>{(d.prefs.rateLog??=[]).push({loan:l.id,date:today(),before:l.rate,rate});Object.assign(d.loans.find(x=>x.id===l.id),{rate,noc})})
 })+(db.prefs.rateLog||[]).filter(r=>r.loan===l.id).map(r=>line(r.date,r.before+'% → '+r.rate+'%')).join('')+line('Linked principal paid',money(sum(db.entries.filter(t=>t.loan===l.id),t=>t.part))),f=>{
 const p=l.principal-cents(f.prepay),rate=+f.rate
 if(p<0||!base?.length)throw Error('Check outstanding amount and base payment.')
 const term=schedule({...l,principal:p,rate}),emi=paymentFor(p,rate,base.length),reduced=schedule({...l,principal:p,rate,emi:Math.max(1,emi)})
 const cost=arr=>sum(arr,r=>r.interest)
 const summary=(label,arr)=>line(label,arr?arr.length+' months · '+money(cost(base)-cost(arr)-cents(f.fee))+' saved after fee':'Payment too low')
 ask('Prepayment comparison',line('Original interest',money(cost(base)))+summary('Keep EMI',term)+line('Revised EMI · approximate',money(emi))+summary('Reduce EMI',reduced)+'<small>Constant rates from today. No changes posted. Use Pay in Portfolio & loans to record a real prepayment.</small>')
 },'Compare')
}
function policyLog(p){
 const logs=(db.prefs.policyEvents||[]).filter(e=>e.policy===p.id)
 ask(p.name+' · Insurance',select('kind','Event',['Premium','Claim filed','Claim paid','Claim rejected'])+input('date','Date',today(),'date')+fee('amount','Value ₹',0)+field('memo','Reference or note')+'<small>History only. Record actual cash movements in your ledger.</small>'+logs.map(t=>line(t.date+' · '+t.kind+' · '+t.memo,money(t.amount))).join(''),f=>commit(d=>{(d.prefs.policyEvents??=[]).push({...f,id:id(),amount:cents(f.amount),policy:p.id})}))
}
function wealthPage(){
 const classes=new Map(),total=sum(db.assets,a=>a.value)
 for(const a of db.assets)classes.set(a.category||'Other',(classes.get(a.category||'Other')||0)+a.value)
 return block('Wealth waterfall',waterfall()+worthHistory().reverse().map(s=>line(s.date,money(s.total))).join(''),button('Save snapshot',saveWorth))+
 block('Asset allocation',[...classes].map(([k,v])=>line(k,money(v)+' · '+pct(total?v/total:null))).join('')+db.assets.map(a=>line(a.name,money(a.value),button('Performance',()=>assetAnalysis(a)))).join(''),button('Add asset',()=>edit('assets'))+button('Import prices',importPrices))+
 block('Loan & rate history',db.loans.map(l=>line(l.name,money(l.principal),button('Options',()=>loanReview(l))+button('Schedule',()=>payoff(l))+button('Pay',()=>payLoan(l)))).join(''),button('Add loan',()=>edit('loans')))+
 block('Insurance',db.policies.map(p=>line(p.name+' · '+(p.coverType||'')+' · '+p.date,money(p.value),button('History',()=>policyLog(p))+button('Edit',()=>edit('policies',p)))).join(''),button('Add policy',()=>edit('policies')))
}
