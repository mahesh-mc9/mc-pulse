const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json'),seed=require('./sample.cjs')()
const path=require('node:path'),assert=require('node:assert/strict')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1300,height:850}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>{errors.push(d.message());d.dismiss()})
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href)
 await ready()
 if(process.env.AUDIT)console.log(await p.evaluate(()=>{
 const out=[]
 for(const tab of ['home','accounts','planner','transactions','breakdown','trends']){
 S.tab=tab;render()
 const k=({accounts:'cardsSub',planner:'planSub',breakdown:'mixSub'})[tab]
 const sub=[...document.querySelectorAll('#app .subtab-btn:not([data-tool])')].map(n=>n.getAttribute('onclick')?.match(/Sub\('([^']+)/)?.[1]).filter(Boolean)
 for(const section of sub.length?sub:['']){
 if(k&&section){FIN18[k]=section;render()}
 const lines=document.getElementById('app').innerText.split('\n').filter(x=>/₹[1-9]|demo|sample|employer|202[456]|^\d+ txn/i.test(x))
 out.push([tab,section,lines.slice(0,19).join(' / ').slice(0,400)])
 }
 }
 return JSON.stringify(out)
 }))
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 await p.waitForTimeout(1200)
 const measures=await p.evaluate(async profile=>{
 const trace=[],costs={}
 if(profile)for(const key of ['renderHome','pulseMarkup','paintDashboard','bindPulseTabs','bindTips','bindInteractiveCharts','bindMobileSwipe','syncSlidingPills']){
 const original=window[key]
 if(original)window[key]=function(...args){
 const t=performance.now()
 try{return original.apply(this,args)}finally{(costs[key]??=[]).push(+(performance.now()-t).toFixed(1))}
 }
 }
 if(profile&&PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
 new PerformanceObserver(list=>{for(const e of list.getEntries())trace.push([Math.round(e.duration),Math.round(e.startTime),Math.round(e.renderStart-e.startTime),e.scripts.map(s=>s.sourceFunctionName+' '+Math.round(s.duration))])}).observe({type:'long-animation-frame'})
 }
 const tick=()=>new Promise(requestAnimationFrame)
 const summarize=ns=>{
 const a=ns.slice().sort((a,b)=>a-b),pct=p=>+a[Math.ceil(a.length*p)-1].toFixed(1)
 return {n:a.length,p50:pct(.5),p95:pct(.95),max:pct(1),over50:a.filter(x=>x>50).length}
 }
 const original=document.querySelector('.pulse-hero'),orb=original.querySelector('svg.lq-orb-svg')
 const work=[],paint=[],first=[],scroll=[]
 for(let n=0;n<16;n++){
 await tick()
 const t=performance.now()
 shiftDay(n<8?-1:1)
 work.push(performance.now()-t)
 await tick();first.push(performance.now()-t);await tick()
 paint.push(performance.now()-t)
 await new Promise(r=>setTimeout(r,95))
 }
 await new Promise(r=>setTimeout(r,800))
 const max=Math.min(1800,document.documentElement.scrollHeight-innerHeight)
 for(let i=0;i<3;i++){
 const start=await tick()
 let last=start
 while(last-start<2400){
 const now=await tick()
 if(profile&&now-last>45)trace.push(['scroll',Math.round(last),Math.round(now-last),Math.round(scrollY),document.documentElement.className])
 scroll.push(now-last);last=now
 window.scrollTo(0,max*(1-Math.cos((now-start)*Math.PI/1200))/2)
 }
 scrollTo(0,0)
 }
 return {costs,trace:trace.slice(-20),records:pulseData.rows.length,hero:original.isConnected,orb:orb?.isConnected,work:summarize(work),nextCallback:summarize(first),twoCallbacks:summarize(paint),scroll:summarize(scroll)}
 },!!process.env.PROFILE)
 console.log(edition,JSON.stringify(measures),errors)
 assert.ok(measures.hero&&measures.orb)
 assert.equal(measures.records,seed.entries.length)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})