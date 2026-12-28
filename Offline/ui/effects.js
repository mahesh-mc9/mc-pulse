// The UI owns these effects. They never modify ledger records or stored values.
// Read the media query once, then only consume its change events. A synchronous
// .matches read during a scroll can consume the pending transition in Chromium.
const preferenceSource=matchMedia('(prefers-reduced-motion: reduce)')
const motionPreference=new EventTarget()
motionPreference.matches=preferenceSource.matches
preferenceSource.addEventListener('change',event=>{
 motionPreference.matches=event.matches
 motionPreference.dispatchEvent(new Event('change'))
})
const canMove=()=>!motionPreference.matches&&!document.hidden&&motionStats.mode!=='reduced'
const smoothOut='cubic-bezier(.19,.8,.23,1)'
const runningEffects=new Set()
function glide(node,frames,ms,delay=0,easing=smoothOut){
 if(!node?.animate||!canMove())return
 const animation=node.animate(frames,{duration:ms,delay,fill:'backwards',easing})
 runningEffects.add(animation)
 animation.onfinish=animation.oncancel=()=>runningEffects.delete(animation)
 return animation
}

// Only change the content plane. The fixed chrome and selection pill stay live.
let routeTransition,routeToken=0
window.pulseRoute=(to,change)=>{
 const token=++routeToken
 routeTransition?.skipTransition()
 const tabs=['home','trends','breakdown','accounts','transactions','planner']
 const step=tabs.indexOf(to)-tabs.indexOf(S.tab)
 if(motionStats.saving||!step||!canMove()||!document.startViewTransition||document.querySelector('dialog[open],.modal-bg.open'))return change()
 const html=document.documentElement
 html.dataset.pulseRoute=step>0?'next':'previous'
 let applied=false
 function update(){
 if(applied||token!==routeToken)return
 applied=true
 change()
 }
 try{
 const transition=routeTransition=document.startViewTransition(update)
 transition.ready.catch(()=>{})
 const finish=()=>{
 if(routeTransition===transition){delete html.dataset.pulseRoute;routeTransition=null}
 }
 transition.finished.then(finish,finish)
 }catch(e){delete html.dataset.pulseRoute;routeTransition=null;update()}
}

