function installMotion(){
 const {renderEffects,revealGraph}=installPolish()
 const toneKey='mc-pulse-Offline-tone'
 const html=document.documentElement
 try{html.classList.toggle('pulse-soft',localStorage.getItem(toneKey)==='1')}catch{}
 function installTone(container){
 const row=container.querySelector('.ph-swatches')
 if(!row||row.querySelector('.pulse-tone'))return
 const button=document.createElement('button')
 button.className='pulse-tone'
 button.type='button'
 button.setAttribute('aria-label','Bright colors')
 button.innerHTML='<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor"/></svg>'
 function sync(){
 const soft=html.classList.contains('pulse-soft')
 button.title=soft?'Use bright colors':'Use soft colors'
 button.setAttribute('aria-pressed',String(!soft))
 }
 button.onclick=e=>{
 e.stopPropagation()
 const soft=html.classList.toggle('pulse-soft')
 try{localStorage.setItem(toneKey,soft?'1':'0')}catch{}
 sync()
 }
 sync()
 row.prepend(button)
 }
 const reduce=motionPreference
 const header=document.querySelector('.topbar-bg'),footer=document.querySelector('.mob-bottom-nav')
 const selector='.card,.pulse-hero,.vc,.inst-bar,.sync-bar,.qlog-strip,.due-strip,.nudge-pill,.alloc-card,.tx-filters'
 let lastView='',observed=new Set()
 const proximity=new IntersectionObserver(changes=>{
 for(const e of changes){
 const node=e.target
 if(!observed.has(node))continue
 node.classList.toggle('in-frame',e.isIntersecting)
 if(e.isIntersecting)revealGraph(node)
 }
 })
 // Read untransformed layout only after content or viewport changes.
 const geometry=new WeakMap()
 let items=[],frame=0,dirty=true,topInset,bottom,maxY
 // Share one native timeline. Keep the original edge equations for short pages
 // and panels whose entrance or exit would be clipped by the scroll limits.
 let timeline=null
 try{
 if(window.ScrollTimeline&&CSS.supports('animation-timeline:scroll()'))
 timeline=new ScrollTimeline({source:document.scrollingElement,axis:'block'})
 }catch{}
 const retire=item=>{
 if(!item?.track)return
 item.track.cancel();item.track=null;item.last=undefined
 item.node.classList.remove('pulse-native')
 }
 function syncTrack(item,allow){
 const {node,top,height,range}=item
 const start=top-bottom,end=top+height-topInset
 if(!allow||start<0||end>maxY||end-start<=2*range){retire(item);return}
 const key=[start,end,range,maxY,height].join('/')
 if(item.track&&item.key===key)return
 const depth=1-Math.min(.034,14/Math.max(height,1))
 const pose=(at,lift)=>({offset:at/maxY,opacity:lift ? .005 : 1,translate:'0px '+lift+'px',scale:String(lift?depth:1),easing:'cubic-bezier(.333333,0,.666667,1)'})
 const frames=[pose(start,26),pose(start+range,0),pose(end-range,0),pose(end,-20)]
 frames.unshift({...frames[0],offset:0})
 frames.push({...frames[frames.length-1],offset:1})
 try{
 if(item.track)item.track.effect.setKeyframes(frames)
 else{
 item.track=node.animate(frames,{timeline,duration:'auto',fill:'both',id:'mc-scroll'})
 if(item.track.timeline!==timeline){retire(item);return}
 node.classList.add('pulse-native')
 }
 item.key=key
 }catch{retire(item)}
 }
 // Preflight near-screen SVG geometry in idle slices. No hidden duplicate DOM.
 let idleJob=0
 const warm=new WeakSet()
 function prepareNearby(){
 if(idleJob||reduce.matches||!observed.size||document.hidden||motionStats.mode==='quiet'||motionStats.saving)return
 const run=deadline=>{
 idleJob=0
 if(document.hidden||motionStats.saving||reduce.matches||motionStats.mode==='reduced'||performance.now()-scrolled<140)return
 for(const item of items){
 if(!item.nearby||item.node.classList.contains('in-frame'))continue
 for(const svg of item.node.querySelectorAll('svg')){
 if(warm.has(svg)||!svg.isConnected)continue
 if(deadline.timeRemaining()<3||navigator.scheduling?.isInputPending?.())return
 warm.add(svg)
 try{svg.getBBox()}catch{}
 prepareNearby();return
 }
 }
 }
 idleJob=window.requestIdleCallback?requestIdleCallback(run):setTimeout(()=>run({timeRemaining:()=>4}),220)
 }
 function measure(){
 dirty=true
 schedule()
 }
 function schedule(){
 if(!frame&&!reduce.matches&&motionStats.mode!=='reduced')frame=onFrame(paint)
 }
 let prevY=scrollY,prevTime=0,drift=0,nativeHome=false,hero,water,lastWave
 function paint(now){
 frame=0
 if(reduce.matches||motionStats.mode==='reduced')return
 if(dirty){
 dirty=false
 topInset=header.offsetHeight
 bottom=innerHeight-footer.offsetHeight
 maxY=document.documentElement.scrollHeight-innerHeight
 const offsets=new Map()
 function position(el){
 if(!el)return 0
 if(!offsets.has(el))offsets.set(el,el.offsetTop+position(el.offsetParent))
 return offsets.get(el)
 }
 items=Array.from(observed,node=>{
 const top=position(node)
 const height=node.offsetHeight
 const range=Math.min(Math.max(80,(bottom-topInset)*.30),Math.max(140,height*.94))
 const item=geometry.get(node)||{node}
 geometry.set(node,item)
 return Object.assign(item,{top,height,range})
 })
 nativeHome=timeline&&!active&&S.tab==='home'&&items.length<=32
 hero=items.find(i=>i.node.classList.contains('pulse-hero'))
 water=hero?.node.querySelector('.glass-current svg');lastWave=null
 for(const item of items)syncTrack(item,nativeHome&&item.top<scrollY+bottom*3&&item.top+item.height>scrollY-bottom*2)
 }
 const y=Math.max(0,scrollY)
 const elapsed=Math.max(8,Math.min(64,now-prevTime))
 const velocity=Math.max(-2,Math.min(2,(y-prevY)/elapsed))
 prevTime=now;prevY=y
 drift+=(velocity-drift)*(1-Math.exp(-elapsed/66))
 if(hero&&hero.top+hero.height>=y){
 const wave=motionStats.saving?'scale(1.1772)':'translate3d(0,'+Math.min(9,Math.max(-9,(y-hero.top)*.022+drift*2)).toFixed(2)+'px,0) scale(1.1772)'
 if(water&&wave!==lastWave){water.style.transform=wave;lastWave=wave}
 if(Math.abs(drift)>.03&&!motionStats.saving)schedule()
 }
 for(const item of items){
 const {node,top,height,range}=item
 const nearby=top+height>y-bottom*1.15&&top<y+bottom*2.15
 if(item.nearby!==nearby){
 item.nearby=nearby
 node.classList.toggle('within-reach',nearby)
 if(nearby){if(nativeHome&&!item.track)syncTrack(item,true);prepareNearby()}
 else if(item.track)retire(item)
 }
 if(item.track)continue
 const incoming=Math.max(bottom+y-top,range-(maxY-y))
 const outgoing=Math.max(top+height-y-topInset,range-y)
 const p=Math.max(0,Math.min(1,Math.min(incoming,outgoing)/range))
 const alpha=p*p*(3-2*p)
 const lift=(incoming<outgoing?26:-20)*(1-alpha)
 if(item.last===lift)continue
 item.last=lift
 node.classList.toggle("pulse-edge",p<1)
 node.style.setProperty('--pulse-visibility',Math.max(.005,alpha).toFixed(4))
 node.style.setProperty('--pulse-lift',lift.toFixed(2)+'px')
 node.style.setProperty('--pulse-depth',(1-Math.min(.034,14/Math.max(height,1))*(1-alpha)).toFixed(4))
 }
 }
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('scrollend',()=>{setTimeout(prepareNearby,160)},{passive:true})
 addEventListener('resize',measure)
 const sizes=new ResizeObserver(measure)
 sizes.observe(document.body)
 sizes.observe(header);sizes.observe(footer)
 function refresh(){
 tuneMotion()
 const container=active?main:app
 installTone(container)
 if(reduce.matches||motionStats.mode==='reduced'){
 offFrame(frame);frame=0
 for(const item of items)retire(item)
 items=[];drift=0;prevY=scrollY
 }
 const next=new Set()
 if(!reduce.matches&&motionStats.mode!=='reduced')for(const el of container.querySelectorAll(selector)){
 if(!el.parentElement.closest(selector))next.add(el)
 }
 for(const el of observed)if(!next.has(el)){
 retire(geometry.get(el));geometry.delete(el);proximity.unobserve(el);sizes.unobserve(el)
 el.querySelector('.glass-current svg')?.style.removeProperty('transform')
 el.classList.remove('pulse-motion','pulse-native','in-frame','pulse-edge','within-reach')
 for(const key of ['--pulse-visibility','--pulse-lift','--pulse-depth'])el.style.removeProperty(key)
 }
 for(const el of next)if(!observed.has(el)){
 el.classList.add('pulse-motion')
 proximity.observe(el);sizes.observe(el)
 }
 observed=next
 measure()
 const view=active?page:S.tab
 renderEffects(container,view)
 if(view!==lastView&&canMove()&&!routeTransition){
 container.classList.add('pulse-arrive')
 container.addEventListener('animationend',function finish(e){
 if(e.target!==container||e.animationName!=='pulseArrive')return
 container.classList.remove('pulse-arrive');container.removeEventListener('animationend',finish)
 })
 }
 lastView=view
 }
 // Mutation callbacks run before paint, avoiding a flash of final values.
 refreshDay=refresh
 const observer=new MutationObserver(refresh)
 for(const el of [app,main])observer.observe(el,{childList:true})
 observer.observe(root,{attributes:true,attributeFilter:['hidden']})
 reduce.addEventListener('change',refresh)
 refresh()
}
