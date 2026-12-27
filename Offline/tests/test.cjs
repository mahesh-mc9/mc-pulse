const fs=require('fs'),assert=require('node:assert/strict')
const source=['model','imports','storage'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n')
const window={},addEventListener=()=>{}
eval(source+'\n;('+tests.toString()+')()')
async function tests(){
 const a={id:id(),name:'Savings',opening:100000,limit:0,day:0},b={...a,id:id(),opening:-20000,name:'Card'}
 db.accounts=[a,b]
 const t={id:id(),account:a.id,to:b.id,name:'Move',type:'Transfer',category:'Other',amount:10000,date:'2031-04-01'}
 db.entries.push(t);validate(db)
 assert.equal(balance(a,[t]),90000);assert.equal(balance(b,[t]),-10000);assert.equal(totals([t]).net,0)
 assert.throws(()=>validate({...db,accounts:[a]}))
 assert.equal(shift('2035-01',-1),'2034-12')
 assert.equal(due({day:31},'2028-02'),'2028-02-29')
 assert.equal(due({day:31},'2030-02'),'2030-02-28')
 assert.equal(validDate('2031-02-29'),false)
 const rows=parseRows(csv('Date,Description,Debit,Credit\n21/03/2030,"Cafe, Pune",100.10,\n21/03/2030,Taxi,100.20,\n22/03/2030,Pay,,"1,234.50"'))
 assert.equal(rows[2].amount,123450);assert.equal(rows[2].type,'Income')
 assert(!duplicate(rows[0],rows[1]));assert(duplicate(rows[0],rows[0]));assert(!duplicate(rows[0],{...rows[0],account:'other'}))
 assert(!duplicate({...rows[0],ref:'1'},{...rows[0],ref:'2'}))
 assert.equal(schedule({principal:100000,rate:0,emi:20000}).length,5)
 assert.equal(schedule({principal:100000,rate:12,emi:1000}),null)
 assert.equal(schedule({principal:100000,rate:12,emi:50000},10000).length,2)
 const data=await seal(db,'test passphrase')
 assert.deepEqual(await unpack(data,'test passphrase'),db)
 await assert.rejects(unpack(data,'bad password'))
 console.log('PASS balances, transfers, dates, validation, imports, duplicates, loan calculations and encrypted backup')
}
