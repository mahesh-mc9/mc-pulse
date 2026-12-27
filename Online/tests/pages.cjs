// Run only in new Edge contexts. The seeded database lives in the disposable profile.
const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json')
const seed=require('./sample.cjs')()
const path=require('node:path'),assert=require('node:assert/strict')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage({offline:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{errors.push(d.message());d.dismiss()})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected HTTP request')})
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href)
 await ready()
 for(const fixture of ['empty','seeded']){
 if(fixture==='seeded'){
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 }
 for(const width of [1300,390]){
 await p.setViewportSize({width,height:850})
 const report=await p.evaluate(async()=>{
 const pages=[],issues=[]
 function check(key,selector){
 const node=document.querySelector(selector),text=node?.innerText?.trim()||''
 const broken=text.split('\n').filter(x=>/\b(NaN|undefined|Infinity|Invalid Date)\b/.test(x)).map(x=>x.slice(0,95))
 if(!text||broken.length)issues.push([key,broken.length?broken.slice(0,3):'blank'])
 const overflow=document.documentElement.scrollWidth-innerWidth
 if(overflow>1)issues.push([key,'overflow '+overflow])
 pages.push(key)
 }
 for(const [tab,field,options] of [
 ['home','period',['DAY','MONTH','YEAR','FY','L3','ALL']],
 ['trends','period',['YEAR','FY','ALL']],
 ['accounts','cardsSub',['accounts','loans','vault']],
 ['breakdown','mixSub',['spending','p2p']],
 ['transactions','period',['DAY','MONTH','YEAR','FY','L3','ALL']],
 ['planner','planSub',['payday','invest','carhome','goals','tools']]]){
 for(const option of options){
 if(option==='loans')FIN18.loanSub='emi'
 S.tab=tab
 if(field==='period')S.period=option
 else FIN18[field]=option
 render()
 check(tab+' '+option,'#app')
 if(option==='loans')for(const sub of ['secured','closed']){
 FIN18.loanSub=sub;render();check('loan '+sub,'#app')
 }
 }
 }
 for(const tab of ['Centre','Control','Forecast','Wealth','Recovery','Accounts','Overview','Merchants','Ledger','Insights','Planner','Settings','Desk']){
 openPulse(tab)
 check(tab,'#tool-body')
 }
 const names=[...document.querySelectorAll('.ed-head nav button')].map(b=>b.textContent)
 for(const label of names.slice(1)){
 const btn=[...document.querySelectorAll('.ed-head nav button')].find(b=>b.textContent===label)
 btn.click()
 await new Promise(requestAnimationFrame)
 check('desk '+label,'#tool-body')
 }
 S.tab='home';S.period='DAY';render()
 return {pages:pages.length,issues,names}
 })
 console.log(edition,fixture,width,report.pages,'views',JSON.stringify(report.issues))
 assert.deepEqual(report.names.includes('AI'),edition==='Online')
 errors.push(...report.issues)
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
