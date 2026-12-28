const {chromium}=require(process.env.PW||'playwright-core')
const {edition,output}=require('../project.json')
const seed=require('./sample.cjs')(),assert=require('node:assert/strict')
const key=edition==='Online'?'mc-pulse-online-v1':'mc-pulse-2'
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 for(const width of [360,390]){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2,offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(width===360)await p.addInitScript(()=>{
 Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2})
 Object.defineProperty(window,'ScrollTimeline',{value:undefined})
 })
 const ready=()=>p.waitForFunction(()=>window.pulseReady?.())
 await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..',output)).href)
 await ready()
 await p.evaluate(async({key,seed})=>{
 const db=await new Promise(res=>{const r=indexedDB.open(key);r.onsuccess=()=>res(r.result)})
 await new Promise(res=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(seed,'current');tx.oncomplete=res})
 db.close()
 },{key,seed})
 await p.reload();await ready()
 const finish=()=>p.waitForFunction(()=>document.documentElement.style.getPropertyValue('--mc-finish').startsWith('linear-gradient')&&getComputedStyle(document.querySelector('.card.kpi')).backgroundImage.split('linear-gradient').length===2,null,{timeout:5000})
 await finish()
 const read=()=>p.evaluate(()=>[...document.querySelectorAll('.flow-window .cf-group')].map(g=>[g.dataset.day,g.dataset.in,g.dataset.out,g.getAttribute('aria-pressed'),g.innerHTML.replace(/\s+/g,' ')]))
 const before=await read()
 assert.ok(before.length>=7)
 const rail=await p.locator('.flow-window .cf-group rect').first().elementHandle()
 await p.locator('.flow-window .cf-group').nth(2).tap()
 assert.equal(await p.locator('.flow-window .cf-group[aria-pressed=true]').getAttribute('data-day'),before[2][0])
 await p.evaluate(()=>{scrollTo(0,0);shiftDay(-1)})
 assert.ok(await rail.evaluate(el=>el.isConnected))
 await p.waitForTimeout(400)
 await p.evaluate(()=>shiftDay(1))
 assert.deepEqual(await read(),before)
 const theme=()=>p.evaluate(()=>document.documentElement.style.getPropertyValue('--mc-finish'))
 const tile=await theme()
 await p.tap('#theme-btn')
 await p.waitForFunction(old=>{const v=document.documentElement.style.getPropertyValue('--mc-finish');return v&&v!==old},tile,{timeout:5000})
 await finish()
 const stats=await p.evaluate(async()=>{
 const tick=()=>new Promise(requestAnimationFrame)
 const gaps=[]
 let start=await tick(),last=start
 while(last-start<2500){
 const t=await tick()
 scrollTo(0,810*(1-Math.cos((t-start)*Math.PI/1250)))
 gaps.push(t-last);last=t
 }
 gaps.sort((a,b)=>a-b)
 return {p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1),over50:gaps.filter(x=>x>50).length,overflow:document.documentElement.scrollWidth-innerWidth}
 })
 assert.equal(stats.overflow,0)
 const tracks=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.id==='mc-scroll').length)
 if(width===360)assert.equal(await tracks(),0)
 else if(await p.evaluate(()=>!!window.ScrollTimeline&&CSS.supports('animation-timeline:scroll()')))assert.ok(await tracks()>0)
 await p.evaluate(()=>document.querySelector('.flow-window').scrollIntoView({block:'center'}))
 await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.flow-window').closest('.card')).opacity)>.95)
 for(let pass=0;pass<3;pass++){
 await p.evaluate(dir=>scrollBy(0,dir*75),pass%2?-1:1)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.querySelector('.pulse-motion,.pulse-native'),null,{polling:50,timeout:5000})
 assert.equal(await tracks(),0)
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.waitForFunction(()=>document.querySelector('.pulse-motion'))
 }
 await p.evaluate(()=>openPulse('Desk'))
 await p.waitForFunction(()=>!document.querySelector('.pulse-native'))
 assert.equal(await tracks(),0)
 assert.deepEqual(errors,[])
 console.log('PASS',edition,width,'touch, chart round trip, palette cache, scroll',stats)
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
