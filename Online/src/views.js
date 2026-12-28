const latest=rows=>[...rows].sort((a,b)=>b.date.localeCompare(a.date))
const endRows=()=>db.entries.filter(t=>t.date.slice(0,7)<=period)
const cashTotal=()=>sum(db.accounts,a=>a.opening)+totals(endRows()).net
function transactions(rows,full=false){
 return rows.map(t=>line(t.date+' · '+t.name+' / '+t.category+' · '+accountName(t.account)+(t.to?' → '+accountName(t.to):'')+(full?' · '+t.type+(t.source?' · '+t.source:'')+(t.note?' · '+t.note:''):''),money(signed(t)),full?reviewControls(t)+tools('entries',t):button('Edit',()=>edit('entries',t)))).join('')
}
function recurring(){
 return block('Scheduled this month',pending(db,period).map(b=>line(due(b,period)+' · '+b.name,money(signed(b)),button('Post',()=>postOrLink(b,period,()=>edit('entries',{}, {account:b.account,to:b.to||'',name:b.name,category:b.category,type:b.type,amount:b.amount,date:due(b,period),bill:b.id,cycle:period,source:'Recurring'}))))).join('')||'<small>Nothing outstanding</small>',button('+ Schedule',()=>edit('bills')))
}
function spent(rows,name){return totals(allocated(rows).filter(r=>r.category===name)).cost}
function overview(rows){
 if(!db.accounts.length)return block('Welcome to MC Pulse','<p>Start with a bank account, cash wallet or credit card. Enter its balance just before your first transaction. Add income and bills, then set monthly budgets.</p><div>'+button('Set up first account',()=>edit('accounts'),'primary')+button('Restore backup',restoreFile)+'</div>','','wide hero')
 const t=totals(rows),cash=cashTotal(),dueNow=sum(pending(db,period),x=>x.type==='Transfer'?0:Math.min(0,signed(x))),days=Number(due({day:31},period).slice(-2))-(period===month()?Number(today().slice(-2))-1:0)
 const panels={
 summary:block('Net account balances',`<div class=amount>${money(cash)}</div><p>Through ${period} month end · includes cards and future entries in range</p>${line('After scheduled outflows',money(cash+dueNow))+line('Available per day',money(Math.floor((cash+dueNow)/days))) }<small>Excludes unposted income. Schedule loan and bill payments to include them.</small>`,'','hero')+block('Monthly flow',line('Income',money(t.income))+line('Spending after refunds',money(t.cost))+line('Debt payments',money(t.emi))+line('Investments',money(t.invest))+line('Net flow',money(t.net))),
 bills:recurring(),budgets:list('budgets',(b,actions)=>{const n=b.bucket?computeSpendBuckets(pulseData.rows.filter(t=>t.m===period),true).find(x=>x.key===b.bucket)?.amt*100:spent(rows,b.name);return line(b.name+(n>b.amount?' · Over budget':n>=b.amount*.8?' · Near limit':''),money(n)+' / '+money(b.amount),actions)+bar(n,b.amount)}),
 recent:block('Latest activity',transactions(latest(rows).slice(0,6)),button('Ledger',()=>navigate('Ledger')),'wide')}
 return onboarding()+(db.prefs.order||Object.keys(panels)).map(k=>panels[k]).join('')+reminders()
}
function filtered(){
 const pool=filter?ledgerIndex().accounts.get(filter)||[]:range==='Month'?monthRows(period):db.entries
 return latest(pool.filter(t=>(range==='Dashboard'&&dashboardIncludes(t)||range==='All'||range==='Year'&&t.date.startsWith(period.slice(0,4))||range==='Month'&&t.date.startsWith(period)||range==='FY'&&t.date>=fy()+'-04-01'&&t.date<(fy()+1)+'-04-01')&&(!filter||[t.account,t.to].includes(filter))&&(!kind||t.type===kind)&&(!batch||t.batch===batch)&&(!category||t.category===category)&&[t.name,t.note,t.ref,t.category].join(' ').toLowerCase().includes(query.toLowerCase())))
}
const fy=()=>Number(period.slice(0,4))-(+period.slice(-2)<4?1:0)
function ledger(){
 const batches=[...new Set(db.entries.map(t=>t.batch).filter(Boolean))]
 return block('Transactions',`<div class=filters>${input('search','Search',query,'search','')+select('range','Period',periodOptions(['Year','FY','All']),range)+select('account','Account',[['','All'],...accList()],filter)+select('type','Type',[['','All'],...types],kind)+select('category','Category',[['','All'],...[...new Set(db.entries.map(t=>t.category))]],category)+select('batch','Import batch',[['','All'],...batches.map((b,i)=>[b,'#'+(i+1)+' · '+b.slice(0,6)])],batch)}</div><div id=results></div>`,button('Card checks',()=>openPulse('Control'))+button('Import',importFile)+button('CSV',()=>exportCSV(filtered()))+button('Accountant report',reportDialog)+button('Paste SMS',sms),'wide')+list('rules',(r,a)=>line(r.name,r.category,a))
}
function sms(){
 ask('Paste a bank message','<textarea name=s required></textarea>',f=>{
 const a=f.s.match(/(?:rs\.?|inr|₹)\s*([\d,.]+)/i)
 const last=f.s.match(/(?:xx+|\*+)(\d{4})/i)?.[1]
 const matches=db.accounts.filter(x=>x.last===last)
 edit('entries',{}, {amount:a?cents(a[1].replaceAll(',','')):0,name:f.s.match(/(?:to|at|from)\s+([^.,]+)/i)?.[1]||'',type:/credited/i.test(f.s)?'Income':'Expense',account:matches.length===1?matches[0].id:'',source:'SMS'})
 },'Check details')
}
function bindLedger(){
 let limit=75;const fixed=actions.length
 let rows;const update=()=>{
 actions.length=fixed;rows??=filtered();$('#results').innerHTML=line(rows.length+' entries',money(sum(rows,t=>t.type==='Transfer'?filter===t.to?t.amount:filter===t.account?-t.amount:0:signed(t))),batch?button('Remove entire batch',()=>{if(confirm('Remove every entry from this batch, including hidden rows?'))return commit(d=>{rollbackImport(d,batch);batch=''})},'danger'):'')+(rows.length>300?'':(transactions(rows.slice(limit-75,limit),true)||'<p>No matching entries</p>')+(limit>75?button('Previous 75',()=>{limit-=75;update()}):'')+(rows.length>limit?button('Show 75 more',()=>{limit+=75;update()}):''))
 if(rows.length>300)virtualLedger(rows)
 }
 const fields=[...root.querySelectorAll('.filters input,.filters select')]
 const run=()=>{rows=null;limit=75;[query,range,filter,kind,category,batch]=fields.map(f=>f.value);update()}
 fields.forEach(f=>f.oninput=run);fields[1].oninput=()=>{run();draw()};run()
}
function reconcile(a){
 const bal=balance(a,endRows())
 ask('Reconcile '+a.name,line('Recorded at end of '+period,money(bal))+num('closing','Statement closing ₹ (negative for debt)',bal/100,-1e12),f=>{
 const delta=cents(f.closing)-bal
 ask('Reconciliation',line('Difference',signedText(delta))+resolveClosing(a,delta)+'<p>Check missing or duplicate entries before changing the opening balance. This adjustment affects all periods.</p>',delta?()=>commit(d=>d.accounts.find(x=>x.id===a.id).opening+=delta):null,'Adjust opening balance')
 },'Compare')
}
function accounts(){
 return list('accounts',accountCard)+recurring()+list('bills',(b,a)=>line(b.name+' · day '+b.day+' · '+b.category,money(signed(b)),a))+list('policies',(p,a)=>line(p.name+' · '+p.date+' '+p.note,money(p.value),a))
}
function insights(rows){
 const prior=db.entries.filter(t=>t.date.startsWith(shift(period,-1))),t=totals(rows)
 const cats=[...new Set(allocated([...rows,...prior]).map(t=>t.category))].map(c=>[c,spent(rows,c),spent(prior,c)]).sort((a,b)=>b[1]-a[1])
 const months=Array.from({length:12},(_,i)=>shift(period,i-11)).map(m=>[m,totals(db.entries.filter(t=>t.date.startsWith(m)))])
 const high=Math.max(...months.map(([,v])=>Math.max(v.cost,v.income)),1)
 let running=cashTotal()
 const forecast=Array.from({length:6},(_,i)=>shift(period,i)).map(m=>line(m,money(running+=sum(pending(db,m),b=>b.type==='Transfer'?0:signed(b))))).join('')
 const merchants=merchantGroups(rows,new Map(db.prefs.merchantAliases||[])).map(g=>[g.name,g.net])
 return daily(rows)+audit(rows)+block('Monthly review',line('Income',money(t.income))+line('Expenses',money(t.cost))+line('Free cash flow',money(t.net))+line('Retained before investments',t.income?Math.round((t.net+t.invest)/t.income*100)+'%':'—')+line('Loan payments / income',t.income?Math.round(100*t.emi/t.income)+'%':'—')+line('Calendar year flow',money(totals(db.entries.filter(t=>t.date.startsWith(period.slice(0,4)))).net)),button('Print / PDF',()=>print()))+block('Spending vs previous month',cats.filter(([,n,p])=>n||p).map(([c,n,p])=>line(c,money(n)+' · '+(n>p?'+':'')+money(n-p))+bar(n,Math.max(t.cost,n))).join(''))+block('12 months · income / spending',months.map(([m,v])=>line(m,money(v.income)+' / '+money(v.cost))+bar(v.income,high)+bar(v.cost,high)).join(''))+block('Scheduled balance forecast','<small>Month-end balance plus unposted recurring items only. Future one-off entries excluded.</small>'+forecast)+block('Top merchants',merchants.slice(0,10).map(([n,v])=>line(n,money(v))).join(''))+block('Review',cats.filter(([,n,p])=>n>p&&n>0).map(([c,n,p])=>line(c+' increased by',money(n-p))).join('')+db.bills.filter(b=>b.category.toLowerCase().includes('subscription')).map(b=>line(b.name+' · annualised',money(b.amount*12))).join('')||'<small>No increases or subscriptions found.</small>')
}

