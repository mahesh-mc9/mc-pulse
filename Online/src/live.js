window.pulseProjection=()=>{
 const current=today(),m0=current.slice(0,7),asOf=cashToday()
 let cash=sum(db.accounts,a=>a.opening)+totals(asOf).net
 let investments=sum(db.assets,a=>a.value)
 const loans=structuredClone(db.loans)
 const monthly=new Map()
 for(const t of db.entries)if(t.date>current){
 const m=t.date.slice(0,7)
 if(!monthly.has(m))monthly.set(m,[])
 monthly.get(m).push(t)
 }
 const results=[]
 for(let i=0;i<=24;i++){
 const m=shift(m0,i)
 const rows=[...(monthly.get(m)||[]),...pending(db,m).filter(b=>i||due(b,m)>=current)]
 const moves=totals(rows)
 cash+=moves.net
 investments+=moves.invest+(i?Math.round(investments*(Number(PLAN.sipReturn)||0)/1200):0)
 if(!i)continue
 let required=0
 for(const l of loans){
 if(!l.principal)continue
 const dueTotal=l.principal+Math.round(l.principal*l.rate/1200)
 const paid=Math.min(dueTotal,l.emi+l.extra)
 l.principal=dueTotal-paid
 required+=paid
 }
 cash-=Math.max(0,required-moves.emi)
 const debt=sum(loans,l=>l.principal)/100,assets=(cash+investments)/100
 results.push({i:i-1,lbl:mShort(m),debt,assets,nw:assets-debt})
 }
 return results
}
window.pulseDebtCard=()=>{
 const loans=db.loans.filter(x=>x.principal>0).sort((a,b)=>a.principal-b.principal)
 return `<section class="card card-lift stagger"><div class="sh"><div class="sh-l"><h2>Debt-Free Snowball &amp; Interest Saver</h2><div class="sh-sub">Outstanding balances, smallest first</div></div><button class="fin-chip on" onclick="pulseCompare()">Compare</button></div><div class="sb-milestones">${loans.map(l=>`<div class="sb-step"><span class="sb-dot"></span><div><strong>${esc(l.name)}</strong><div>${money(l.principal)} · ${l.rate}%</div></div></div>`).join('')||'No outstanding loans'}</div></section>`
}
window.pulseCompare=()=>{openPulse('Planner');strategy()}
window.pulseCash=dir=>{
 const a=db.accounts.find(a=>a.kind==='Cash')
 if(!a){openPulse('Accounts');edit('accounts',{}, {name:'Cash',kind:'Cash'});return}
 openPulse('Ledger')
 const from=db.accounts.find(b=>b.id!==a.id&&b.kind==='Bank')
 const entry=dir==='IN'&&from?{account:from.id,to:a.id,type:'Transfer',name:'ATM Cash'}:{account:a.id,type:dir==='IN'?'Income':'Expense',name:dir==='IN'?'Cash received':'Cash spend'}
 edit('entries',{},entry)
}
window.pulseEditCard=key=>{openPulse('Accounts');edit('accounts',db.accounts.find(a=>a.id===key))}
window.pulseSchedule=(loan,extra)=>schedule(loan,cents(extra))
window.pulseFloat=(statement,day)=>{
 if(!+statement||!+day)return null
 let m=month()
 if(due({day:+statement},m)<today())m=shift(m,1)
 const end=due({day:+day},due({day:+day},m)<=due({day:+statement},m)?shift(m,1):m)
 return Math.round((Date.parse(end)-Date.parse(today()))/86400000)
}
function additionalState(){
 const forecast=[month(),shift(month(),1)].flatMap(m=>pending(db,m).filter(b=>signed(b)<0&&b.type!=='Transfer').map(b=>({date:due(b,m),amount:b.amount,name:b.name})))
 const current=cashToday()
 const cycles=Object.fromEntries(db.accounts.filter(a=>a.kind==='Credit card').map(a=>[a.id,{name:accountName(a.id),used:Math.max(0,-balance(a,current)/100),stmtDay:a.statement||0,dueDay:a.day||0}]))
 return {forecast,cycles,assumptions:db.prefs.reportDefaults||{}}
}


window.pulsePolicy=key=>{openPulse('Accounts');edit('policies',db.policies.find(p=>p.id===key)||{})}
window.pulseStudio=direction=>{
 openPulse('Ledger')
 edit('entries',{}, {type:direction==='IN'?'Income':'Expense',category:direction==='IN'?'Freelance / Side Income':'Equipment',source:'Studio'})
}