function installPolish(){
 const pointer=matchMedia('(hover:hover) and (pointer:fine)')
 const clamp=(n,low,high)=>Math.max(low,Math.min(high,n))
 const seen=new Map()
 let ticker=0,sloshFrame=0,lightFrame=0,pressed=null
 let liquid=null,level=104,lastY=scrollY,lastScroll=0,time=0
 let surface=0,speed=0,tilt=0,spin=0
 let currentView='',currentPlane='',currentPeriod=''
 const ink=document.createElement('i')
 ink.className='pulse-light';ink.ariaHidden='true'
 const lens=document.createElement('i');ink.append(lens)
 let lit=null,x=0,y=0
 function dim(){lit?.querySelector('.glass-current svg')?.style.removeProperty('translate');lit=null;ink.remove()}
 function drawLight(){
 lightFrame=0
 if(!lit?.isConnected||!canMove())return dim()
 const rect=lit.getBoundingClientRect()
 if(!rect.width||!rect.height)return
 const glass=lit.querySelector('.glass-current svg')
 if(glass)glass.style.translate=((x-rect.left)/rect.width-.5)*22+'px '+((y-rect.top)/rect.height-.5)*12+'px'
 if(ink.parentNode!==lit)lit.append(ink)
 lens.style.transform='translate3d('+(x-rect.left-155)+'px,'+(y-rect.top-155)+'px,0)'
 }
 document.addEventListener('pointermove',e=>{
 if(motionStats.mode==='balanced'||motionStats.saving||!pointer.matches||!canMove()||e.pointerType==='touch')return
 const target=e.target.closest('.pulse-hero,.card,.vc,.fin-tile,.pulse-row,.inst-bar')
 if(!target||!target.closest('#app,#pulse-tools'))return dim()
 if(target!==lit){dim();lit=target}
 x=e.clientX;y=e.clientY
 if(!lightFrame)lightFrame=onFrame(drawLight)
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',dim)
 const feedback='button:not([disabled]),.tx-row[onclick],.m-card[onclick],.hmap-cell[onclick],.ph-main[onclick]'
 let releaseAnimation,hold
 function press(el){
 if(!el||!canMove())return
 hold?.cancel();releaseAnimation?.cancel()
 pressed=el
 hold=glide(el,[{scale:1},{scale:el.matches('button')?.952:.988}],95)
 if(hold)hold.fill='forwards'
 }
 function release(bounce=true){
 if(!pressed)return
 const el=pressed
 pressed=null
 const amount=hold?.effect.getComputedTiming().progress??1
 hold?.cancel();hold=null
 if(!bounce||!el.isConnected||!canMove())return
 const strength=el.matches('button')?.05:.012
 const spring=Array.from({length:25},(_,i)=>{
 const t=i/24
 return {scale:i===24?1:1-strength*Math.max(.45,amount)*Math.exp(-6*t)*(Math.cos(10*t)+.6*Math.sin(10*t))}
 })
 releaseAnimation=glide(el,spring,385,0,'linear')
 }
 document.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)press(e.target.closest(feedback))},{passive:true})
 addEventListener('pointerup',()=>release(),{passive:true})
 addEventListener('pointercancel',()=>release(false),{passive:true})
 addEventListener('blur',()=>{dim();release(false)})
 document.addEventListener('keydown',e=>{
 if(!e.repeat&&(e.key==='Enter'||e.key===' '))press(e.target.closest('button'))
 })
 document.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')release()})
 // Two damped springs: vertical displacement and angular inertia. Integrate
 // by elapsed time with short substeps to keep the response stable at low FPS.
 function settle(now){
 sloshFrame=0
 if(!liquid?.isConnected||!liquid.closest('.in-frame')||!canMove())return resetWater()
 let dt=Math.min(.05,(now-time)/1000);time=now
 while(dt>0){
 const step=Math.min(dt,1/120)
 speed+=(-185*surface-17*speed)*step
 spin+=(-115*tilt-9.5*spin)*step
 surface+=speed*step;tilt+=spin*step;dt-=step
 }
 if(Math.abs(speed)+Math.abs(spin)+Math.abs(tilt)+Math.abs(surface)<.08)return resetWater()
 liquid.style.transform='translateY('+clamp(surface,-4,4).toFixed(2)+'px) rotate('+clamp(tilt,-9,9).toFixed(2)+'deg)'
 sloshFrame=onFrame(settle)
 }
 function resetWater(){
 offFrame(sloshFrame);sloshFrame=0
 if(liquid)liquid.style.removeProperty('transform')
 surface=speed=tilt=spin=0
 }
 function ripple(force){
 if(!canMove()||level>100||!liquid?.closest('.in-frame'))return
 speed=clamp(speed+force,-70,70)
 spin=clamp(spin+force*1.6,-125,125)
 if(!sloshFrame){time=performance.now();sloshFrame=onFrame(settle)}
 }
 addEventListener('scroll',()=>{
 const now=performance.now(),delta=scrollY-lastY,ms=Math.max(8,now-lastScroll)
 lastScroll=now;lastY=scrollY
 if(lit)dim()
 if(delta&&!routeTransition)ripple(clamp(delta*12/Math.min(32,ms),-28,28))
 },{passive:true})
 function stop(){
 routeTransition?.skipTransition()
 for(const a of runningEffects)a.cancel()
 dim();release(false);resetWater();finishNumbers()
 }
 motionPreference.addEventListener('change',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 document.getElementById('priv-btn').addEventListener('click',stop,true)

 // Animate the last actual displayed value to the new total, never a fictional
 // starting balance. Retain formatted target strings for exact final rounding.
 let numbers=[]
 function finishNumbers(){
 offFrame(ticker);ticker=0
 for(const item of numbers)if(item.el.isConnected)item.el.textContent=item.final
 numbers=[]
 }
 finishTotals=finishNumbers
 function count(now){
 if(!canMove()||document.documentElement.classList.contains('privacy-on'))return finishNumbers()
 numbers=numbers.filter(n=>{
 if(!n.el.isConnected)return false
 const t=clamp((now-n.start)/470,0,1)
 n.value=n.from+(n.to-n.from)*(1-(1-t)**4)
 const text=t===1?n.final:(n.value>=0&&n.final.startsWith('+')?'+':'')+inr(n.value,n.decimals)
 if(n.el.textContent!==text)n.el.textContent=text
 return t<1
 })
 ticker=numbers.length?onFrame(count):0
 }
 addEventListener('beforeprint',finishNumbers)
 document.addEventListener('copy',finishNumbers,true)
 function updateNumbers(container,key,enabled){
 const old=new Map(numbers.map(n=>[n.key,n.value]))
 finishNumbers()
 const start=performance.now()
 const fields=container.querySelectorAll('[data-count],.ph-num,.pulse-account .tab,.vc .tab,.hero .amount,.nw-box>.tab,.ph-inset-pill strong')
 fields.forEach((el,index)=>{
 const final=el.textContent.trim()
 if(!/^[+\-−]?₹[\d,]+(?:\.\d+)?$/.test(final))return
 const to=Number(final.replace(/[₹,]/g,'').replace('−','-'))
 if(!Number.isFinite(to))return
 const id=key+'|'+(el.closest('[data-amount-id]')?.dataset.amountId||el.className+index)
 const from=old.get(id)??seen.get(id)
 seen.set(id,to)
 if(!enabled||from===undefined||from===to)return
 const decimals=final.split('.')[1]?.length||0
 numbers.push({key:id,el,from,to,decimals,final,start,value:from})
 })
 if(numbers.length)count(start)
 }
 function viewIsLedger(container){return container===app?S.tab==='transactions':page==='Ledger'}
 function visibleChart(node){return canMove()&&node.ownerSVGElement&&!document.documentElement.classList.contains('privacy-on')}
 const barsToReveal=new WeakMap()
 function updateGraphs(container,key,enabled){
 if(viewIsLedger(container))return
 const groups=['.kpi-lq-fill','.budget-fill','.emi-prog-fill','.cf-bar','.d-arc','.chart i','.ring-sweep']
 for(const selector of groups){
 container.querySelectorAll(selector).forEach((node,i)=>{
 const id=key+'|'+selector+'|'+(node.dataset.lbl||i)
 let attr,value
 if(selector==='.d-arc'){
 attr='strokeDasharray'
 value=node.getAttribute('stroke-dasharray')
 }else if(selector==='.ring-sweep'){
 attr='strokeDashoffset';value=node.style.getPropertyValue('--off')
 }else{
 attr=selector==='.cf-bar'||selector==='.chart i'?'height':'width'
 value=node.style[attr]||node.getAttribute(attr)
 }
 const prev=seen.get(id)
 seen.set(id,value)
 if(!prev&&selector==='.cf-bar'&&visibleChart(node)){
 const card=node.closest('.pulse-motion')
 if(card){
 let pending=barsToReveal.get(card)
 if(!pending)barsToReveal.set(card,pending=[])
 pending.push([node,Math.min(i,10)*18])
 }
 }
 if(!enabled||!prev||prev===value)return
 // Hidden charts already hold their final values. Avoid starting invisible animations.
 const panel=node.closest('.pulse-motion')
 if(panel&&!panel.classList.contains('in-frame'))return
 if(selector==='.d-arc'||selector==='.ring-sweep'){
 glide(node,[{[attr]:prev},{[attr]:value}],520)
 }else{
 const before=parseFloat(prev),after=parseFloat(value)
 if(!Number.isFinite(after+before))return
 if(after===0||before>after*4){
 if(selector!=='.cf-bar')glide(node,[{[attr]:prev},{[attr]:value}],410)
 return
 }
 const axis=attr==='height'?'Y':'X'
 node.style.transformOrigin=axis==='Y'?'center bottom':'left center'
 glide(node,[{transform:'scale'+axis+'('+before/after+')'},{transform:'scale'+axis+'(1)'}],490,Math.min(i,8)*12)
 }
 })
 }
 }
 function revealGraph(card){
 const pending=barsToReveal.get(card)
 if(!pending)return
 barsToReveal.delete(card)
 if(!canMove())return
 for(const [node,delay] of pending){
 if(!node.isConnected)continue
 glide(node,[{transform:'scaleY(.15)',opacity:.35},{transform:'scaleY(1)',opacity:1}],490,delay)
 }
 }
 function updateOrb(container,enabled){
 const wave=container.querySelector('.pulse-fluid')
 if(liquid===wave&&(!wave||level===Number(wave.dataset.level)))return
 const oldLevel=level
 resetWater();liquid=wave
 if(!wave)return
 level=Number(wave.dataset.level)
 const float=wave.closest('.lq-orb-wrap')
 if(!window.pulsePatched)for(const animation of float.getAnimations({subtree:true})){
 if(animation.animationName?.match(/waveSlide|bubbleRise|pulseFloat/)){
 const duration=animation.effect.getTiming().duration
 if(Number.isFinite(duration))animation.currentTime=performance.now()%duration
 }
 }
 if(enabled&&oldLevel!==level){
 const fill=wave.firstElementChild
 glide(fill,[{transform:'translateY('+(oldLevel-level)+'px)'},{transform:'translateY(0)'}],640)
 onFrame(()=>ripple(Math.sign(oldLevel-level)*24))
 }
 }
 function renderEffects(container,view){
 const isOriginal=container===app
 const plane=view+'|'+(isOriginal?({accounts:FIN18.cardsSub,planner:FIN18.planSub,breakdown:FIN18.mixSub}[S.tab]||''):'')
 const stamp=isOriginal?S.period+'|'+S.day+'|'+S.month:period
 const visible=canMove()&&!document.documentElement.classList.contains('privacy-on')
 const changed=plane!==currentPlane
 const enabled=visible&&!changed
 if(changed){seen.clear();finishNumbers()}
 if(!viewIsLedger(container))updateNumbers(container,plane,enabled)
 updateGraphs(container,plane,enabled)
 updateOrb(container,visible&&(!currentView||!changed))
 if(changed&&canMove()&&!routeTransition){
 const items=[...container.querySelectorAll('.pulse-motion')].slice(0,8)
 items.forEach((el,i)=>glide(el,[{transform:'translate3d(0,14px,0) scale(.988)'},{transform:'translate3d(0,0,0) scale(1)'}],440,Math.min(5,i)*34))
 }else if(stamp!==currentPeriod&&!changed&&visible){
 for(const el of container.querySelectorAll('.ph-eyebrow,.ph-cap-lbl,.tool-month')){
 glide(el,[{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],270)
 }
 }
 currentView=view;currentPlane=plane;currentPeriod=stamp
 }
 return {renderEffects,revealGraph}
}
