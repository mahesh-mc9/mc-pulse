const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {edition}=require('../project.json')
const read=k=>fs.readFileSync(path.join(__dirname,'..','src',k+'.js'),'utf8')
const source=['model','control','merchants','imports','recovery','vault','reports','insights','live',...(edition==='Online'?['sync']:[])].map(read).join('\n;\n')
const helpers='const window={},line=()=>"",money=String,accountName=String,ask=(title,body,save)=>save();let db;const PLAN={sipReturn:0},cashToday=()=>db.entries.filter(t=>t.date<=today()),mShort=String;function commit(change){change(db);validate(db)};'
new Function('assert',helpers+source+';return ('+tests.toString()+')()')(assert)
console.log('PASS',edition,'cross-file rollback, paired recovery, bill cycles, history, dated imports, workbook totals, 120-month payoff and projections')
function tests(){
 db=empty()
 db.accounts=['a','b'].map(id=>({id,name:id,kind:'Bank',opening:0,limit:0,day:0}))
 const row={date:'2026-04-01',category:'Food',name:'Purchase',amount:10000}
 const debit={...row,id:'t1',type:'Expense',batch:'A',account:'a'}
 const credit={...row,id:'t2',type:'Income',batch:'B',account:'b'}
 db.entries=[debit,credit]
 validate(db)
 matchTransfer(debit,credit)
 assert.deepEqual(db.accounts.map(a=>balance(a,db.entries)),[-10000,10000])
 for(const key of ['A','B']){
 const d=structuredClone(db)
 rollbackImport(d,key)
 assert.equal(d.entries.length,1)
 assert.equal(d.entries[0].batch,key==='A'?'B':'A')
 assert.equal(d.entries[0].type,key==='A'?'Income':'Expense')
 validate(d)
 }
 db.entries=[{...row,id:'e1',type:'Expense',account:'a',alloc:JSON.stringify([['Food',7000],['Travel',3000]])},{...row,id:'e2',type:'Refund',account:'a',refundOf:'e1',name:'Refund',amount:2500}]
 validate(db)
 assert.equal(merchantGroups(db.entries,new Map())[0].net,7500)
 const report=reportSheets(db,'2026-04-01','2027-03-31')
 assert.equal(report.Monthly.at(-1).at(-1),-75)
 assert.equal(report.Categories[1][1],45)
 assert.equal(report.Accounts[1].at(-1),-75)
 assert.equal(report.Entries[0].includes('Note'),false)
 const old=structuredClone(db)
 db.prefs.investLog=[{asset:'asset',amount:10000,date:'2026-04-01',kind:'Purchase'}]
 captureChanges(old,db)
 const event=db.prefs.edits.past[0]
 applyEdits(db,event,false)
 assert.deepEqual(db.prefs.investLog,[])
 applyEdits(db,event,true)
 assert.equal(db.prefs.investLog.length,1)
 const dup=structuredClone(db)
 dup.entries.forEach(t=>Object.assign(t,{bill:'b1',cycle:'2026-04'}))
 assert.throws(()=>protectCycles(db,dup),/already posted/)
 protectCycles(dup,dup)
 assert.equal(parseDate('31/12/99'),'')
 assert.equal(parseDate('31/12/99','DMY','19'),'1999-12-31')
 assert.equal(parseDate('03/04/2028','MDY'),'2028-03-04')
 assert.equal(parseDate('2028-02-29','MDY'),'2028-02-29')
 db=empty()
 db.loans=[{id:'l',principal:120000000,rate:0,emi:1000000,extra:0}]
 assert.equal(window.pulseSchedule(db.loans[0],0).length,120)
 assert.equal(window.pulseSchedule(db.loans[0],10000).length,60)
 const first=window.pulseProjection()[0]
 assert.equal(first.nw,-1200000)
 db.bills=[{start:shift(month(),1),day:1,id:'b1',type:'Loan payment',amount:1000000},{start:shift(month(),1),day:1,id:'b2',type:'Investment',amount:1000000}]
 assert.equal(window.pulseProjection()[0].nw,first.nw)
 if(typeof requireFullSync==='function'){
 assert.throws(()=>requireFullSync({...db,prefs:{archiveYear:2026}}),/full current/)
 assert.equal(requireFullSync(db),db)
 }
}
