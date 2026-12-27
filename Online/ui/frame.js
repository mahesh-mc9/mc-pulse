// Single animation clock for scroll, highlights, fluid and counters.
const motionStats={frames:[],slow:0,mode:'auto',saving:false,visible:0}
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
 if(dt>26)motionStats.slow++
 if(motionStats.mode==='auto'&&samples.length>=16&&samples.slice(-16).filter(n=>n>26).length>=5){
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
function setSavings(on){
 motionStats.saving=on
 document.documentElement.classList.toggle('economy',on)
}
function tuneMotion(){
 motionStats.mode=db.prefs.motionMode||'auto'
 if(motionStats.mode!=='auto'){clearTimeout(qualityTimer);qualityTimer=0}
 const mode=motionStats.mode
 if(document.documentElement.dataset.motion!==mode)document.documentElement.dataset.motion=mode
 setSavings(mode==='quiet'||mode==='reduced'||(mode==='auto'&&motionStats.saving&&!!qualityTimer))
 document.documentElement.classList.toggle('dense',db.prefs.density==='Compact')
}
let refreshDay,priorHome,priorVersion=-1,finishTotals
const views=new Map()
addEventListener('resize',()=>views.clear())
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
 if(views.size>7)views.delete(views.keys().next().value)
 return stack
}
function clearFrames(){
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
 if(window.requestIdleCallback&&motionStats.mode!=='quiet'&&TXNS.length){
 const work=[navDelta,-navDelta].map(delta=>adjacent(key,delta))
 let pending,attempts=0
 const next=()=>requestIdleCallback(idle=>{
 if(token!==generation||document.hidden||locked||active||S.tab!=='home'||key!==dateKey()||signature!==scope||performance.now()-scrolled<180)return
 if(idle.timeRemaining()<5){if(++attempts<6)warmTimer=setTimeout(next,12);return}
 if(pending){remember(pending.date,prepareHome(()=>pending.html));pending=null}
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
 if(before.isEqualNode(after))return
 if(el.nodeName!==after.nodeName||el.nodeName!==before.nodeName){
 el.replaceWith(after.cloneNode(true));return
 }
 if(el.nodeType!==1){el.nodeValue=after.nodeValue;return}
 for(const a of before.attributes)if(!after.hasAttribute(a.name))el.removeAttribute(a.name)
 for(const a of after.attributes)if(a.value!==before.getAttribute(a.name))el.setAttribute(a.name,a.value)
 if(el.matches('.cf-group')){el.replaceChildren(...[...after.childNodes].map(n=>n.cloneNode(true)));return}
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
 if(j===i||el.matches('.kpi-grid')||el.querySelector('.flow-window')&&next.querySelector('.flow-window')){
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