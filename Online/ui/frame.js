// Single animation clock for scroll, highlights, fluid and counters.
const motionStats={frames:[],slow:0,mode:'auto',saving:false,visible:0}
// Sample the display clock without storing device details. Ignore hidden tabs,
// user pauses and the long tail when estimating the normal refresh interval.
let clockToken=0
function calibrateDisplay(){
 const token=++clockToken
 if(document.hidden||motionPreference.matches||motionStats.mode!=='auto')return
 let previous=0
 const intervals=[]
 function sample(t){
 if(token!==clockToken||document.hidden||motionStats.mode!=='auto'||motionPreference.matches)return
 if(previous)intervals.push(t-previous)
 previous=t
 if(intervals.length<24){requestAnimationFrame(sample);return}
 const valid=intervals.filter(v=>v>=4&&v<=40).sort((a,b)=>a-b)
 if(valid.length>=12)motionStats.interval=valid[Math.floor(valid.length*.2)]
 }
 requestAnimationFrame(sample)
}
document.addEventListener('visibilitychange',calibrateDisplay)
queueMicrotask(()=>motionPreference.addEventListener('change',calibrateDisplay))
let frameId=0,sequence=0,lastFrame=0,qualityTimer
const tasks=new Map()
function onFrame(fn){
 const token=++sequence
 tasks.set(token,fn)
 if(!frameId)frameId=requestAnimationFrame(runFrame)
 return token
}
function offFrame(token){tasks.delete(token)}
function runFrame(now){
 frameId=0
 const dt=lastFrame?now-lastFrame:0
 lastFrame=now
 if(dt>0&&dt<1000&&!document.hidden){
 const samples=motionStats.frames
 samples.push(dt)
 if(samples.length>180)samples.shift()
 const budget=Math.max(14,Math.min(42,(motionStats.interval||16.67)*1.56))
 if(dt>26)motionStats.slow++
 if(motionStats.mode==='auto'&&samples.length>=8&&!motionPreference.matches&&(samples.slice(-8).filter(n=>n>budget).length>=(constrained?3:5)||samples.slice(-5).filter(n=>n>Math.max(48,budget*1.65)).length>=2)){
 setSavings(true)
 clearTimeout(qualityTimer)
 qualityTimer=setTimeout(()=>{if(motionStats.mode==='auto')setSavings(false)},4000)
 }
 }
 const queue=[...tasks]
 for(const [key,fn] of queue)if(tasks.delete(key))try{fn(now)}catch(err){console.error(err)}
 if(!tasks.size)lastFrame=0
 if(tasks.size&&!frameId)frameId=requestAnimationFrame(runFrame)
}
// Reuse a single glass finish per palette. No bitmap uploads or ledger content.
const finishes=new Map()
const constrained=(navigator.deviceMemory>0&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4)
let paletteKey='',finishJob
function warmFinish(){
 const html=document.documentElement
 const key=[html.dataset.look,html.dataset.accent,html.classList.contains('dark'),html.classList.contains('pulse-soft')].join('/')
 if(key===paletteKey)return
 paletteKey=key
 if(finishJob)clearTimeout(finishJob)
 const apply=surface=>html.style.setProperty('--mc-finish',surface)
 if(finishes.has(key)){apply(finishes.get(key));return}
 html.style.removeProperty('--mc-finish')
 const prepare=()=>{
 if(key!==paletteKey||document.hidden)return
 if(performance.now()-scrolled<200){finishJob=setTimeout(prepare,250);return}
 try{
 const style=getComputedStyle(html),base=style.getPropertyValue('--base').trim(),pearl=style.getPropertyValue('--pearl').trim()
 if(!/^#[\da-f]{6}$/i.test(base)||!/^#[\da-f]{8}$/i.test(pearl))return
 // Composite the rim light into the first stop, once per palette. This leaves
 // one native gradient for the browser to rasterize at the exact card size.
 const rgba=pearl.slice(1).match(/../g).map(v=>parseInt(v,16))
 const shine=1/15,alpha=shine+(1-shine)*rgba[3]/255
 const tint=rgba.slice(0,3).map(v=>Math.round(v+(255-v)*shine/alpha))
 const high='rgba('+tint.join(',')+','+alpha.toFixed(4)+')'
 const surface='linear-gradient(164deg,'+high+','+pearl+' 40%,'+base+'db)'
 if(finishes.size>=6)finishes.delete(finishes.keys().next().value)
 finishes.set(key,surface);apply(surface)
 }catch{/* Keep the original layered CSS if colors are unavailable. */}
 }
 if(window.requestIdleCallback)requestIdleCallback(prepare)
 else finishJob=setTimeout(prepare,240)
}
new MutationObserver(warmFinish).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-look','data-accent']})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!finishes.has(paletteKey)){paletteKey='';warmFinish()}})
function setSavings(on){
 motionStats.saving=on
 document.documentElement.classList.toggle('economy',on)
}
function tuneMotion(){
 warmFinish()
 const beforeMode=motionStats.mode
 motionStats.mode=db.prefs.motionMode||'auto'
 if(beforeMode!==motionStats.mode||!clockToken)calibrateDisplay()
 if(motionStats.mode!=='auto'){clearTimeout(qualityTimer);qualityTimer=0}
 const mode=motionStats.mode
 if(document.documentElement.dataset.motion!==mode)document.documentElement.dataset.motion=mode
 setSavings(mode==='quiet'||mode==='reduced'||(mode==='auto'&&motionStats.saving&&!!qualityTimer))
 document.documentElement.classList.toggle('dense',db.prefs.density==='Compact')
}
let refreshDay,priorHome,priorVersion=-1,finishTotals
// Detached, ready-to-insert chart layers prepared between interactions.
const preparedCharts=new WeakMap()
// Identity pairs only. Neither side keeps evicted dates alive.
const changes=new WeakMap()
function diffAttributes(a,b){
 const edits=[]
 for(const attr of a.attributes)if(!b.hasAttribute(attr.name))edits.push([attr.name,null])
 for(const attr of b.attributes)if(a.getAttribute(attr.name)!==attr.value)edits.push([attr.name,attr.value])
 return edits
}
function planChart(a,b,idle){
 if(idle.timeRemaining()<1||!a||!b||a.nodeName!==b.nodeName||a.nodeType!==1)return
 const equal=a.isEqualNode(b)
 let pairs=changes.get(b)
 if(!pairs)changes.set(b,pairs=new WeakMap())
 pairs.set(a,{equal,edits:equal?null:diffAttributes(a,b)})
 if(equal||a.childNodes.length!==b.childNodes.length)return
 for(let i=0;i<a.childNodes.length&&idle.timeRemaining()>1;i++)planChart(a.childNodes[i],b.childNodes[i],idle)
}
function stageCharts(stack){
 for(const el of stack.querySelectorAll('.bento-main > .card')){
 if(el.querySelector('.flow-window'))continue
 preparedCharts.set(el,document.importNode(el,true))
 }
}
function fresh(el){
 const staged=preparedCharts.get(el)
 if(!staged)return el.cloneNode(true)
 preparedCharts.delete(el)
 return staged
}
const views=new Map()
addEventListener('resize',()=>{generation++;clearTimeout(warmTimer);views.clear()})
let scope='',warmTimer,navDelta=-1,generation=0,scrolled=-Infinity
addEventListener('scroll',()=>{scrolled=performance.now()},{passive:true})
function dateKey(){return S.period==='DAY'?S.day:S.month}
function adjacent(key,delta){
 if(key.length===10)return addDaysISO(key,delta)
 const date=new Date(key+'-01T00:00:00Z')
 date.setUTCMonth(date.getUTCMonth()+delta)
 return date.toISOString().slice(0,7)
}
function prepareHome(render){
 const stage=document.createElement('template')
 stage.innerHTML=render()
 return stage.content.firstElementChild
}
function remember(date,stack){
 views.delete(date);views.set(date,stack)
 if(views.size>(constrained?4:7))views.delete(views.keys().next().value)
 return stack
}
function clearFrames(){
 generation++
 clearTimeout(warmTimer);views.clear();scope='';priorHome=null
}
window.pulseMarkup=render=>{
 if(!['DAY','MONTH'].includes(S.period)){clearFrames();return render()}
 const key=dateKey(),prop=S.period==='DAY'?'day':'month'
 const signature=JSON.stringify([revision,today(),S.period,S.inclP2P,S.cfDays,document.documentElement.classList.contains("dark"),document.documentElement.classList.contains("privacy-on"),document.documentElement.dataset.accent])
 if(scope!==signature||priorHome?.date===key){views.clear();scope=signature}
 if(priorHome&&key!==priorHome.date)navDelta=key>priorHome.date?1:-1
 const stack=remember(key,views.get(key)||prepareHome(render))
 clearTimeout(warmTimer)
 // Speculation is synchronous inside an idle slice. No ledger or preference writes.
 const token=++generation
 if(motionStats.mode!=='quiet'&&TXNS.length){
 const work=(constrained?[navDelta]:[navDelta,-navDelta]).map(delta=>adjacent(key,delta))
 let pending,attempts=0
 // Browsers without idle callbacks get one short, input-aware slice at a time.
 const idleRun=window.requestIdleCallback?.bind(window)||((job)=>setTimeout(()=>{
 const deadline=performance.now()+7
 job({timeRemaining:()=>Math.max(0,deadline-performance.now())})
 },60))
 const next=()=>idleRun(idle=>{
 if(token!==generation||document.hidden||locked||active||S.tab!=='home'||key!==dateKey()||signature!==scope||performance.now()-scrolled<180)return
 if(navigator.scheduling?.isInputPending?.()||idle.timeRemaining()<5){if(++attempts<6)warmTimer=setTimeout(next,12);return}
 if(pending){
 const stack=remember(pending.date,prepareHome(()=>pending.html))
 if(idle.timeRemaining()>3){
 stageCharts(stack)
 planChart(priorHome?.stack.querySelector('.flow-window'),stack.querySelector('.flow-window'),idle)
 }
 pending=null
 }
 else{
 const date=work.shift()
 if(!views.has(date)){
 const old=S[prop]
 try{S[prop]=date;pending={date,html:render()}}finally{S[prop]=old}
 next();return
 }
 }
 if(work.length)warmTimer=setTimeout(next,90)
 })
 warmTimer=setTimeout(next,22)
 }
 return stack
}
// Compare detached snapshots so runtime classes, highlights and event listeners survive.
function patchPulse(el,before,after){
 const plan=changes.get(after)?.get(before)
 if(plan?.equal??before.isEqualNode(after))return
 if(el.nodeName!==after.nodeName||el.nodeName!==before.nodeName){
 el.replaceWith(after.cloneNode(true));return
 }
 if(el.nodeType!==1){el.nodeValue=after.nodeValue;return}
 for(const [name,value] of plan?.edits??diffAttributes(before,after)){
 if(value===null)el.removeAttribute(name)
 else el.setAttribute(name,value)
 }
 // Daily bars keep their rail, focus and event handlers. Patch only changed geometry.
 if(el.matches('.flow-window .cf-group')&&el.childNodes.length!==after.childNodes.length){
 const rail=el.firstElementChild
 if(rail&&after.firstElementChild&&before.firstElementChild){
 patchPulse(rail,before.firstElementChild,after.firstElementChild)
 while(rail.nextSibling)rail.nextSibling.remove()
 for(let n=after.firstElementChild.nextSibling;n;n=n.nextSibling)el.append(n.cloneNode(true))
 return
 }
 }
 // Donut listeners capture the displayed totals and must follow a new snapshot.
 if(after.parentElement?.classList.contains('bento-main')&&!after.querySelector('.flow-window')){
 el.replaceWith(fresh(after));return
 }
 if(el.matches('input,select')){el.value=after.value;return}
 const live=[...el.childNodes].filter(n=>!n.matches?.('.pulse-light,.pulse-tone'))
 const prev=before.childNodes,list=after.childNodes
 if(live.length!==prev.length||prev.length!==list.length){
 el.replaceChildren(...[...list].map(n=>n.cloneNode(true)));return
 }
 live.forEach((n,i)=>patchPulse(n,prev[i],list[i]))
}
window.paintDashboard=(host,markup,day)=>{
 window.pulsePatched=false
 const old=host.firstElementChild
 if(typeof markup==='string'){clearFrames();host.innerHTML=markup;return}
 const nodes=[...markup.children]
 if(day&&priorHome&&old===priorHome.host&&revision===priorVersion&&priorHome.date!==dateKey()&&priorHome.period===S.period){
 const last=[...priorHome.stack.children]
 const live=[...old.children].filter(n=>!n.matches('.cc-launch,.pulse-light,.custom-dock,.first-run'))
 const i=nodes.findIndex(n=>n.matches('.pulse-hero'))
 if(live.length===last.length&&i>=0&&live[i]?.matches('.pulse-hero')){
 finishTotals?.()
 // An inspected bar may differ from the active range end.
 const picked=old.querySelector('.flow-window .cf-group[aria-pressed=true]')
 window.pulsePatched=true
 if(picked&&picked.dataset.day!==priorHome.date)inspectFlow([...old.querySelectorAll('.flow-window .cf-group')].at(-1))
 nodes.forEach((next,j)=>{
 const el=live[j]
 if(!el){old.append(next.cloneNode(true));return}
 if(last[j].isEqualNode(next))return
 if(j===i||el.matches('.kpi-grid')||['alloc-card','split-grid','nudge-pill'].some(c=>el.classList.contains(c)&&next.classList.contains(c))||el.querySelector('.flow-window')&&next.querySelector('.flow-window')){
 patchPulse(el,last[j],next)
 }else el.replaceWith(next.cloneNode(true))
 })
 for(const el of live.slice(nodes.length))el.remove()
 priorHome={host:old,stack:markup,date:dateKey(),period:S.period}
 queueMicrotask(()=>refreshDay?.())
 return
 }
 }
 host.replaceChildren(markup.cloneNode(true))
 priorVersion=revision
 priorHome={host:host.firstElementChild,stack:markup,date:dateKey(),period:S.period}
}
let ledgerMemo
function ledgerIndex(){
 if(ledgerMemo?.entries===db.entries)return ledgerMemo
 const dates=new Map(),months=new Map(),accounts=new Map(),merchants=new Map()
 const append=(map,k,row)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(row)}
 for(const t of db.entries){
 append(dates,t.date,t);append(months,t.date.slice(0,7),t)
 append(accounts,t.account,t);if(t.to)append(accounts,t.to,t)
 append(merchants,merchantKey(t.name),t)
 }
 return ledgerMemo={entries:db.entries,dates,months,accounts,merchants}
}
let forecastMemo
function fastForecast(){
 const stamp=today()
 if(forecastMemo?.db!==db||forecastMemo.stamp!==stamp)forecastMemo={db,stamp,result:forecastData(db,stamp,30)}
 return forecastMemo.result
}