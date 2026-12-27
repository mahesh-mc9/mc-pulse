let purchase
const cardList=()=>db.accounts.filter(a=>!funds(a))
function cardRule(a){
 const v=db.prefs.earn?.find(x=>x.card===a.id)||{}
 ask('Reward terms · '+a.name,num('base','Base cashback %',v.base||0)+num('points','Points per ₹100',v.points||0)+num('redeem','₹ per point',v.redeem||0)+fee('cap','Monthly cap ₹ · zero for uncapped',v.cap)+field('exclude','Excluded merchants or categories, comma separated',v.exclude)+
 '<label>Merchant or category rates · one “name | cashback %” per line<textarea class="inp" name="bonuses" rows="4" placeholder="Swiggy | 5">'+esc(v.bonuses)+'</textarea></label>'+
 input('source','Source of terms',v.source||'Manually entered')+input('verified','Last checked',v.verified||today(),'date')+optDate('until','Valid through',v.until)+'<p>Specific rates replace base cashback. Points add to eligible spend. Cap applies to the combined value in a calendar month. Set points to zero if they are not additional.</p>',f=>commit(d=>{
 if(!f.source.trim()||+f.base>100||f.until&&f.until<f.verified||f.verified>today())throw Error('Check rates and dates')
 const bonuses=f.bonuses.split('\n').map(x=>x.trim()).filter(Boolean)
 for(const x of bonuses)if(x.split('|').length!==2||!x.split('|')[0].trim()||!/^.+\s*\|\s*\d+(\.\d+)?$/.test(x)||+x.split('|').at(-1)>100)throw Error('Use name | percentage')
 d.prefs.earn=[...(d.prefs.earn||[]).filter(t=>t.card!==a.id),{...f,card:a.id,cap:cents(f.cap)}]
 }))
}
function earned(rule,row){
 const text=merchantKey(row.name+' '+row.category)
 const excluded=rule.exclude.split(',').map(merchantKey).filter(Boolean).some(key=>text.includes(key))
 const special=rule.bonuses.split('\n').filter(x=>x.includes('|')).map(x=>x.split('|')).find(([key])=>text.includes(merchantKey(key)))
 const rate=excluded?0:(special?Number(special[1]):+rule.base)+rule.points*rule.redeem
 return {rate,value:Math.round(rate*row.amount/100),reason:excluded?'Excluded':special?special[0]:'Base'}
}
function cardEstimate(a,probe){
 const rule=db.prefs.earn?.find(r=>r.card===a.id)
 const rows=ledgerIndex().accounts.get(a.id)||[],m=probe.date.slice(0,7)
 const used=rows.filter(t=>t.date<=probe.date),owed=Math.max(0,-balance(a,used))
 const terms=rule&&rule.verified<=probe.date&&(!rule.until||rule.until>=probe.date)
 if(!terms)return {a,owed,reason:'No terms for this date'}
 const spend=used.filter(t=>t.date.startsWith(m)&&t.type==='Expense')
 const refunds=new Map()
 for(const t of used)if(t.refundOf)refunds.set(t.refundOf,(refunds.get(t.refundOf)||0)+t.amount)
 const accrued=sum(spend,t=>earned(rule,{...t,amount:Math.max(0,t.amount-(refunds.get(t.id)||0))}).value)
 const earn=earned(rule,probe),left=rule.cap?Math.max(0,rule.cap-accrued):Infinity
 const close=+a.statement?due({day:+a.statement},m):null
 const statement=close&&close>=probe.date?close:close?due({day:+a.statement},shift(m,1)):null
 const payment=statement&&+a.day?due({day:+a.day},shift(statement.slice(0,7),+a.day<=+a.statement?1:0)):null
 return {a,owed,rule,earn,left,accrued:Math.min(accrued,rule.cap||Infinity),value:Math.min(left,earn.value),room:a.limit?a.limit-owed-probe.amount:null,days:payment?(Date.parse(payment)-Date.parse(probe.date))/86400000:null}
}
function cardAudit(a){
 const rows=ledgerIndex().accounts.get(a.id)||[],end=due({day:31},period)
 const total=sum(cardList(),v=>v.limit),now=db.entries.filter(t=>t.date<=today())
 const debt=v=>Math.max(0,-balance(v,now)),owed=sum(cardList(),debt)
 const ratio=(v,n)=>n&&!hidden?(100*v/n).toFixed(1)+'%':'—'
 const hist=Array.from({length:6},(_,i)=>{
 const m=shift(period,i-5)
 return line(m,ratio(Math.max(0,-balance(a,rows.filter(t=>t.date.slice(0,7)<=m))),a.limit))
 }).join('')
 const example=cardEstimate(a,{name:'',category:'',date:end,amount:0})
 const key=a.id+'/'+period,actual=db.prefs.rewards?.find(r=>r.key===key)
 const yearRows=rows.filter(t=>t.date>due({day:31},shift(period,-12))&&t.date<=end)
 const credits=(db.prefs.rewards||[]).filter(r=>r.card===a.id&&r.m<=period&&r.m>shift(period,-12))
 ask(a.name+' · Card review',line('Current portfolio usage',ratio(owed,total))+line('After paying off and removing this limit',ratio(owed-debt(a),total-a.limit))+'<p>Uses current limits and posted balances. This is not a credit score prediction.</p>'+hist+
 line('Annual fee less rewards logged in last 12 months',money((a.annual||0)-sum(credits,t=>t.amount)))+line('Reward months logged',credits.length+' / 12')+
 line('Spending over 12 months',money(totals(yearRows).cost))+
 line('Estimated reward · '+period,example.rule?money(example.accrued):'Terms missing')+
 line('Actual less estimate',actual&&example.rule?money(actual.amount-example.accrued):'—')+fee('amount','Actual reward value ₹ for '+period,actual?.amount)+
 '<p>Include cashback and redeemed points once. Match the earning month. See Cards & checks for fee waiver progress.</p>',f=>commit(d=>{d.prefs.rewards=[...(d.prefs.rewards||[]).filter(x=>x.key!==key),{key,card:a.id,m:period,amount:cents(f.amount)}]}),'Record reward')
}function cardDesk(){
 const cards=cardList()
 const tools=button('Compare purchase',()=>ask('Purchase estimate',input('name','Merchant',purchase?.name)+field('category','Category',purchase?.category)+num('amount','₹',purchase?.amount/100||0,.01)+input('date','Purchase date',purchase?.date||today(),'date'),f=>{purchase=amountMap(f,'amount');modal.close();draw()},'Compare'),'primary')
 const ranked=purchase?cards.map(a=>cardEstimate(a,purchase)).sort((x,y)=>(y.room<0?-1:y.value??-2)-(x.room<0?-1:x.value??-2)):[]
 const summary=ranked.map(r=>{
 if(!r.rule)return line(accountName(r.a.id),r.reason)
 return line(accountName(r.a.id)+' · '+r.earn.reason+' · '+r.earn.rate+'%',r.room<0?'Over limit':money(r.value))+
 '<small>'+esc([r.room===null?'Limit unknown':money(r.room)+' available after purchase',r.left===Infinity?'No cap':money(r.left)+' remaining cap',r.days===null?'Payment date unknown':r.days+' days to estimated due date',r.rule.source+' · checked '+r.rule.verified].join(' · '))+'</small>'
 }).join('')
 return block('Card comparison',purchase?line(purchase.name+' · '+purchase.date,money(purchase.amount))+summary:'<p>Add terms from your issuer, then compare a purchase by merchant, category and amount.</p>',tools,'wide')+
 block('Your cards',cards.map(a=>line(accountName(a.id),money(a.limit),button('Reward terms',()=>cardRule(a))+button('Review card',()=>cardAudit(a))+button('Billing',()=>cardOptions(a)))).join('')+'<p>Estimates use your terms and linked refunds. Actual posting dates, exclusions, caps and interest depend on your issuer. Days to payment are not a guarantee of interest-free credit.</p>',button('Add card',()=>edit('accounts',{}, {kind:'Credit card'})),'wide')
}