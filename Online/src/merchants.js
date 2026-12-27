// Group for reporting only. No changes to payee text or category.
const merchantKey=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
const brands=['Swiggy','Zomato','BookMyShow','Blinkit','Zepto','BigBasket','Amazon','Flipkart','Myntra','Uber','Ola','Rapido','IRCTC','MakeMyTrip','Netflix','Spotify','Jio','Airtel','DMart','Starbucks','Dominos','Dunzo','Meesho','Nykaa','Instamart','PVR','INOX','FreshToHome']
const brandTests=brands.map(name=>[name,new RegExp('(?:^|[^a-z0-9])'+name.toLowerCase().split('').join('[ ._-]*')+'(?=$|[^a-z]|payments?\\b|online\\b|instamart\\b|india\\b|limited\\b|ltd\\b|pvt\\b|com\\b)','i')])
function merchantName(t,aliases){
 const label=merchantKey(t.name)
 if(aliases.has(label))return aliases.get(label)
 // Avoid attributing a payment to a second brand mentioned in a note.
 const match=s=>brandTests.filter(([,pattern])=>pattern.test(s)).map(([name])=>name)
 const names=match(label)
 if(names.length===1||names.length===2&&names.includes('Swiggy')&&names.includes('Instamart'))return names[0]
 if(!names.length&&/^(?:upi|pos|online|card|purchase|payment|refund|unknown|other|transaction|expense|debit|\d+|\s|[-/])*$/i.test(label)){
 const note=match(t.note||'')
 if(note.length===1)return note[0]
 }
 return t.name.trim()||'Unidentified'
}
function merchantGroups(entries,aliases,history=entries){
 const map=new Map(),names=new Map(),parents=new Map()
 for(const t of entries)if(t.refundOf)parents.set(t.refundOf,null)
 if(parents.size)for(const t of history)if(t.id&&parents.has(t.id))parents.set(t.id,t)
 for(const t of entries){
 if(!['Expense','Refund'].includes(t.type))continue
 const owner=parents.get(t.refundOf)||t
 const lookup=JSON.stringify([owner.name,owner.note||''])
 if(!names.has(lookup))names.set(lookup,merchantName(owner,aliases))
 const name=names.get(lookup),key=merchantKey(name)
 if(!map.has(key))map.set(key,{key,name,rows:[],gross:0,refund:0,net:0,count:0,last:''})
 const g=map.get(key)
 g.rows.push(t)
 if(t.type==='Expense'){g.gross+=t.amount;g.count++}else g.refund+=t.amount
 g.net=g.gross-g.refund
 if(t.date>g.last)g.last=t.date
 }
 return [...map.values()].sort((a,b)=>b.net-a.net||a.name.localeCompare(b.name))
}
const shop={scope:'Month',account:'',q:'',key:'',offset:0,detail:0}
function shopChange(change){
 Object.assign(shop,change)
 draw()
}
function changeMerchant(t){
 const key=merchantKey(t.name)
 const alias=new Map(db.prefs.merchantAliases||[]).get(key)
 ask('Group a merchant',`<p>${db.entries.filter(r=>merchantKey(r.name)===key).length} matching rows · ${alias?'Your alias':merchantName(t,new Map())===t.name?'Statement name':'Automatic brand match'}</p><p>Use one label for all entries named <b>${esc(t.name)}</b>, including future matches. Original entries stay unchanged. Clear the label to use automatic grouping.</p>`+input('alias','Group name',alias||merchantName(t,new Map()),'text','maxlength="90"'),async f=>{
 const name=f.alias.trim()
 const before=shop.key
 shop.key='';shop.offset=0;shop.q=''
 try{await commit(d=>{
 const map=new Map(d.prefs.merchantAliases||[])
 if(name)map.set(key,name);else map.delete(key)
 d.prefs.merchantAliases=[...map]
 })}catch(e){shop.key=before;throw e}
 })
}
function merchants(rows){
 if(shop.account&&!db.accounts.some(a=>a.id===shop.account))shop.account=''
 document.getElementById('page-sub').textContent=(shop.account?accountName(shop.account):'All accounts')+' · '+(shop.scope==='Month'?period:shop.scope==='Dashboard'?describePeriod(S.period):'All dates')+' · INR (₹)'
 const aliases=new Map(db.prefs.merchantAliases||[])
 const data=(shop.scope==='Month'?rows:shop.scope==='Dashboard'?db.entries.filter(dashboardIncludes):db.entries).filter(t=>!shop.account||shop.account===t.account)
 const groups=merchantGroups(data,aliases,db.entries)
 const q=merchantKey(shop.q)
 const shown=groups.filter(g=>!q||g.key.includes(q)||g.rows.some(t=>merchantKey(t.name).includes(q)))
 const filters=`<form id="shop-filters">${select('scope','Period',periodOptions(['All dates']),shop.scope)}${select('account','Account',[['','All accounts'],...accList()],shop.account)}${input('q','Merchant or statement name',shop.q,'search','placeholder="Search merchants"')}<button class="btn btn-primary">Search</button>${button('Reset',()=>shopChange({scope:'Month',q:'',account:'',key:'',offset:0}))}</form>`
 const metric=(label,value)=>`<div><small>${label}</small><strong>${esc(value)}</strong></div>`
 const totalsFor=gs=>`<div class="shop-metrics">${metric('Purchases',money(sum(gs,g=>g.gross)))}${metric('Refunds',money(sum(gs,g=>g.refund)))}${metric('Net spent',money(sum(gs,g=>g.net)))}${metric('Transactions',sum(gs,g=>g.rows.length))}</div>`
 const paginate=(arr,field,size,render)=>{
 const start=shop[field]=Math.min(shop[field],Math.max(0,Math.floor((arr.length-1)/size)*size))
 return arr.slice(start,start+size).map(render).join('')+(arr.length<=size?'':`<div class="shop-pages">${start?button('Previous',()=>shopChange({[field]:start-size})):''}<span>${start+1}–${Math.min(arr.length,start+size)} of ${arr.length}</span>${start+size<arr.length?button('Next',()=>shopChange({[field]:start+size})):''}</div>`)
 }
 const selected=shown.find(g=>g.key===shop.key)
 const heading=block('Merchant spending',filters+`<p>Expenses less refunds by posting date. Transfers, income, loan payments and investments are excluded. Use Group to correct a statement name.</p>`+(selected?'':totalsFor(shown)),'','wide merchant-head')
 if(!selected){
 const cards=paginate(shown,'offset',18,g=>`<button class="shop-tile" data-shop="${esc(g.key)}"><span class="shop-monogram">${esc([...g.name][0].toUpperCase())}</span><span><b>${esc(g.name)}</b><small>${g.count} purchases · ${esc(fmtDay(g.last))}</small></span><strong>${money(g.net)}</strong></button>`)
 return heading+block(shown.length+' merchants',cards?'<div class="shop-grid">'+cards+'</div>':'<p>No matching expenses or refunds. Try All dates or another account.</p>','','wide')
 }
 const g=selected
 const history=()=>{
 if(shop.scope==='Month')return ''
 const months=new Map()
 for(const t of g.rows){
 const m=t.date.slice(0,7)
 months.set(m,(months.get(m)||0)-signed(t))
 }
 const limit=Math.max(1,...Array.from(months.values(),Math.abs))
 const series=[...months].sort(([a],[b])=>b.localeCompare(a))
 const cells=series.map(([m,n])=>'<div class="shop-month"><span>'+esc(mShort(m))+'</span><span class="shop-track">'+(hidden?'':'<i style="width:'+Math.abs(n)*100/limit+'%;--fill:var(--'+(n<0?'neg':'accent')+')"></i>')+'</span><strong>'+money(n)+'</strong></div>')
 return block('Monthly net spending','<small>Months with activity · bars compare amounts with the largest month. Negative totals mean refunds exceeded purchases.</small>'+cells.slice(0,6).join('')+(cells.length>6?'<details><summary>Show '+(cells.length-6)+' earlier months</summary>'+cells.slice(6).join('')+'</details>':''),'','wide')
 }
 const split=by=>{
 const m=new Map()
 for(const t of allocated(g.rows)){const label=by(t);m.set(label,(m.get(label)||0)-signed(t))}
 return [...m].sort((a,b)=>b[1]-a[1]).map(([k,n])=>line(k,money(n))).join('')
 }
 return heading+block(g.name,totalsFor([g])+`<p>Average purchase <b>${g.count?money(Math.round(g.gross/g.count)):'—'}</b> · Last activity ${esc(fmtDay(g.last))}</p>`,button('Compare & alert',()=>merchantIntelligence(g))+button('All merchants',()=>shopChange({key:''})),'wide')+
 block('Net by account',split(t=>accountName(t.account)))+block('Net by category',split(t=>t.category))+
 history()+block('Statement entries',paginate(latest(g.rows),'detail',20,t=>line(t.date+' · '+t.name+' · '+accountName(t.account)+' · '+t.category+' · '+t.type,money(signed(t)),button('Group',()=>changeMerchant(t))+button('Edit',()=>edit('entries',t)))),'','wide')
}
function bindMerchants(){
 const form=$('#shop-filters')
 form.onsubmit=e=>{e.preventDefault();shopChange({...Object.fromEntries(new FormData(form)),key:'',offset:0,detail:0})}
 form.onchange=e=>{if(e.target.tagName==='SELECT')form.requestSubmit()}
 main.querySelectorAll('[data-shop]').forEach(btn=>btn.onclick=()=>{shopChange({key:btn.dataset.shop,detail:0});window.scrollTo(0,0)})
}
