// The only reads of the old storage are during the initial upgrade.
const K={manualTxns:'fp6_manual_txns',txOverrides:'fp6_tx_overrides',merchantRules:'fp6_merchant_rules',customCats:'fp6_custom_cats',
 budgets:'mc_pulse_budgets_v1',loanMeta:'mc_pulse_loans_v1',idealCfg:'mc_pulse_ideal_v1',paidDues:'mc_pulse_paid_dues_v1',
 payday:'mc_pulse_payday_v1',nwAssets:'mc_pulse_nw_v1',goals:'mc_pulse_goals_v1',PLAN:'mc_pulse_planner_v1',
 ...Object.fromEntries([14,15,16,17,18].map(n=>['FIN'+n,'mc_pulse_fin_v'+n]))}
const oldKeys=[...Object.values(K),'fp6_theme','fp6_hide_demo','mc_pulse_privacy_v1','mc_pulse_accent_v1','mc_pulse_sal_rule_v1','mc_pulse_autolog_due_v1']
const bucketNames={food:'Food & Groceries',shop:'Shopping & Clothing',travel:'Travel & Fuel',bills:'Bills & Rent',other:'Other Spending'}
const portfolioNames={mf:'Mutual funds',epf:'EPF',gold:'Gold',fd:'Fixed deposits'}
const rawKeys=['fp6_theme','mc_pulse_privacy_v1','mc_pulse_accent_v1']
function oldData(){
 const data={}
 for(const k of oldKeys){
 const s=localStorage.getItem(k)
 if(s!==null){try{data[k]=rawKeys.includes(k)?s:JSON.parse(s)}catch{(data.unreadable??={})[k]=s}}
 }
 return data
}
function legacyAccount(d,label){
 const name=String(label||'Unassigned').trim()||'Unassigned'
 let a=d.accounts.find(a=>a.name===name||a.name+(a.last?' •'+a.last:'')===name)
 if(!a){
 a={name,id:id(),opening:0,limit:0,day:0,kind:/credit card|\bcc\b/i.test(name)?'Credit card':/^cash$/i.test(name)?'Cash':'Bank',last:''}
 d.accounts.push(a)
 }
 return a.id
}
function convertEntry(d,row,overrides,review=true){
 const t={...row,...overrides?.[row?.id]}
 const sourceId=String(row?.id||''),amount=cents(t.a),date=String(t.d||'').slice(0,10)
 let type=Object.keys(kinds).find(k=>kinds[k]===t.ty)
 if(!type)type=t.dc==='Credit'?'Income':'Expense'
 const name=String(t.mer||t.desc||'Transaction').trim()||'Transaction'
 const prior=sourceId&&d.entries.find(e=>e.legacyId===sourceId)
 if(prior&&prior.legacyRaw===JSON.stringify(row))return
 const candidate={name,date,amount,type,ref:String(t.ref||''),category:String(t.cat||'Other')}
 const match=d.entries.some(e=>e.date===date&&(!t.ref||!e.ref||String(e.ref)===String(t.ref))&&e.amount===amount&&e.name.toLowerCase()===name.toLowerCase()&&Math.sign(signed(e))===Math.sign(signed(candidate)))
 if(review&&(prior||match||!validDate(date)||!Number.isSafeInteger(amount)||amount<=0||type==='Transfer'||(t.dc==='Credit')!==(signed(candidate)>0))){
 const reason=prior||match?'Possible duplicate':type==='Transfer'?'Choose both accounts':'Check date, amount or direction'
 if(!d.prefs.review.some(r=>JSON.stringify(r.row)===JSON.stringify(row)))d.prefs.review.push({reason,row,details:t})
 return
 }
 d.entries.push({...candidate,id:id(),account:legacyAccount(d,t.acc),source:t.met||'Classic',legacyId:sourceId,legacyRaw:JSON.stringify(row),note:t.desc||'',classicSub:t.sub||'',status:t.st||'Manual'})
}
function classicGoals(d){
 return d.goals.map(g=>({id:g.id,name:g.name,icon:g.icon||'🎯',target:g.target/100,saved:g.saved/100,date:g.date,months:Math.max(1,(+g.date.slice(0,4)-Number(month().slice(0,4)))*12+Number(g.date.slice(5,7))-Number(month().slice(-2)))}))
}
function setGoals(d,list,merge=false){
 const goals=merge?[...d.goals]:[]
 for(const g of list){
 const existing=d.goals.find(x=>x.id===g.id)
 const next={...existing,id:existing?.id||id(),name:String(g.name||'Goal'),target:cents(g.target),saved:cents(g.saved||0),icon:g.icon||'🎯',date:g.date||existing?.date||shift(month(),Math.max(1,Number(g.months)||12))+'-01'}
 if(merge&&goals.some(x=>x.name===next.name&&x.target===next.target&&x.saved===next.saved))continue
 goals.push(next)
 }
 d.goals=goals
}
function writeSetting(d,key,value,merge=false){
 const c=d.prefs.classic,v=structuredClone(value)
 if(key===K.manualTxns){
 for(const t of v)convertEntry(d,t,c[K.txOverrides])
 return
 }
 if(key===K.goals){setGoals(d,v,merge);return}
 if(key===K.budgets){
 const previous=d.budgets.filter(b=>b.bucket)
 if(!merge)d.budgets=d.budgets.filter(b=>!b.bucket)
 for(const [bucket,name] of Object.entries(bucketNames))if(v?.[bucket]!=null&&!d.budgets.some(b=>b.bucket===bucket))d.budgets.push({id:previous.find(b=>b.bucket===bucket)?.id||id(),bucket,name,amount:cents(v[bucket])})
 return
 }
 if(key===K.FIN15&&Array.isArray(v?.goals)){
 setGoals(d,v.goals,merge);delete v.goals
 }
 if(key===K.FIN16&&Array.isArray(v?.vault)){
 for(const policy of v.vault){
 const item=d.policies.find(p=>p.id===policy.id)
 if(item){item.done=policy.done?1:0;continue}
 if(!d.policies.some(p=>p.name===policy.name)){
 d.policies.push({id:id(),name:policy.name,value:0,date:validDate(policy.renew)?policy.renew:'',renewal:policy.renew||'',note:policy.cover||'',done:policy.done?1:0})
 }
 }
 delete v.vault
 }
 if(key===K.FIN16&&Array.isArray(v?.autoRules)){
 const items=v.autoRules.map(r=>({id:d.rules.find(x=>x.id===r.id)?.id||id(),name:r.kw,category:r.cat,ty:r.ty||'Expense'}))
 d.rules=merge?[...d.rules,...items.filter(r=>!d.rules.some(x=>x.name===r.name&&x.category===r.category))]:items
 delete v.autoRules
 }
 if(key===K.nwAssets&&v){
 for(const [slot,name] of [['mf','Mutual funds'],['cash','Other cash']]){
 const value=cents(v[slot]||0),a=d.assets.find(a=>a.slot===slot)
 if(a&&!merge)a.value=value
 if(!a&&value>0&&!d.assets.some(a=>a.name===name&&a.value===value))d.assets.push({id:id(),name,slot,value,basis:value,category:name})
 }
 }
 if(key===K.FIN18&&v?.portfolio){
 for(const [slot,name] of Object.entries(portfolioNames)){
 const amount=cents(v.portfolio[slot]||0)
 const a=d.assets.find(a=>a.slot===slot)
 if(a&&!merge)a.value=amount
 else if(!a&&amount>0&&!d.assets.some(x=>x.name===name&&x.value===amount))d.assets.push({id:id(),name,slot,value:amount,basis:amount,category:name})
 }
 delete v.portfolio
 }
 if(key===K.loanMeta&&v){
 for(const [name,x] of Object.entries(v)){
 if(x.bal==null)continue
 const l=d.loans.find(l=>l.name===name)
 if(l&&!merge)l.principal=cents(x.bal)
 if(!l)d.loans.push({id:id(),name,principal:cents(x.bal),emi:d.entries.filter(t=>t.type==='Loan payment'&&t.name===name).sort((a,b)=>b.date.localeCompare(a.date))[0]?.amount||0,rate:0,extra:0,note:'Migrated balance. Confirm rate and payment.'})
 }
 }
 if(key===K.PLAN||key===K.idealCfg||key==='mc_pulse_sal_rule_v1'){
 const field=key==='mc_pulse_sal_rule_v1'?'salBasis':'salary'
 if(v?.[field]>0&&(!merge||!d.prefs.plan))d.prefs.plan={needs:50,wants:30,save:20,...d.prefs.plan,salary:v[field]}
 }
 if(v===undefined)delete c[key]
 else if(!merge||!Object.hasOwn(c,key))c[key]=v
}
function project(d){
 const c=structuredClone(d.prefs.classic)
 c[K.nwAssets]={...c[K.nwAssets],mf:sum(d.assets,a=>a.slot==='mf'?a.value:0)/100,cash:sum(d.assets,a=>a.slot==='cash'?a.value:0)/100}
 c[K.goals]=classicGoals(d)
 c[K.FIN15]={...c[K.FIN15],goals:c[K.goals]}
 c[K.FIN16]={...c[K.FIN16],vault:d.policies.map(p=>({id:p.id,name:p.name,done:p.done!==0,cover:[p.value?'₹'+p.value/100:'',p.note].filter(Boolean).join(' · '),renew:p.date||p.renewal||'Unspecified'})),autoRules:d.rules.map(r=>({id:r.id,kw:r.name,cat:r.category,ty:r.ty||'Expense'}))}
 c[K.FIN18]={...c[K.FIN18],portfolio:Object.fromEntries(Object.keys(portfolioNames).map(k=>[k,sum(d.assets,a=>a.slot===k?a.value:0)/100]))}
 const cash=d.accounts.find(a=>a.kind==='Cash')
 if(cash){
 c[K.FIN18].cashBal=balance(cash,d.entries)/100
 c[K.FIN18].cashLogs=latest(d.entries.filter(t=>t.account===cash.id||t.to===cash.id)).slice(0,10).map(t=>({id:t.id,date:t.date,note:t.name,dir:t.to===cash.id||signed(t)>0?'IN':'OUT',amt:t.amount/100}))
 }else if(c[K.FIN18].cashBal==null)c[K.FIN18].cashBal=0
 c[K.budgets]=Object.fromEntries(d.budgets.filter(b=>b.bucket).map(b=>[b.bucket,b.amount/100]))
 c[K.loanMeta]={...c[K.loanMeta]}
 for(const l of d.loans)c[K.loanMeta][l.name]={...c[K.loanMeta][l.name],bal:l.principal/100}
 if(d.prefs.plan){
 for(const k of [K.PLAN,K.idealCfg,'mc_pulse_sal_rule_v1'])c[k]={...c[k],[k==='mc_pulse_sal_rule_v1'?'salBasis':'salary']:+d.prefs.plan.salary}
 }
 return c
}
function upgrade(d,source){
 if(d.version===3)return d
 d.version=3
 d.prefs.classic={}
 d.prefs.review=[]
 d.prefs.legacySource=structuredClone(source)
 for(const key of [K.txOverrides,K.manualTxns,K.PLAN,K.FIN18,...oldKeys.filter(k=>![K.txOverrides,K.manualTxns,K.PLAN,K.FIN18].includes(k))]){
 if(Object.hasOwn(source,key))writeSetting(d,key,source[key],true)
 }
 if(d.prefs.dark&&!d.prefs.classic.fp6_theme)d.prefs.classic.fp6_theme='dark'
 return validate(d)
}
function legacyImport(file){
 const source={}
 for(const [k,key] of Object.entries(K))if(Object.hasOwn(file,k))source[key]=file[k]
 if(file.IDEAL_CFG)source[K.idealCfg]=file.IDEAL_CFG
 if(!Object.keys(source).length)throw Error('Unrecognized backup')
 const next=structuredClone(db)
 for(const [key,v] of Object.entries(source))if(key!==K.manualTxns)writeSetting(next,key,v,true)
 for(const t of source[K.manualTxns]||[])convertEntry(next,t,source[K.txOverrides])
 ;(next.prefs.legacyImports??=[]).push(file)
 validate(next)
 ask('Merge original MC Pulse backup',`<p>${next.entries.length-db.entries.length} additional transactions. ${next.prefs.review.length} records need review. Current settings take priority over conflicting values. The source file is retained in your backup.</p>`,()=>replaceAll(next),'Merge')
}
function reviewPanel(){
 if(!db.prefs.review.length)return db.prefs.legacySource?.unreadable?block('Recovery archive','Some old browser settings were unreadable. The original text is preserved in your full backup.'):''
 return block('Migration review',db.prefs.review.map(({reason,details:t},i)=>line(reason+' · '+(t.mer||t.desc||'Entry')+' · '+(t.d||''),money(cents(t.a||0)),button('Review',()=>{
 if(!db.accounts.length)return edit('accounts')
 edit('entries',{}, {name:t.mer||t.desc||'',date:validDate(t.d)?t.d:today(),category:t.cat||'Other',amount:cents(t.a)||0,type:t.ty==='Transfer between my accounts'?'Transfer':t.dc==='Credit'?'Income':'Expense',ref:t.ref||'',note:t.desc||'',reviewIndex:i,legacyRaw:JSON.stringify(t),legacyId:String(t.id||'')})
 })+button('Already recorded',()=>{if(confirm('Exclude from totals and keep the original in the backup archive?'))return commit(d=>d.prefs.review.splice(i,1))}))).join(''),'','wide')
}


function mergeV2(x){
 const next=structuredClone(db)
 let added=0,conflicts=0
 const ids=new Set(Object.keys(empty()).slice(1,-1).flatMap(k=>next[k].map(r=>r.id)))
 for(const k of Object.keys(empty()).slice(1,-1)){
 for(const row of x[k]){
 if(ids.has(row.id)){
 if(JSON.stringify(next[k].find(r=>r.id===row.id))!==JSON.stringify(row))conflicts++
 continue
 }
 ids.add(row.id)
 next[k].push(structuredClone(row));added++
 }
 }
 next.prefs={...x.prefs,...next.prefs}
 ;(next.prefs.legacyImports??=[]).push(x)
 validate(next)
 ask('Merge Pulse 2 backup','<p>'+added+' new records · '+conflicts+' conflicting IDs. Existing records win. The source snapshot stays in the backup archive.</p>',()=>replaceAll(next),'Merge')
}
