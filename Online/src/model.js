const localClock=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata"})
const id=()=>crypto.randomUUID(), today=()=>localClock.format(new Date()), month=()=>today().slice(0,7)
const empty=()=>({version:3,accounts:[],entries:[],bills:[],loans:[],assets:[],goals:[],budgets:[],rules:[],policies:[],prefs:{classic:{},review:[]}})
const sum=(items,f)=>items.reduce((n,x)=>n+f(x),0)
const cents=x=>Math.round(Number(x)*100)
const types=['Expense','Income','Refund','Transfer','Investment','Loan payment']
const signed=t=>['Income','Refund'].includes(t.type)?t.amount:-t.amount
function balance(a,rows){
 return a.opening+sum(rows,t=>t.account===a.id?signed(t):t.to===a.id?t.amount:0)
}
function totals(rows){
 const by=k=>sum(rows,t=>t.type===k?t.amount:0)
 const income=by('Income'),cost=by('Expense')-by('Refund'),emi=by('Loan payment'),invest=by('Investment')
 return {income,cost,emi,invest,net:income-cost-emi-invest}
}
function shift(m,n){return new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+n,1)).toISOString().slice(0,7)}
function due(b,m){return m+'-'+String(Math.min(b.day,new Date(Date.parse(shift(m,1)+'-01T00:00:00Z')-86400000).getUTCDate())).padStart(2,'0')}
function pending(db,m){
 return db.bills.filter(b=>b.start<=m&&(!b.end||b.end>=m)&&!db.entries.some(t=>t.bill===b.id&&t.cycle===m)).sort((a,b)=>a.day-b.day)
}
function schedule(l,extra=0){
 let p=l.principal,rows=[]
 while(p>0&&rows.length<1200){
 const interest=Math.round(p*l.rate/1200),payment=Math.min(l.emi+extra,p+interest)
 if(payment<=interest)return null
 p-=payment-interest
 rows.push({payment,interest,p})
 }
 return p?null:rows
}
function validDate(s){return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
function validate(d){
 if(![2,3].includes(d?.version)||!d.prefs||typeof d.prefs!=='object')throw Error('Expected a Pulse 2 backup')
 if(Array.isArray(d.prefs)||Object.keys(d).some(k=>!Object.hasOwn(empty(),k)))throw Error('Unexpected backup field')
 if(d.prefs.plan&&['salary','needs','wants','save'].some(k=>!Number.isFinite(Number(d.prefs.plan[k]))))throw Error('Invalid plan')
 const aliases=d.prefs.merchantAliases
 if(aliases!==undefined&&(!Array.isArray(aliases)||aliases.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(v=>typeof v!=='string')||!pair[1].trim())))throw Error('Invalid merchant labels')
 if(d.prefs.homeMode!==undefined&&!['Simple','Advanced'].includes(d.prefs.homeMode))throw Error('Invalid Home mode')
 for(const key of ['simplePanels','advancedPanels']){
 const groups=d.prefs[key]
 if(groups!==undefined&&(!Array.isArray(groups)||groups.some(name=>typeof name!=='string')))throw Error('Invalid Home groups')
 }
 const order=d.prefs.order
 if(order&&(!Array.isArray(order)||!order.length||order.some(x=>!['summary','recent','bills','budgets'].includes(x))))throw Error('Invalid dashboard layout')
 if(d.version===3&&(!d.prefs.classic||Array.isArray(d.prefs.classic)||typeof d.prefs.classic!=='object'||!Array.isArray(d.prefs.review)))throw Error('Incomplete unified backup')
 const ids=new Set()
 for(const k of Object.keys(empty()).slice(1,-1)){
 if(!Array.isArray(d[k]))throw Error('Missing '+k)
 for(const x of d[k]){
 if(!x||!Object.hasOwn(x,'id')||!/^[a-z0-9-]{1,60}$/i.test(x.id)||typeof x.id!=='string'||ids.has(x.id)||typeof x.name!=='string'||!x.name.trim())throw Error('Invalid record in '+k)
 ids.add(x.id)
 if(x.last&&!/^\d{4}$/.test(x.last))throw Error('Only the last four digits may be stored')
 if(k==='loans'&&(!Number.isSafeInteger(x.extra)||x.extra<0))throw Error('Invalid prepayment')
 if((k==='goals'||k==='policies'&&x.date!=='')&&(typeof x.date!=='string'||!validDate(x.date)))throw Error('Invalid target date')
 if(k==='accounts'&&(!Number.isInteger(x.day)||x.day<0||x.day>31))throw Error('Invalid card due date')
 if(k==='rules'&&typeof x.category!=='string')throw Error('Missing rule category')
 if(x.loan&&(!d.loans.some(l=>l.id===x.loan)||!Number.isSafeInteger(x.part)||x.part<0||x.part>x.amount))throw Error('Invalid linked loan payment')
 for(const [key,v] of Object.entries(x))if(key==='__proto__'||typeof v!=='string'&&!Number.isFinite(v))throw Error('Invalid '+key)
 for(const key of ({accounts:['opening','limit'],entries:['amount'],bills:['amount','day'],loans:['principal','rate','emi'],assets:['value','basis'],goals:['target','saved'],budgets:['amount'],policies:['value']}[k]||[])){
 if(!Number.isFinite(x[key])||(key!=='rate'&&!Number.isSafeInteger(x[key]))||(key!=='opening'&&x[key]<0))throw Error('Invalid '+key)
 }
 if(['entries','bills'].includes(k)){
 if(!types.includes(x.type)||!x.amount||!d.accounts.some(a=>a.id===x.account)||typeof x.category!=='string')throw Error('Check type, amount and account')
 if(x.type==='Transfer'&&(!d.accounts.some(a=>a.id===x.to)||x.to===x.account))throw Error('Choose two different accounts')
 if(x.type!=='Transfer'&&x.to)throw Error('Unexpected destination')
 if(k==='entries'&&!validDate(x.date))throw Error('Invalid date')
 if(k==='bills'&&(!validDate(x.start+'-01')||x.day<1||x.day>31||x.end&&(!validDate(x.end+'-01')||x.end<x.start)))throw Error('Check recurring dates')
 }
 }
 }
 if(typeof validateExtra==="function")validateExtra(d)
 return d
}
function duplicate(a,b){return a.account===b.account&&((a.ref&&b.ref)?a.ref===b.ref:a.date===b.date&&a.amount===b.amount&&Math.sign(signed(a))===Math.sign(signed(b))&&String(a.name).trim().toLowerCase()===String(b.name).trim().toLowerCase())}

