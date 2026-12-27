const $=s=>root.querySelector(s),modal=$('dialog'),main=$('#tool-body')
let page='Overview',period=month(),actions=[],hidden=false,query='',filter='',kind='',batch='',category='',range='Month'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const rupee=[0,2].map(minimumFractionDigits=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits}))
const money=n=>hidden?'••••':rupee[n%100?1:0].format(n/100)
const button=(label,fn,cls='')=>`<button type=button class="btn ${cls==='primary'?'btn-primary':cls==='danger'?'btn-danger':cls}" data-act="${actions.push(fn)-1}">${esc(label)}</button>`
const options=(list,v)=>list.map(item=>{let [k,n]=Array.isArray(item)?item:[item,item];return `<option value="${esc(k)}" ${v===k?'selected':''}>${esc(n)}</option>`}).join('')
const select=(key,label,list,v)=>`<label>${esc(label)}<select class="inp" name="${key}">${options(list,v)}</select></label>`
const input=(key,label,v='',type='text',extra='required')=>`<label>${esc(label)}<input class="inp" type="${type}" name="${key}" value="${esc(v)}" ${extra}></label>`
const num=(k,l,v,min=0)=>input(k,l,v,'number',`required step=".01" min="${min}"`)
const line=(name,value='',tools='')=>`<div class="fin-row pulse-row"><span>${esc(name)}</span><strong>${esc(value)}</strong>${tools}</div>`
const block=(title,body,tool='',cls='')=>`<section class="card card-lift ${cls}"><header class="sh"><h2>${esc(title)}</h2>${tool}</header>${body||'<small>No records yet</small>'}</section>`
const bar=(n,d)=>`<progress max="100" value="${d>0?Math.max(0,Math.min(100,n/d*100)):0}"></progress>`
function report(e){alert(e.message||e)}
root.addEventListener('click',async e=>{let b=e.target.closest('[data-act]');if(b)try{await actions[b.dataset.act]()}catch(err){report(err)}})
function ask(title,body,save,ok='Save',locked=false){
 modal.innerHTML=`<form><header class="modal-hdr"><h2>${esc(title)}</h2>${locked?'':button('Close',()=>modal.close())}</header>${body}<footer>${save?`<button class="btn btn-primary">${esc(ok)}</button>`:''}</footer></form>`
 modal.oncancel=e=>{if(locked)e.preventDefault()}
 modal.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target;try{if(save)await save(Object.fromEntries(new FormData(f)),f)}catch(err){report(err)}}
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const names={accounts:'account',entries:'transaction',bills:'recurring item',loans:'loan',assets:'investment',budgets:'monthly budget',goals:'goal',policies:'policy or document',rules:'merchant rule'}
const accList=()=>db.accounts.map(a=>[a.id,a.name+(a.last?' •'+a.last:'')])
let nameIndex
function accountName(k){
 if(nameIndex?.list!==db.accounts)nameIndex={list:db.accounts,names:new Map(accList())}
 return nameIndex.names.get(k)||''
}
function edit(k,x={},seed={}){
 if(['entries','bills'].includes(k)&&!db.accounts.length)return edit('accounts')
 if(k==='entries'&&x.transferSources)return ask('Matched transfer',originalRows(x).map(t=>line(accountName(t.account)+' · '+t.name,money(signed(t)))).join(''),()=>commit(d=>{d.entries=d.entries.flatMap(t=>t.id===x.id?originalRows(t):[t])}),'Restore both entries')
 if(k==='entries'&&x.loan)return ask('Linked payment',line(x.name,money(x.amount))+line('Principal paid',money(x.part))+'<p>Delete this payment in the ledger to reverse the principal, then record a corrected payment from Planner.</p>')
 const v={...x,...seed},cash=(key,l,min=0)=>num(key,l,(v[key]||0)/100,min),name=input('name',({rules:'Merchant contains',entries:'Merchant or description',budgets:'Category',accounts:'Account nickname'})[k]||'Name',v.name)
 let fields=name
 if(k==='accounts')fields+=select('kind','Account type',['Bank','Credit card','Cash','Wallet'],v.kind)+input('last','Last four digits only (optional)',v.last,'text','inputmode=numeric maxlength=4 pattern="[0-9]{4}"')+cash('opening','Opening balance ₹ · use negative for debt',-1e12)+cash('limit','Credit limit ₹ (if applicable)')+num('day','Card due day · 0 for none',v.day||0)+input('statement','Statement day · 0 if unknown',v.statement||0,'number','min=0 max=31 required')
 if(['entries','bills'].includes(k)){
 fields+=select('account','Account',accList(),v.account)+select('type','Type',types,v.type)+select('to','Transfer destination',[['','Select destination'],...accList()],v.to)+cash('amount','Amount ₹',.01)+input('category','Category',v.category||'Other','text','required list=cats')+'<datalist id=cats>'+options([...new Set(['Food','Rent','Salary','Travel','Utilities','Shopping','Subscriptions','P2P','Freelance',...db.budgets.map(b=>b.name),...db.entries.map(t=>t.category)])])+'</datalist>'
 fields+=k==='entries'?input('date','Date',v.date||today(),'date')+input('ref','Bank reference (optional)',v.ref,'text','')+input('note','Notes or tags',v.note,'text',''):input('start','First month',v.start||month(),'month')+input('end','Last month (optional)',v.end,'month','')+input('day','Day of month',v.day||1,'number','min=1 max=31 required')
 }
 if(k==='loans')fields+=select('kind','Loan type',[['emi','EMI'],['secured','Secured']],v.kind)+input('originalPrincipal','Original principal ₹ · optional',v.originalPrincipal?v.originalPrincipal/100:'','number','min=".01" step=".01"')+input('balanceDate','Balance as of · optional',v.balanceDate||'','date','')+cash('principal','Current outstanding ₹')+num('rate','Annual interest %',v.rate||0)+cash('emi','Monthly payment ₹',.01)+cash('extra','Extra payment per month ₹')+input('note','Closure / NOC notes',v.note,'text','')
 if(k==='goals')fields+=cash('target','Target ₹',.01)+cash('saved','Saved ₹')+input('date','Target date',v.date,'date')
 if(k==='assets')fields+=cash('basis','Invested ₹')+cash('value','Current value ₹')+input('category','Asset class',v.category||'Other')
 if(k==='budgets')fields+=cash('amount','Monthly limit ₹',.01)
 if(k==='rules')fields+=input('category','Assign category',v.category)
 if(k==='policies')fields+=select('coverType','Cover',['Health','Term','Vehicle','Home','Other'],v.coverType)+field('nominee','Nominee',v.nominee)+fee('premium','Premium ₹',v.premium)+cash('value','Coverage ₹')+input('date','Renewal or review',v.date||today(),'date')+input('note','Notes',v.note,'text','')
 if(k==='entries'&&x.id)fields+='<label><input type=checkbox name=remember> Remember the category for this description</label>'
 ask((x.id?'Edit ':'Add ')+names[k],fields,async f=>{
 f.name=f.name.trim()
 for(let key of ['opening','limit','amount','emi','principal','extra','target','saved','premium','basis','value'])if(key in f)f[key]=cents(f[key])
 for(let key of ['day','rate','statement'])if(key in f)f[key]=Number(f[key])
 if(k==='loans'){
 f.originalPrincipal=f.originalPrincipal?cents(f.originalPrincipal):0
 if(f.originalPrincipal&&f.originalPrincipal<f.principal)throw Error('Original principal is below outstanding. Clear it if unknown or capitalized.')
 }
 if(f.day!==undefined&&(!Number.isInteger(f.day)||f.day>31))throw Error('Invalid day')
 if(f.type!=='Transfer')f.to=''
 if(k==='accounts'&&/\d{7,}/.test(f.name.replace(/[ -]/g,'')))throw Error('Use a nickname, not a full account number')
 const remember=f.remember;delete f.remember
 if(!remember&&f.category==='Other'&&(!x.id||f.name!==x.name))f.category=classify(f.name)
 if(k==='accounts'&&db.accounts.some(a=>a.id!==x.id&&a.name===f.name&&a.last===f.last))throw Error('Use a distinct nickname')
 const record={...v,...f,id:x.id||id()}
 if(k==='policies'&&x.renewal&&!record.note)record.note=x.renewal
 if(k==='entries'&&!record.source)record.source='Manual'
 await commit(d=>{if(remember){const key=merchantKey(record.name);d.prefs.learned=[...(d.prefs.learned||[]).filter(r=>r.key!==key),{key,category:record.category}]}if(record.reviewIndex!==undefined){d.prefs.review.splice(record.reviewIndex,1);delete record.reviewIndex}if(x.id)d[k][d[k].findIndex(r=>r.id===x.id)]=record;else d[k].push(record)})
 })
 if(['entries','bills'].includes(k)){
 const type=$('dialog [name=type]'),to=$('dialog [name=to]')
 type.onchange=()=>{to.parentNode.hidden=type.value!=='Transfer';to.required=!to.parentNode.hidden};type.onchange()
 }
}
function remove(k,x){
 if(x.transferSources)return edit(k,x)
 if(k==='loans'&&db.entries.some(t=>t.loan===x.id))throw Error('Keep this loan for linked payment history. Set the principal to zero if closed.')
 if(k==='accounts'&&[...db.entries,...db.bills].some(t=>[t.account,t.to].includes(x.id)))throw Error('Move linked records first')
 if(confirm('Delete '+x.name+'?'))return commit(d=>{if(x.loan)d.loans.find(l=>l.id===x.loan).principal+=x.part;d[k]=d[k].filter(t=>t.id!==x.id)})
}
const tools=(k,x)=>button('Edit',()=>edit(k,x))+button('Delete',()=>remove(k,x),'danger')
const list=(k,fn)=>block(k==='policies'?'Policies & documents':names[k][0].toUpperCase()+names[k].slice(1)+'s',db[k].map(x=>fn(x,tools(k,x))).join(''),button('+ Add',()=>edit(k)))
function classify(n){return classifyRecord(n).category}
