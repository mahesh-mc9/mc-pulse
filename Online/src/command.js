const studioTabs={Centre:'Command Centre',Control:'Cards & checks',Forecast:'Forecast',Wealth:'Wealth',Recovery:'Recovery'}
const themes=['Crystal','Graphite','Aurora']
function appearanceButtons(){
 return '<div class="cc-looks">'+themes.map(name=>button(name,()=>changeLook(name),document.documentElement.dataset.look===name?'primary':'')).join('')+'</div>'
}
function changeLook(name){
 return commit(d=>{
 d.prefs.look=name
 // Appearance and light/dark mode are independent.
 })
}
function useLook(){
 const look=db.prefs.look||document.documentElement.dataset.look||(!document.documentElement.classList.contains('dark')?'Crystal':'Graphite')
 if(themes.includes(look))document.documentElement.dataset.look=look
 else delete document.documentElement.dataset.look
}
function homeStudio(){
 if(S.tab!=='home'||!ready||locked)return
 const hero=app.querySelector('.pulse-hero')
 applyHomePanels()
 if(!hero||app.querySelector('.cc-launch')){updateHealth();return}
 const launch=document.createElement('div')
 launch.className='cc-launch'
 const f=fastForecast()
 const format=n=>document.documentElement.classList.contains('privacy-on')?'••••':inr(n/100,2)
 launch.innerHTML='<button type="button" class="cc-go"><span class="cc-mark"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="m8 16 2.5-5.5L16 8l-2.5 5.5z"/></svg></span><span><b>Financial Command Centre</b><small>Today · '+today()+'</small></span><span><small>Cash now</small><b>'+format(f.now)+'</b></span><span><small>Next 30 days · committed</small><b>'+format(f.committed)+'</b></span><span aria-hidden="true">›</span></button><div class="cc-themes">'+themes.map(name=>'<button type="button" aria-pressed="'+(document.documentElement.dataset.look===name)+'">'+name+'</button>').join('')+'</div>'
 launch.querySelector('.cc-go').onclick=()=>openPulse('Centre')
 launch.querySelectorAll('.cc-themes button').forEach(btn=>btn.onclick=()=>changeLook(btn.textContent).catch(report))
 const explore=document.createElement('button')
 explore.type='button';explore.className='ed-launch';explore.textContent='Online · Tools + AI ↗'
 explore.onclick=()=>openPulse('Desk');launch.append(explore)
 const quick=document.createElement('button');quick.type='button';quick.className='btn mc-fast';quick.textContent='+ Quick log';quick.onclick=openQuickLog;launch.append(quick)
 addHomeControls(launch)
 hero.after(launch)
 updateHealth()
 if(!db.entries.length&&!db.accounts.length){
 const intro=document.createElement('section')
 intro.className='card first-run'
 intro.innerHTML='<h2>Start with your own numbers</h2><p>Create an account or review a statement. Your ledger stays empty until you save.</p>'
 for(const [label,action] of [['Add an account',()=>{openPulse('Accounts');edit('accounts')}],['Import a statement',()=>{desk='Import';openPulse('Desk')}],['Restore backup',()=>window.fullRestore()]]){
 const b=document.createElement('button');b.className='btn';b.textContent=label;b.onclick=action;intro.append(b)
 }
 launch.after(intro)
 }
}
function studioBar(){
 const bar=document.createElement('div')
 bar.className='subtab-bar pulse-tabs cc-tabs'
 bar.innerHTML='<button class="subtab-btn" onclick="render()">Dashboard</button>'+Object.entries(studioTabs).map(([key,label])=>'<button class="subtab-btn" data-tool="'+key+'">'+label+'</button>').join('')
 bar.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openPulse(b.dataset.tool))
 return bar
}
function controlsPage(){
 const cards=db.accounts.filter(a=>!funds(a)),plans=db.entries.filter(t=>t.term)
 const returns=new Set(db.entries.map(r=>r.refundOf).filter(Boolean))
 const tracked=db.entries.filter(t=>t.stage||returns.has(t.id))
 return block('Account checks',db.accounts.map(a=>line(accountName(a.id),money(balance(a,cashToday())),button('Statement',()=>statementCheck(a)))).join('')+
 (db.prefs.checks||[]).slice(0,10).map(r=>line(r.name+' · '+r.to,r.issues+' exceptions · gap '+money(r.ledgerGap))).join(''),button('Add account',()=>edit('accounts')))+
 block('Possible self transfers','<small>Same date and amount in different accounts. Review before matching. Up to 30 shown.</small>'+transferPairs().map(([t,r])=>line(t.date+' · '+t.name+' → '+r.name,money(t.amount),button('Check',()=>matchTransfer(t,r)))).join(''))+
 cards.map(cyclePanel).join('')+
 block('Refunds & reimbursements','<p>Choose Refund beside an expense in Entries & imports. Match credits after posting.</p>'+tracked.map(t=>{const r=refundState(t);return line(t.name+' · '+r.label+' · '+(t.expectedDate||''),money(r.got)+' received',button('Review',()=>trackReturn(t)))}).join(''),button('Entries',()=>openPulse('Ledger')))+
 block('Card installments','<p>Choose EMI beside a card purchase in Entries & imports. Plans describe repayment and do not post duplicate purchases.</p>'+plans.map(t=>line(t.name+' · '+t.begin+' · '+t.term+' months',money(paymentFor(t.amount,t.apr,t.term))+' / month',button('Plan',()=>emiPlan(t)))).join(''))
}
