const {chromium}=require(process.env.PW||'playwright-core'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),url=f=>require('node:url').pathToFileURL(path.resolve(__dirname,'..',f)).href
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pulse-check-'))
console.log(temp)
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:1300,height:920},offline:true})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,550))})
 p.on('dialog',d=>{if(d.type()==='confirm')d.accept();else{console.log(d.message());errors.push(d.message());d.dismiss()}})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 const click=name=>p.locator('#pulse-tools').getByRole('button',{name,exact:true}).first().click()
 const save=async()=>{await p.locator('dialog footer button').click();await p.locator('dialog').waitFor({state:'hidden'});await p.evaluate(()=>pulseSettled())}
 const pass=async()=>{for(const field of await p.locator('dialog input[type=password]').all())await field.fill('a-synthetic-test')}
 const read=key=>p.evaluate(async key=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 const data=await new Promise(res=>{const r=db.transaction('data').objectStore('data').get('current');r.onsuccess=()=>res(r.result)})
 db.close();return data
 },key)
 
 const pdf=await b.newPage({offline:true})
 await pdf.setContent('<body>2024-02-27 Train Ticket 120.00 DR</body>')
 const pdfFile={name:'statement.pdf',mimeType:'application/pdf',buffer:await pdf.pdf()}
 await pdf.close()
 const XLSX=require('../vendor/xlsx.js'),book=XLSX.utils.book_new()
 XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['Date','Description','Debit','Credit','Account'],['2024-02-25','Zomato',72,'','1001']]),'Data')
 const xlsxFile={name:'orders.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(XLSX.write(book,{type:'array',bookType:'xlsx'}))}
 const seed=require('./sample.cjs')()
 console.log('seed',seed.entries.length)
 {
 const name='Online',key='mc-pulse-online-v1'
 await p.goto(url('MC_Pulse_'+name+'.html'));await ready()
 assert.equal((await read(key)).entries.length,0)
 assert.equal(await p.locator('.ed-launch').count(),1)
 console.log(name,'empty, isolated')
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 await p.locator('.ed-launch').click()
 await p.locator('.ed-head').waitFor()
 assert.equal(await p.locator('.ed-head nav').getByText('AI',{exact:true}).count(),1)
 for(const width of [1300,390]){
 await p.setViewportSize({width,height:920})
 for(const tab of ['Overview','Import','Plan','Calendar','Search','Safety','AI']){
 await click(tab)
 if(tab==='Calendar'){await click('Projected');await p.locator('[data-cal]').first().click();await click('Close')}
 if(tab==='Search')for(const q of ['Expenses above 5000','Highest spending month','Compare January and February','Total interest paid','Refunds pending'])await click(q)
 if(tab==='Safety'){await click('Scan ledger');await p.locator('#tool-body').getByText('Repeated IDs').waitFor()}
 const gap=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
 assert.ok(gap<2,tab+" page overflow "+gap);if(gap>1)console.log(name,width,tab,'overflow',gap)
 if(process.env.PREVIEW){await p.waitForTimeout(220);await p.screenshot({path:path.join(temp,tab+width+'.png')})}
 assert.equal(errors.length,0)
 }
 }
 console.log(name,'responsive tabs')
 await p.setViewportSize({width:1300,height:920})
 await click('Overview');await click('Profile');await p.fill('dialog [name=owner]','Test Owner');await save()
 await click('New rule');await p.fill('dialog [name=name]','Test shop');await p.fill('dialog [name=category]','Other');await save()
 await click('Plan');await click('Configure');await p.fill('dialog [name=essential]','Groceries');await save()
 await click('Lent or borrowed');await p.fill('dialog [name=name]','Test person');await p.fill('dialog [name=amount]','234');await save()
 await click('Import');await click('Review multiple files')
 const csv=i=>({name:'s'+i+'.csv',mimeType:'text/csv',buffer:Buffer.from('Date,Description,Debit,Credit,Account\n2024-02-29,Test shop,'+(20+i)+',,1001')})
 await p.locator('dialog input[type=file]').setInputFiles([csv(1),csv(2),pdfFile,xlsxFile].map(file=>{const dest=path.join(temp,file.name);fs.writeFileSync(dest,file.buffer);return dest}))
 await click('Preview');await p.fill('dialog [name=cat0]','Learned category');await p.check('dialog [name=learn]');await save()
 const check=await read(key)
 assert.equal(check.entries.length,seed.entries.length+4)
 assert.equal(check.entries.at(-1).category,'Food delivery')
 assert.equal(check.entries.at(-2).amount,12000)
 assert.equal(check.prefs.learned[0].category,'Learned category')
 assert.equal(check.prefs.profiles[0].owner,'Test Owner')
 console.log(name,'account, rules, planning, multi-file import')

 {
 await click('AI')
 await p.evaluate(()=>{window.requests=[];window.fetch=async(url,opts)=>{
 requests.push({url,body:opts.body})
 return {ok:true,json:async()=>url.includes('11434')?{message:{content:'<img src=x> Hello'}}:{choices:[{message:{content:'Other reply'}}]}}
 }})
 await p.fill('#ed-ai [name=model]','fake')
 for(const index of [0,1,2]){
 await p.selectOption('#ed-ai [name=gateway]',{index})
 if(index===2)await p.fill('#ed-ai [name=endpoint]','https://example.invalid/test')
 await p.selectOption('#ed-ai [name=scope]',{index})
 await click('Preview request')
 const preview=await p.locator('dialog pre').textContent()
 assert.doesNotMatch(preview,/Test Owner|Test shop|Harbour/)
 assert.equal(await p.evaluate(()=>requests.length),index)
 await click('Send once')
 await p.locator('#ed-answer').getByText(/AI draft/).waitFor()
 assert.equal(await p.evaluate(()=>requests.at(-1).body),preview)
 assert.equal(await p.locator('#ed-answer img').count(),0)
 }
 console.log('AI mocked preview and response, no external traffic')
 }
 await click('Safety');await click('Review backup')
 await p.locator('dialog input[type=file]').setInputFiles({name:'seed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(seed))})
 await click('Check file')
 await p.locator('dialog').getByText('0 / 0 / 4',{exact:true}).waitFor()
 await click('Close')
 await click('Portable HTML');await pass()
 const dl=p.waitForEvent('download')
 await save()
 const file=path.join(temp,name+'.html')
 await (await dl).saveAs(file)
 const exported=fs.readFileSync(file,'utf8')
 assert.ok(!exported.includes('Test Owner'))
 assert.ok(exported.includes('Copyright (c) 2026 Mahesh'))
 assert.ok(exported.includes('Copyright (C) 2012-present   SheetJS LLC'))
 assert.equal((exported.match(/<details data-notice=/g)||[]).length,7)
 await p.goto(url(file));await pass();await save();await ready()
 await p.locator('.ed-launch').click()
 await p.locator('.ed-head').getByText(/PORTABLE COPY/).waitFor()
 assert.equal(await p.evaluate(()=>pulseData.rows.length),check.entries.length)
 assert.equal(errors.length,0)
 console.log('PASS',name,'portable encrypted roundtrip')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
