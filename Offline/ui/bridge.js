const kinds={Expense:'Expense',Income:'Income',Transfer:'Transfer between my accounts',Investment:'Investment or savings',Refund:'Refund or reversal','Loan payment':'Loan EMI'}
function publish(){
 clearFrames()
 useLook()
 const accounts=accList(),labels=new Map(accounts)
 const balances=new Map(db.accounts.map(a=>[a.id,a.opening]))
 const asOf=today(),thisMonth=asOf.slice(0,7)
 for(const t of db.entries){
 if(t.date>asOf)continue
 balances.set(t.account,balances.get(t.account)+signed(t))
 if(t.to)balances.set(t.to,balances.get(t.to)+t.amount)
 }
 const rows=db.entries.map(t=>({
 alloc:t.alloc?partRows(t):null,id:'V2-'+t.id,d:t.date,m:t.date.slice(0,7),y:t.date.slice(0,4),ty:kinds[t.type],a:t.amount/100,
 cat:t.category,sub:t.classicSub||t.category,mer:t.name,acc:labels.get(t.account)||'',desc:t.note||t.name,
 dc:signed(t)>0?'Credit':'Debit',st:t.status||'Manual',ref:t.ref||'',manualOrigin:t.source==='Manual'||(!t.source&&!t.batch&&t.status==='Manual'),met:t.source||'Unspecified',_manual:true,_linked:true,
 special:!!t.loan||t.type==='Transfer'
 }))
 publishing=true;try{window.applyPulseData({accounts,rows,info:db.accounts.map(a=>({kind:a.kind,limit:a.limit/100,balance:balances.get(a.id)/100})),net:sum(db.accounts,a=>balances.get(a.id))/100,...additionalState(),assets:db.assets,loans:db.loans,upcoming:db.bills.filter(b=>b.start<=thisMonth&&(!b.end||b.end>=thisMonth)&&b.type!=='Income'&&b.type!=='Transfer'&&b.type!=='Refund').map(b=>[b.name,b.category,b.amount/100,due(b,thisMonth),b.id,'']),paid:db.entries.filter(t=>t.cycle===thisMonth).map(t=>t.bill),debt:sum(db.loans,l=>l.principal)/100,investments:sum(db.assets,a=>a.value)/100},active)}finally{publishing=false;if(active)showPanel()}
}
function dashboardIncludes(t){
 const [lo,hi]=pRange()
 return S.period==='DAY'?t.date===S.day:t.date.slice(0,7)>=lo&&t.date.slice(0,7)<=hi
}
function periodOptions(all){
 return [['Dashboard','Dashboard · '+describePeriod(S.period)],'Month',...all]
}
window.openPulse=(tab='Accounts',mode,entry)=>{
 if(!ready&&!locked)return pulseToast('Account storage is still opening. If it stays unavailable, check browser storage permissions.')
 if(locked)return
 if(S.tab!==routes[tab][0]){S.tab=routes[tab][0];render()}
 if(!active){
 const [lo,hi]=pRange()
 period=S.period==='ALL'?month():month()>=lo&&month()<=hi?month():lo
 range=S.period==='ALL'?'All':S.period==='MONTH'?'Month':'Dashboard'
 shop.scope=range==='All'?'All dates':range
 shop.offset=shop.detail=0;shop.key=''
 }
 page=tab;showPanel();draw();window.scrollTo(0,0)
 if(mode==='import')importFile()
 if(mode==='edit')edit('entries',db.entries.find(t=>'V2-'+t.id===entry))
 if(mode==='transfer')edit('entries',{},entry)
}
window.writePulse=async (t,key)=>{
 try{
 const type=Object.keys(kinds).find(k=>kinds[k]===t.ty)
 const account=accList().find(a=>a[1]===t.acc)?.[0]
 if((!account&&db.accounts.length)||!type)throw Error('Choose a valid account and transaction type.')
 const value={account,type,name:t.mer,amount:cents(t.a),date:t.d,category:t.cat,classicSub:t.sub||'',note:t.desc||''}
 if(type==='Transfer'){if(!account)throw Error('Create two accounts before transferring');closeModal();window.openPulse('Ledger','transfer',value);return}
 await commit(d=>{
 if(!account)value.account=legacyAccount(d,t.acc)
 const old=d.entries.find(x=>'V2-'+x.id===key)
 if(old?.loan||old?.transferSources)throw Error('Review this linked record in Entries & imports.')
 if(old)Object.assign(old,value)
 else if(key)throw Error('Entry no longer exists')
 else d.entries.push({...value,id:id(),source:'Manual'})
 })
 closeModal()
 }catch(e){report(e)}
}
window.deletePulse=async key=>{
 if(!confirm('Delete this transaction?'))return
 try{await commit(d=>{const t=d.entries.find(t=>'V2-'+t.id===key);if(t?.loan||t?.transferSources)throw Error('Open Entries & imports to review this linked payment.');d.entries=d.entries.filter(t=>'V2-'+t.id!==key)});closeModal()}catch(e){report(e)}
}
window.pulseLocked=()=>locked


window.pulseVerify=key=>commit(d=>d.entries.find(t=>'V2-'+t.id===key).status='Verified').catch(report)
window.pulsePayLoan=key=>{openPulse('Planner');payLoan(db.loans.find(l=>l.id===key))}
window.pulseEditAsset=key=>{openPulse('Planner');edit('assets',db.assets.find(l=>l.id===key))}
