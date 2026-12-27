const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json'),seed=require('./sample.cjs')()
const path=require('node:path'),assert=require('node:assert/strict')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1340,height:950}})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)})
 p.on('dialog',d=>{errors.push(d.message());d.dismiss()})
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 const click=name=>p.locator('#pulse-tools').getByRole('button',{name,exact:true}).first().click()
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href)
 await ready()
 const audit=await p.evaluate(()=>{
 const suspect=[]
 for(const tab of ['home','accounts','planner','transactions','breakdown','trends']){
 S.tab=tab;render()
 const k=({accounts:'cardsSub',planner:'planSub',breakdown:'mixSub'})[tab]
 const sub=[...document.querySelectorAll('#app .subtab-btn:not([data-tool])')].map(n=>n.getAttribute('onclick')?.match(/Sub\('([^']+)/)?.[1]).filter(Boolean)
 for(const section of sub.length?sub:['']){
 if(k&&section){FIN18[k]=section;render()}
 const lines=document.getElementById('app').innerText.split('\n').filter(x=>/\bNaN|undefined|Infinity|demo|sample|ICICI|Bank PDFs cover|Comfortable|Ready to deploy|LoanA|Bajaj/i.test(x))
 if(lines.length)suspect.push([tab,section,lines])
 }
 }
 S.tab='home';render()
 return [TXNS.length,pulseData.accounts.length,suspect]
 })
 assert.deepEqual(audit,[0,0,[]])
 await p.getByRole('button',{name:'Add an account',exact:true}).click()
 await p.locator('dialog input[name=name]').waitFor()
 await p.reload();await ready()
 await p.getByRole('button',{name:'Import a statement',exact:true}).click()
 await p.getByRole('heading',{name:'Statement review'}).waitFor()
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 await p.waitForFunction(()=>dayStatsCache.has(S.day.slice(0,7)+'true'))
 if(process.env.PREVIEW){
 for(const width of [1340,390]){
 await p.setViewportSize({width,height:width===390?850:950})
 await p.waitForTimeout(750)
 await p.screenshot({path:path.resolve(process.env.PREVIEW,edition+width+'.png')})
 }
 await p.setViewportSize({width:1340,height:950})
 }
 const issues=await p.evaluate(async()=>{
 const issues=[]
 for(const [key,rows] of [...monthlyIndex,...dailyIndex]){
 for(const flag of [true,false])if(JSON.stringify(dayFlow(rows,flag))!==JSON.stringify(dayStatsCache.get(key+flag)))issues.push(key)
 }
 const orb=document.querySelector('.pulse-fluid'),chart=document.querySelector('.flow-window svg')
 for(const step of [-1,-1,1,1,-2,2]){
 inspectFlow(document.querySelectorAll('.cf-group')[2])
 shiftDay(step)
 await new Promise(requestAnimationFrame)
 const selected=document.querySelectorAll('.cf-group[aria-pressed=true]')
 if(!chart.isConnected||!orb.isConnected||selected.length!==1||selected[0].dataset.day!==S.day||document.querySelector('.flow-open').dataset.day!==S.day)issues.push('wrong selection '+S.day)
 }
 await new Promise(r=>setTimeout(r,800))
 const vals=dayFlow(dailyIndex.get(S.day)||[])
 if(document.querySelector('.ph-num').textContent.trim()!==inr(vals.spend+vals.emi+vals.inv,2))issues.push('amount')
 setMonth(S.day.slice(0,7));shiftMonth(-1);shiftMonth(1)
 return issues.slice(0,8)
 })
 assert.deepEqual(issues,[])
 await p.evaluate(()=>openPulse('Desk'))
 await click('Display')
 await click('Run performance test')
 await p.waitForFunction(()=>document.querySelector('#test-timing')?.textContent.includes('p95'))
 assert.match(await p.locator('#test-stress').innerText(),/365 groups/)
 await click('Close')
 for(const mode of ['full','quiet','balanced','reduced','auto']){
 await click('Display options')
 await p.selectOption('dialog [name=motionMode]',mode)
 await p.locator('dialog footer button').click()
 await p.waitForFunction(m=>document.documentElement.dataset.motion===m,mode)
 }
 await p.reload();await ready()
 assert.equal(await p.evaluate(()=>TXNS.length),seed.entries.length)
 assert.deepEqual(errors,[])
 console.log('PASS',edition,'empty profile, onboarding, worker parity, inspected dates, monthly navigation, all motion settings, frame test and persistence')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
