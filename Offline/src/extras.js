function onboarding(){
 const account=db.accounts[0]
 if(!account||db.prefs.started)return ''
 return block('Finish setup','<p>Use recurring items for salary and monthly bills. Set targets and add loans if applicable.</p>'+
 button('Add another account',()=>edit('accounts'))+button('Salary',()=>edit('bills',{}, {type:'Income',name:'Salary',category:'Salary'}))+button('Bills',()=>edit('bills'))+button('Budget',()=>edit('budgets'))+button('Goal',()=>edit('goals'))+button('Loan',()=>edit('loans'))+button('Import history',importFile),button('Done',()=>commit(d=>d.prefs.started=true)),'wide')
}
function daily(rows){
 const days=+due({day:31},period).slice(-2)
 const points=Array.from({length:days},(_,i)=>{
 const date=due({day:i+1},period)
 const entries=rows.filter(t=>t.date===date)
 return {date,entries,...totals(entries)}
 })
 const scale=Math.max(1,...points.flatMap(t=>[t.income,t.cost+t.emi]))
 const chart=points.map(({date,entries,income,cost,emi},i)=>{
 const label=date+' · '+entries.length+' entries · '+money(income)+' in / '+money(cost+emi)+' out'
 const open=()=>ask(date,transactions(entries,true)||'<p>No entries</p>',null)
 return `<button type=button title="${esc(label)}" aria-label="${esc(label)}" data-act="${actions.push(open)-1}"><i style="height:${income*100/scale}%"></i><i style="height:${Math.max(0,cost+emi)*100/scale}%"></i><small>${i%5===0?i+1:''}</small></button>`
 }).join('')
 return block('Daily income and spending',`<div class=chart>${chart}</div><small>Green · income &nbsp; Coral · spending and loan payments. Pick a day for details.</small>`,button('Today',()=>{period=month();draw()}),'wide')
}
function reminders(){
 const list=[]
 for(const b of pending(db,period))list.push([due(b,period),b.name,money(signed(b))])
 for(const a of db.accounts.filter(a=>a.day))list.push([due(a,period),accountName(a.id),'Card due date'])
 for(const p of db.policies.filter(p=>p.date.startsWith(period)))list.push([p.date,p.name,'Review'])
 for(const g of db.goals.filter(g=>g.date.startsWith(period)))list.push([g.date,g.name,'Target'])
 const next=list.sort(([a],[b])=>a.localeCompare(b))
 if(!next.length)return ''
 return block('Reminders',next.map(([date,name,label])=>line(date+' · '+name,label)).join(''),button('Calendar file',()=>{
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const events=next.map(([date,name])=>['BEGIN:VEVENT','UID:'+id()+'@pulse','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date.replaceAll('-',''),'SUMMARY:'+name.replace(/[\\,;\r\n]/g,' '),'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Pulse reminder','END:VALARM','END:VEVENT'].join('\r\n'))
 download('Pulse-'+period+'.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MC Pulse//EN',...events,'END:VCALENDAR'].join('\r\n'))
 }))
}
function audit(rows){
 const expenses=db.entries.filter(t=>t.type==='Expense'&&t.date.slice(0,7)<=period)
 const byName=new Map()
 for(const t of expenses){
 const key=t.name.trim().toLowerCase()
 if(!byName.has(key))byName.set(key,[])
 byName.get(key).push(t)
 }
 const groups=[...byName.values()].filter(group=>group.some(t=>t.date.startsWith(period))&&[1,2].every(i=>group.some(t=>t.date.startsWith(shift(period,-i)))))
 return block('Recurring merchant review',groups.map(group=>{
 const t=latest(group)[0]
 const exists=db.bills.some(b=>b.name.toLowerCase()===t.name.toLowerCase())
 return line(t.name,money(t.amount)+' latest',exists?'':button('Schedule',()=>edit('bills',{}, {name:t.name,account:t.account,category:'Subscriptions',type:'Expense',amount:t.amount,start:shift(period,1),day:+t.date.slice(-2)})))
 }).join('')||'<small>No merchants with expenses in three consecutive months.</small>')
}
function allocation(){
 const p=db.prefs.plan||{}
 ask('Salary allocation',num('salary','Monthly take-home ₹',p.salary||0)+num('needs','Essential spending %',p.needs??50)+num('wants','Flexible spending %',p.wants??30)+num('save','Savings %',p.save??20),f=>{
 if(Math.round((+f.needs + +f.wants + +f.save)*100)!==10000)throw Error('Allocations must total 100%')
 return commit(d=>d.prefs.plan=f)
 })
}
function salaryPanel(){
 const p=db.prefs.plan
 return block('Salary allocation',p?line('Take-home',money(cents(p.salary)))+line('Essentials',money(cents(p.salary*p.needs/100)))+line('Flexible spending',money(cents(p.salary*p.wants/100)))+line('Savings target',money(cents(p.salary*p.save/100))):'<p>Set your own take-home pay and allocation percentages.</p>',button('Set plan',allocation))
}

