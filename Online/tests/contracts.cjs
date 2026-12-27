const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const source=['model','control','merchants','imports','cards','recovery','vault','inbox','review'].map(file=>fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8')).join('\n;\n')
new Function('assert','const window={};let db;'+source+'\n;return ('+cases.toString()+')()')(assert).catch(e=>{console.error(e);process.exitCode=1})
async function cases(){
 const a={id:'bank',kind:'Bank',name:'Bank',opening:100000,limit:0,day:0}
 const row={id:'entry',date:'2026-01-10',type:'Expense',category:'Food',name:'Swiggy',amount:3500,account:a.id}
 const before=validate({...empty(),accounts:[a],entries:[row]})
 const after=structuredClone(before)
 after.entries.push({...row,id:'second',name:'Updated',amount:7000})
 after.prefs.closedMonths=['2026-01']
 const patch=deltaFor(before,after)
 assert.deepEqual(advance(before,patch),after)
 assert.deepEqual(advance(after,deltaFor(after,before)),before)
 assert.throws(()=>guardMonths(after,before),/Reopen/)
 const modified=structuredClone(after);modified.entries.reverse()
 assert.deepEqual(advance(after,deltaFor(after,modified)),modified)
 const rule={base:1,points:2,redeem:.5,exclude:'Fuel,Gift card',bonuses:'Swiggy | 5'}
 assert.equal(earned(rule,row).value,210)
 assert.equal(earned(rule,{...row,category:'Fuel'}).value,0)
 const input={name:'test.ocr.txt',text:async()=>'10/01/2026 Tea shop 210.00 DR\n2026-01-11 Refund 15.00 CR\nunknown'}
 const parsed=await statement(input,a.id)
 assert.equal(parsed.length,2)
 assert.equal(parsed[0].format,'OCR');assert.equal(parsed[0].amount,21000)
 assert.equal(parsed[1].type,'Income')
 const result=checkSequence([{runningBalance:110},{type:'Expense',amount:10,runningBalance:100},{type:'Income',amount:40,runningBalance:139}])
 assert.deepEqual([...result.bad],[2])
 const bank=bankRows([['Transaction Dt','Details','Debit Amt','Credit Amt'],['2026-01-09','Train','845','']])
 assert.equal(parseRows(bank)[0].amount,84500)
 console.log('PASS incremental replay, reorder, closed-month rejection, reward exclusions, OCR text, header and balance gap checks')
}