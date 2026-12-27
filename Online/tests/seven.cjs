const {chromium}=require(process.env.PW||'playwright-core'),assert=require('node:assert/strict')
const path=require('node:path'),{edition,output}=require('../project.json')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:900}})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,500))})
 p.on('dialog',d=>{if(d.type()==='confirm')d.accept();else{errors.push(d.message());console.error(d.message());d.dismiss()}})
 const click=name=>p.locator('#pulse-tools').getByRole('button',{name,exact:true}).first().click()
 const tab=name=>p.locator('.ed-head nav').getByRole('button',{name,exact:true}).click()
 const save=async()=>{await p.locator('dialog footer button').click();await p.locator('dialog').waitFor({state:'hidden'});await p.evaluate(()=>pulseSettled())}
 const fill=(name,v)=>p.fill('dialog [name='+name+']',String(v))
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href);await ready()
 const seed=require('./sample.cjs')()
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready();await p.waitForTimeout(850)
 const frames=await p.evaluate(async()=>{
 const original=document.querySelector('.pulse-hero'),times=[]
 for(const n of [-1,1,-1,1]){
 const start=performance.now()
 shiftDay(n)
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 times.push(Math.round(performance.now()-start))
 await new Promise(r=>setTimeout(r,180))
 }
 return [times,original.isConnected,document.querySelectorAll('.cc-launch').length]
 })
 console.log(edition,'Date changes ms, hero retained, command bars',frames)
 assert.equal(frames[1],true);assert.equal(frames[2],1)
 await p.keyboard.press('Control+k');await click('Command Centre')
 await p.evaluate(()=>openPulse('Desk'))
 for(const width of [1280,390]){
 await p.setViewportSize({width,height:900})
 for(const section of ['Personal','Review','Display','Cards','Import','Safety']){
 await tab(section)
 if(process.env.PREVIEW&&section==='Review'){await p.waitForTimeout(400);await p.screenshot({path:path.join(require('node:os').tmpdir(),'pulse-rev-'+edition+width+'.png')})}
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,section+' width')
 }
 }
 await p.setViewportSize({width:1280,height:900})
 await tab('Review');await click('Assumptions')
 await fill('needs',10000);await fill('payday',15);await save()
 await click('Test purchase');await fill('cost',1000);await click('Calculate');await click('Close')
 await click('Lock month');await p.evaluate(()=>pulseSettled());await click('Reopen month');await p.evaluate(()=>pulseSettled())
 await tab('Cards');await click('Reward terms');await fill('base',1);await fill('bonuses','Swiggy | 5');await save()
 await click('Compare purchase');await fill('name','Swiggy');await fill('amount',2000);await save()
 assert.match(await p.locator('#tool-body').innerText(),/Swiggy\s*· 5%/)
 await click('Review card');await fill('amount',55);await save()
 await tab('Personal');await click('Split bill');await fill('names','A,B');await fill('total',900);await fill('reason','Dinner');await save()
 await click('Add document');await fill('name','Income statement');await save()
 await tab('Display');await click('Display options');await p.selectOption('dialog [name=density]','Compact');await save()
 await click('Arrange dashboard');await save()
 await tab('Safety');await click('Switch');await p.evaluate(()=>pulseSettled())
 await tab('Personal');await click('Add document');await fill('name','Journal test');await save()
 await p.reload();await ready();await p.evaluate(()=>openPulse('Desk'));await tab('Personal')
 assert.match(await p.locator('#tool-body').innerText(),/Journal test/)
 await tab('Safety');await click('Restore points');await click('Close')
 await click('Switch');await p.evaluate(()=>pulseSettled())
 await p.evaluate(()=>openPulse('Ledger'))
 await p.locator('.filters select').first().selectOption('All')
 await p.locator('.windowed-ledger').waitFor()
 assert.ok(await p.locator('.windowed-ledger button').count()<=22)
 console.log('PASS cash, locks, rewards, household, display, incremental reload, recovery and virtual ledger')
 if(edition==='Online')await serviceTest(p,click,tab)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
async function serviceTest(p,click,tab){
 await p.evaluate(()=>{openPulse('Desk');window.fetch=async url=>({ok:true,json:async()=>String(url).includes('tags')?{models:[{name:'fake-model'}]}:{symbol:'USD',price:82,currency:'INR',date:'2025-01-01'}})})
 await tab('AI');await click('Check connection & list models');await click('Check now')
 await p.locator('#model-status').getByText(/Reachable/).waitFor()
 await click('Rates & valuations')
 await p.fill('dialog [name=url]','https://example.invalid/quote')
 await p.fill('dialog [name=symbol]','USD')
 await click('Preview');await click('Fetch quote');await p.locator('dialog').getByText('Review quote').waitFor()
 await click('Close')
 await p.evaluate(()=>{window.fetch=async()=>{throw Error('unreachable')}})
 await click('Preview request');await click('Send once')
 await p.locator('#ed-answer').getByText(/Service unavailable/).waitFor()
 console.log('PASS mocked discovery, quote and fallback')
}