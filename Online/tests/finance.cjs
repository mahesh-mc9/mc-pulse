const {chromium}=require(process.env.PW||'playwright-core'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve(__dirname,'../MC_Pulse_Online.html')).href
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1100,height:880},offline:true})
p.setDefaultTimeout(12000)
const errors=[]
p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
p.on('dialog',d=>{if(d.type()==='confirm')d.accept();else{console.log(d.message());errors.push(d.message());d.dismiss()}})
const wait=async()=>{await p.evaluate(()=>pulseSettled());await p.waitForTimeout(280)}
const click=async label=>p.locator('#pulse-tools').getByRole('button',{name:label,exact:true}).first().click()
const open=async tab=>{await p.evaluate(t=>openPulse(t),tab);await wait()}
const save=async()=>{await p.locator('dialog footer button').click();await p.locator('dialog').waitFor({state:'hidden'});await wait()}
const file=async text=>p.locator('dialog input[type=file]').setInputFiles({name:'statement.csv',mimeType:'text/csv',buffer:Buffer.from(text)})
await p.goto(url);await p.waitForFunction(()=>window.pulseReady?.())
assert.equal(await p.locator('.cc-go').count(),1)
const date=await p.evaluate(async()=>{
 const date=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
 const db=await new Promise(res=>{const r=indexedDB.open('mc-pulse-online-v1');r.onsuccess=()=>res(r.result)})
 const d=await new Promise(res=>{const r=db.transaction('data').objectStore('data').get('current');r.onsuccess=()=>res(r.result)})
 d.accounts=['Bank','Credit card','Wallet'].map((kind,i)=>({id:'a'+i,kind,name:kind,opening:i?0:100000,limit:i===1?200000:0,day:10,statement:20}))
 d.entries=[['Expense','Cafe',0,10000],['Refund','Cafe',0,3000],['Expense','Cinema',1,25000],['Expense','Move',0,5000],['Income','Move',2,5000]].map(([type,name,i,amount],n)=>({type,name,date,id:'t'+n,account:'a'+i,amount,category:'Other'}))
 d.assets=[{id:'fund',name:'Fund',value:10000,basis:9000,category:'Index'}]
 d.policies=[{id:'life',name:'Health',value:1000000,date}]
 await new Promise((res,rej)=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(d,'current');tx.oncomplete=res;tx.onabort=rej})
 db.close()
 return date
})
await p.reload();await p.waitForFunction(()=>window.pulseReady?.()&&pulseData.rows.length===5)
const total=await p.evaluate(()=>pulseData.net)
await open('Control')
await click('Statement')
await file('Date,Description,Debit,Credit,Balance\n'+date+',Cafe,100,,900\n'+date+',Cafe,,30,930\n'+date+',Move,50,,880')
await click('Compare');await p.locator('dialog h2').filter({hasText:'Statement review'}).waitFor()
assert.match(await p.locator('dialog').innerText(),/Exceptions\s*0/)
await save()
await click('Check');await save()
assert.equal(await p.evaluate(()=>pulseData.net),total)
assert.equal(await p.evaluate(()=>pulseData.rows.length),4)
await open('Ledger')
await click('EMI');await save()
await click('Refund');await p.selectOption('dialog [name=link]','t1');await save()
await open('Control')
assert((await p.locator('#tool-body').innerText()).includes('Partially received'))
await open('Wealth')
await click('History');await p.fill('dialog [name=amount]','40');await save()
await click('Import prices');await file('Date,Name,Value\n'+date+',Fund,230');await click('Preview');await p.locator('dialog h2').filter({hasText:'Review Portfolio'}).waitFor();await save()
assert((await p.locator('#tool-body').innerText()).includes('₹230'))
await open('Merchants');await p.locator('[data-shop=cafe]').click();await click('Compare & alert')
await p.selectOption('dialog [name=other]','cinema');await p.fill('dialog [name=limit]','1');await save()
await open('Centre')
assert.match(await p.locator('#tool-body').innerText(),/above limit/)
await open('Ledger');await click('Import');await file('Date,Description,Debit\n'+date+',Test batch,10')
await click('Preview');await click('Import selected');await wait()
await open('Recovery');await click('Roll back');await wait()
assert.equal(await p.evaluate(()=>pulseData.net),total)
await click('Details');await click('Recover');await wait()
assert.equal(await p.evaluate(()=>pulseData.net),total-10)
assert.deepEqual(errors,[])
console.log('PASS personal file: statement + running balance, transfers, EMI, partial refund, insurance, valuation, merchant comparison and alert, batch rollback and recovery')
}finally{await b.close()}
})()
