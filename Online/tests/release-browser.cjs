const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json')
const path=require('node:path'),assert=require('node:assert/strict'),X=require('../vendor/xlsx.js')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1360,height:900},reducedMotion:'reduce'})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{errors.push(d.message());d.dismiss()})
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 const settle=async()=>{await p.evaluate(()=>pulseSettled());await p.waitForTimeout(100)}
 const click=s=>p.getByRole('button',{name:s,exact:true}).first().click()
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href)
 await ready()
 for(const look of ['Graphite','Aurora','Crystal']){
 await click(look);await settle()
 for(let j=0;j<2;j++){
 const dark=await p.evaluate(()=>document.documentElement.classList.contains('dark'))
 assert.equal(await p.locator('html').getAttribute('data-look'),look)
 for(const width of [1360,680,390,320]){
 await p.setViewportSize({width,height:900})
 const sizes=await p.evaluate(()=>['add-btn','priv-btn','theme-btn'].map(id=>{
 const node=document.getElementById(id),a=node.getBoundingClientRect()
 return [Math.round(a.width),Math.round(a.height),Math.round(a.right),getComputedStyle(node).boxShadow!=='none']
 }))
 assert.ok(sizes.every(([w,h,end,raised])=>w>=32&&h>=32&&end<=width+1&&raised),JSON.stringify([look,width,sizes]))
 if(process.env.SHOTS&&[1360,390].includes(width))await p.locator('.topbar').screenshot({path:path.join(process.env.SHOTS,look+width+(dark?'dark':'light')+'.png')})
 }
 await p.setViewportSize({width:1360,height:900})
 await p.click('#theme-btn');await settle()
 assert.notEqual(await p.evaluate(()=>document.documentElement.classList.contains('dark')),dark)
 }
 }
 await p.keyboard.press('Control+Shift+H')
 await p.locator('.shield').waitFor()
 await click('Resume')
 const seed=require('./sample.cjs')()
 seed.prefs.assumptions={payday:17,years:25,needs:13500}
 seed.entries=[{id:'row1',name:'Test Cafe',date:'2026-05-05',account:seed.accounts[0].id,type:'Expense',amount:12345,category:'Food',note:'sensitive',ref:'12345'}]
 seed.loans=[{id:'loan1',name:'Long loan',principal:120000000,rate:0,emi:1000000,extra:0}]
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 assert.match(await p.evaluate(()=>prepaySimHTML()),/120 mo/)
 await p.evaluate(()=>{S.period='FY:2026';render();openPulse('Ledger')})
 assert.equal(await p.locator('.filters select').first().inputValue(),'Dashboard')
 assert.match(await p.locator('#results').innerText(),/Test Cafe/)
 await click('Accountant report')
 const [download]=await Promise.all([p.waitForEvent('download'),click('Download XLSX')])
 const result=X.read(require('node:fs').readFileSync(await download.path()),{type:'buffer'})
 assert.equal(result.SheetNames.length,6)
 assert.equal(result.Sheets.Entries.F2.v,123.45)
 assert.equal(result.Sheets.Entries.H1.v,'Origin')
 assert.equal(result.Sheets.Entries.I2,undefined)
 assert.doesNotMatch(JSON.stringify(result.Sheets.Entries),/sensitive/)
 await click('Import')
 const book=X.utils.book_new()
 X.utils.book_append_sheet(book,X.utils.aoa_to_sheet([['Cover']]),'Cover')
 X.utils.book_append_sheet(book,X.utils.aoa_to_sheet([['Date','Description','Debit'],['31/12/99','Archive purchase',10]]),'Entries')
 await p.locator('dialog input[type=file]').setInputFiles({name:'book.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(X.write(book,{type:'array',bookType:'xlsx'}))})
 await click('Preview')
 for(const label of ['Worksheet','Confirm century']){
 await p.locator('.pulse-pick h2').filter({hasText:label}).waitFor()
 await p.locator('.pulse-pick select').selectOption('1')
 await click('Use selection')
 }
 assert.equal(await p.locator('dialog input[name=d0]').inputValue(),'1999-12-31')
 await click('Close')
 await p.evaluate(()=>openPulse('Centre'))
 await click('Assumptions')
 await p.fill('dialog input[name=days]','180')
 await p.locator('dialog footer button').click();await settle()
 assert.deepEqual(await p.evaluate(async key=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 const current=await new Promise(res=>{const r=db.transaction('data').objectStore('data').get('current');r.onsuccess=()=>res(r.result)})
 db.close()
 return current.prefs.assumptions
 },key),seed.prefs.assumptions)
 await click('180-day outlook')
 assert.match(await p.locator('#tool-body').innerText(),/180-day forecast/)
 await p.evaluate(()=>openPulse('Settings'))
 await click('Licenses & privacy')
 const notices=p.locator('dialog .pulse-notices')
 assert.equal(await notices.locator('details').count(),7)
 for(const width of [1360,360]){
 await p.setViewportSize({width,height:850})
 for(const item of await notices.locator('details').all()){
 await item.locator('summary').click()
 assert.ok((await item.innerText()).length>200)
 assert.ok(await item.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await item.locator('summary').click()
 }
 }
 await click('Close')
 console.log('PASS',edition,'embedded license and policy viewer, desktop and phone')
 assert.deepEqual(errors,[])
 console.log('PASS',edition,'six appearances, header widths, shield, year drilldown, payoff, downloaded XLSX, worksheet, century and horizon')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})