const fs=require('fs'),assert=require('node:assert/strict')
const src=['model','views','merchants','imports','control','intelligence','wealth','recovery'].map(k=>fs.readFileSync(__dirname+'/../src/'+k+'.js','utf8')).join('\n;\n')
new Function('assert','const window={};let db;'+src+'\n;('+checks.toString()+')()')(assert)
function checks(){
 const bank={id:'bank',kind:'Bank',opening:150000,name:'Bank',day:0,limit:0}
 const card={id:'cc',kind:'Credit card',opening:0,name:'CC',day:10,statement:31,limit:500000,minimum:2500,payFrom:'bank'}
 const t={id:'food',account:'cc',amount:60000,date:'2028-02-12',name:'Cafe',category:'Food',type:'Expense',alloc:JSON.stringify([['Food',40000],['Drinks',20000]])}
 const p={...t,id:'pay',account:'bank',to:'cc',amount:20000,type:'Transfer',date:'2028-03-01',alloc:''}
 const refund={...t,id:'refund',amount:10000,type:'Refund',refundOf:'food',date:'2028-03-02',alloc:''}
 const newer={...t,id:'new',amount:8000,date:'2028-03-03',alloc:''}
 db=validate({...empty(),accounts:[bank,card],entries:[t,p,refund,newer]})
 assert.equal(totals(allocated(db.entries)).cost,58000)
 assert.equal(balance(card,db.entries),-38000)
 assert.throws(()=>validate({...db,entries:[{...t,amount:10}]}))
 assert.throws(()=>validate({...db,entries:[t,{...refund,amount:60001}]}))
 const cycle=cardCycle(card,db.entries,'2028-03-04')
 assert.deepEqual([cycle.open,cycle.close,cycle.deadline,cycle.remaining,cycle.charges,cycle.minimum],['2028-02-01','2028-02-29','2028-03-10',30000,8000,0])
 const first=forecastData(db,'2028-03-04')
 assert.equal(first.final,100000)
 const prior=JSON.stringify(db)
 const sim=forecastData(db,'2028-03-04',90,{date:'2028-03-07',once:120000,account:'bank'})
 assert.equal(sim.final,-20000)
 assert.equal(sim.short.get('bank'),'2028-03-10')
 assert.equal(JSON.stringify(db),prior)
 const future={...p,id:'future',date:'2028-03-06'}
 assert.equal(forecastData({...db,entries:[...db.entries,future]},'2028-03-04').final,first.final)
 const r=asStatement(bank,[{...p,name:'Cafe',type:'Expense'}],150000,130000,'2028-03-01','2028-03-31')
 assert.equal(r.difference,0);assert.equal(r.unmatched.length,0);assert.equal(r.lines[0].flag,'Matched')
 const next=structuredClone(db)
 next.entries=next.entries.slice(0,3);next.entries[1].name='Payment';captureChanges(db,next)
 const event=next.prefs.edits.past[0]
 applyEdits(next,event,false);assert.deepEqual(db.entries,next.entries)
 applyEdits(next,event,true);assert.equal(next.entries.length,3);assert.equal(next.entries[1].name,'Payment')
 assert(Math.abs(returnRate([{date:'2025-01-01',amount:-100},{date:'2026-01-01',amount:110}])-.1)<1e-8)
 assert.equal(returnRate([{date:'2025-01-01',amount:100}]),null)
 assert.equal(paymentFor(120000,0,12),10000)
 db.prefs.formats=[{account:'bank',date:'Posted',name:'Detail',amount:'INR',positive:'Expense',balance:'Closing'}]
 const item=fromSheet([['Posted','Detail','INR','Closing'],['1/2/2028','Tiffin','125.20','22.25']],'bank')[0]
 assert.deepEqual([item.type,item.amount,item.runningBalance],['Expense',12520,2225])
 console.log('PASS splits, double-credit rejection, leap cycle, payments, shortfalls, scenario isolation, reconciliation, history, XIRR, EMI and mapped imports')
}
