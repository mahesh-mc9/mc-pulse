function projection(){
 ask('Retirement & SIP',num('cost','Monthly retirement expenses in today’s ₹',0)+num('years','Years until retirement',20,1)+num('inflation','Inflation %',5)+num('rate','Expected annual return %',8)+num('draw','Annual withdrawal %',4,.01)+num('saved','Current retirement savings ₹',0)+num('sip','Planned monthly investment ₹',0),f=>{
 const n=f.years*12,r=f.rate/1200,growth=(1+r)**n,annuity=r?(growth-1)/r:n
 const cost=f.cost*(1+f.inflation/100)**f.years,target=cost*1200/f.draw
 const total=f.saved*growth+f.sip*annuity
 if(!Number.isFinite(total+target))throw Error('Check assumptions')
 ask('Retirement estimate',line('Monthly expenses at retirement',money(cents(cost)))+line('Target corpus',money(cents(target)))+line('Projected corpus',money(cents(total)))+line('Required monthly SIP',money(cents(Math.max(0,(target-f.saved*growth)/annuity))))+'<p>Illustration with constant monthly compounding, end-of-month contributions and no taxes or fees.</p>')
 },'Calculate')
}
function payoff(l){
 const a=schedule(l),b=schedule(l,l.extra)
 if(!b)return pulseToast('Payment is too small or term exceeds 1,200 months.','error')
 ask(l.name,line('Base term',a?a.length+' months':'Payment insufficient')+line('With extra',b.length+' months')+line('Estimated interest saved',a?money(sum(a,x=>x.interest)-sum(b,x=>x.interest)):'—')+'<small>Fixed interest, monthly payments. Payment / principal / interest / balance</small>'+b.map((r,i)=>line('Month '+(i+1),[r.payment,r.payment-r.interest,r.interest,r.p].map(money).join(' / '))).join(''))
}
function payLoan(l){
 if(!db.accounts.length)return edit('accounts')
 const interest=Math.round(l.principal*l.rate/1200)
 ask('Record loan payment',select('account','Pay from',accList())+num('amount','Total payment ₹',Math.min(l.emi+l.extra,l.principal+interest)/100,.01)+num('interest','Interest and fees ₹',interest/100)+input('date','Payment date',today(),'date'),f=>commit(d=>{
 const amount=cents(f.amount),part=amount-cents(f.interest)
 if(f.date>today())throw Error('Record completed payments here. Schedule future payments in Recurring items.')
 if(part<0||part>l.principal)throw Error('Check principal and interest')
 d.loans.find(x=>x.id===l.id).principal-=part
 d.entries.push({name:l.name,id:id(),amount,account:f.account,category:'EMI',type:'Loan payment',source:'Loan',date:f.date,loan:l.id,part})
 }))
}
function strategy(){
 ask('Debt payoff comparison',num('extra','Additional monthly payment ₹',0),f=>{
 function run(method){
 const loans=structuredClone(db.loans.filter(l=>l.principal))
 let m=0,cost=0,budget=sum(loans,l=>l.emi)+cents(f.extra)
 while(loans.some(l=>l.principal)&&m<1200){
 m++;let available=budget
 for(const l of loans){
 const i=Math.round(l.principal*l.rate/1200);cost+=i;l.principal+=i
 const payment=Math.min(l.emi,l.principal);l.principal-=payment;available-=payment
 }
 for(const l of loans.sort((a,b)=>method==='Snowball'?a.principal-b.principal:b.rate-a.rate)){
 const p=Math.min(l.principal,available);l.principal-=p;available-=p
 }
 }
 return line(method,loans.some(l=>l.principal)?'Over 100 years':m+' months · '+money(cost)+' interest')
 }
 ask('Payoff comparison',run('Snowball')+run('Avalanche')+'<p>Rolls freed EMIs into the smallest balance or highest rate. Assumes fixed rates, no fees and the same monthly budget.</p>')
 },'Compare')
}
function planner(){
 const assets=sum(db.assets,a=>a.value),debt=sum(db.loans,l=>l.principal)
 return block('Net worth',line('Account balances · '+period,money(cashTotal()))+line('Current investments',money(assets))+line('Current loans',money(debt))+line('Estimated net worth',money(cashTotal()+assets-debt))+'<small>Uses current asset and debt snapshots. Avoid recording the same balance twice. Goal savings are excluded.</small>',button('Wealth',()=>openPulse('Wealth'))+button('Retirement & SIP',projection),'hero')+
 salaryPanel()+list('assets',(x,a)=>line([x.name,x.category||x.kind].filter(Boolean).join(' · '),money(x.value),a)+line('Gain',money(x.value-x.basis)))+
 list('goals',(g,a)=>{const m=Math.max(1,(+g.date.slice(0,4)-Number(month().slice(0,4)))*12+Number(g.date.slice(5,7))-Number(month().slice(-2)));return line(g.name+' · '+g.date,money(g.saved)+' / '+money(g.target),a)+bar(g.saved,g.target)+line('Monthly saving needed',money(Math.ceil(Math.max(0,g.target-g.saved)/m)))})+
 list('loans',(l,a)=>line(l.name+' · '+l.rate+'%',money(l.principal),a)+button('Schedule',()=>payoff(l))+button('Pay',()=>payLoan(l)))+block('Debt strategy','<p>Compare paying the smallest loan first with prioritising the highest interest rate.</p>',button('Compare',strategy))
}
function restoreFile(){ask('Restore Pulse 2',input('backup','JSON file','','file','required accept=".json"'),async f=>restore(JSON.parse(await f.backup.text())),'Preview')}
function showNotices(){
 ask('Licenses & privacy',document.getElementById('pulse-notices').innerHTML)
}
function settings(){
 return reviewPanel()+block('Device',button('User guide',openManual)+appearanceButtons()+button('Recovery',()=>openPulse('Recovery'))+button(document.documentElement.classList.contains('dark')?'Light theme':'Dark theme',()=>document.getElementById('theme-btn').click())+button('Dashboard',()=>{
 const order=db.prefs.order||['summary','budgets','bills','recent']
 ask('Dashboard order',['summary','budgets','bills','recent'].map(k=>select(k,k,['Hide','1','2','3','4'],order.includes(k)?String(order.indexOf(k)+1):'Hide')).join(''),f=>commit(d=>{d.prefs.order=Object.keys(f).filter(k=>f[k]!=='Hide').sort((a,b)=>f[a]-f[b]);if(!d.prefs.order.length)throw Error('Keep at least one panel')}))
 })+button('Undo last save',()=>{if(!previous)return pulseToast('No previous save');if(confirm('Restore the previous local snapshot?'))return replaceAll(previous)})+'<p>Records live in this browser. Keep backups before moving the file, switching browsers or clearing storage.</p>')+
 block('Privacy',button(secret?'Change passphrase':'Enable encrypted lock',()=>ask('Encrypt local records',password(true),f=>commit(()=>{},checked(f))))+'<p>'+(secret?'Locked after five minutes of inactivity.':'Local storage is currently unencrypted.')+' The eye button masks dashboard amounts only. Edit forms and exports show values.</p>'+button('Licenses & privacy',showNotices))+
 block('Full backup',button('Back up everything',backupDialog)+button('Restore',restoreFile))+
 block('Cross-device transfer','<p>Use an encrypted backup on another device or exchange encrypted snapshots through your own WebDAV server.</p>'+button('Upload',()=>syncCloud(true))+button('Download',()=>syncCloud(false))+(remote?button('Sync now',tickSync)+button('Disconnect',()=>{disconnect();draw()}):button('Connect sync',connect)))
}
