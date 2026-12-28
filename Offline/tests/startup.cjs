const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json'),seed=require('./sample.cjs')()
const path=require('node:path'),assert=require('node:assert/strict')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 console.log(edition,b.version())

 for(const width of [360,390])for(let trial=1;trial<=3;trial++){
 const p=await b.newPage({offline:true,isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..',output)).href
 await p.goto(url)
 await p.waitForFunction(()=>window.pulseReady?.())
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload({waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.pulseReady?.())
 const result=await p.evaluate(async()=>{
 const traces=[]
 const observer=new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>50)traces.push([Math.round(e.startTime),Math.round(e.duration),Math.round(e.renderStart-e.startTime),e.scripts.map(s=>[s.sourceFunctionName,Math.round(s.duration)])])})
 if(PerformanceObserver.supportedEntryTypes.includes("long-animation-frame"))observer.observe({type:"long-animation-frame"})
 const start=performance.now(),intervals=[]
 let last=start
 for(let i=0;i<60;i++){
 scrollTo(0,(30-Math.abs(30-i))*16)
 await new Promise(requestAnimationFrame)
 const now=performance.now()
 intervals.push(now-last);last=now
 if(i===30&&scrollY<100)throw Error('Page did not scroll')
 }
 scrollTo(0,0)
 observer.disconnect()
 return {traces,ready:Math.round(start),firstTwo:Math.round(intervals[0]+intervals[1]),max:Math.round(Math.max(...intervals)),over50:intervals.filter(x=>x>50).length,overflow:document.documentElement.scrollWidth-innerWidth,records:pulseData.rows.length}
 })
 console.log(width,trial,JSON.stringify(result))
 assert.equal(result.records,seed.entries.length)
 assert.equal(result.overflow,0)
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
