const fs=require('node:fs'),path=require('node:path')
const finance=['model','control'].map(k=>fs.readFileSync(path.join(__dirname,'../src',k+'.js'),'utf8')).join('\n;\n')
module.exports=new Function(finance+'\nreturn ('+sampleData.toString()+')()')
function sampleData(){
 const d=empty()
 const names=['Harbour Salary','Harbour Savings','Atlas Travel','Atlas Rewards','Cedar Everyday','Pocket Wallet','Cash','Reserve Bank']
 d.accounts=names.map((name,i)=>({id:'demo-'+i,name,kind:['Bank','Bank','Credit card','Credit card','Bank','Wallet','Cash','Bank'][i],opening:[180000,72000,0,0,30000,3000,2200,95000][i]*100,limit:i===2?15000000:i===3?9000000:0,day:i===2?7:i===3?22:0,last:i===6?'':String(1001+i*937)}))
 const cats=['Groceries','Dining','Travel','Shopping','Health','Bills','Fuel','Entertainment']
 const shops=['Market Square','Cafe West','Metro Rail','Linen Studio','City Pharmacy','Fiber Home','North Fuel','Movie Club']
 const start=Date.parse(today()+'T00:00:00Z')
 for(let i=729;i>=0;i--){
 const date=new Date(start-i*86400000).toISOString().slice(0,10)
 const day=+date.slice(-2)
 function add(type,name,category,amount,a=0,to){
 d.entries.push({id:'row-'+d.entries.length,date,name,type,category,amount:Math.round(amount*100),account:'demo-'+a,to:to==null?'':'demo-'+to,note:'Sample',ref:'EX-'+d.entries.length})
 }
 if(day===1)add('Income','Monthly salary','Salary',125000)
 if(day===2)add('Expense','Apartment','Rent',22500)
 if(day===5)add('Investment','Index fund','Investments',12000)
 if(day===8)add('Loan payment','Vehicle EMI','Loan',8500)
 if(day===15)add('Income','Design project','Freelance',9600)
 if(day===20)add('Transfer','Reserve deposit','Savings',7500,0,7)
 if(i%23===0)add('Refund','AMAZON Refund','Shopping',349,3)
 if(i%17!==9)for(let j=0;j<4;j++){
 const index=(i*3+j*5+Math.floor(i/8))%8
 const payee=index===1?['UPI/SWIGGY/4502','Zomato','Swiggy Instamart','ZOMATO ONLINE'][i%4]:index===7?'Book My Show':index===3?'Amazon':shops[index]
 add('Expense',payee,cats[index],35+(i*71+j*133)%533+j*.21,(i+j)%7)
 }
 if(day===25)for(let a=1;a<=6;a++){
 const n=balance(d.accounts[a],d.entries)-d.accounts[a].opening
 if(n<0)add('Transfer','Monthly settlement','Transfer',-n/100,0,a)
 }
 }
 d.entries.reverse()
 d.budgets=cats.map((name,i)=>({id:'budget-'+i,name,category:name,amount:500000+i*55000}))
 d.goals=[{id:'trip',name:'Holiday',target:18000000,saved:7200000,date:new Date(start+180*86400000).toISOString().slice(0,10)}]
 d.assets=[{id:'index',name:'Index fund',kind:'Mutual funds',value:34480000,basis:28800000}]
 d.bills=[{id:'rent',name:'Apartment',type:'Expense',category:'Rent',amount:2250000,account:'demo-0',day:2,start:shift(month(),1),end:''},{id:'sip',name:'Monthly index fund',type:'Investment',category:'Investments',amount:1200000,account:'demo-0',day:28,start:month(),end:''},{id:'fiber',name:'Broadband renewal',type:'Expense',category:'Bills',amount:89900,account:'demo-1',day:29,start:month(),end:''}]
 for(const a of d.accounts.filter(x=>x.kind==='Credit card'))Object.assign(a,{statement:a.day===7?18:4,minimum:50000,payFrom:'demo-0',points:1420,waiver:18000000,renew:isoDay(today(),45),annual:99900})
 d.bills.push({id:'salary-forecast',name:'Salary',type:'Income',category:'Salary',amount:12500000,account:'demo-0',day:1,start:shift(month(),1),end:''})
 d.loans.push({id:'vehicle',name:'Car loan',principal:31000000,rate:8.2,emi:850000,extra:100000})
 d.policies.push({id:'health',name:'Family cover',coverType:'Health',date:isoDay(today(),24),value:100000000,premium:2100000,note:'Sample'})
 d.prefs.investLog=d.entries.filter(t=>t.type==='Investment').map(t=>({id:'sip-'+t.id,kind:'SIP',asset:'index',date:t.date,amount:t.amount}))
 d.assets[0].basis=sum(d.prefs.investLog,x=>x.amount)
 const purchase=d.entries.find(x=>x.type==='Expense'&&x.account==='demo-2')
 Object.assign(purchase,{term:6,apr:10,begin:month()})
 return validate(d)
}
