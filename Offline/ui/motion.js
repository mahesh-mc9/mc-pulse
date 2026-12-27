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
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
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
 function measure(){
 dirty=true
 schedule()
 }
 function schedule(){
 if(!frame&&!reduce.matches&&motionStats.mode!=='reduced')frame=onFrame(paint)
 }
 let prevY=scrollY,prevTime=0,drift=0
 function paint(now){
 frame=0
 if(reduce.matches)return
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
 }
 const y=Math.max(0,scrollY)
 const elapsed=Math.max(8,Math.min(64,now-prevTime))
 const velocity=Math.max(-2,Math.min(2,(y-prevY)/elapsed))
 prevTime=now;prevY=y
 drift+=(velocity-drift)*(1-Math.exp(-elapsed/66))
 const hero=items.find(i=>i.node.classList.contains('pulse-hero'))
 if(hero&&hero.top+hero.height>=y){
 const water=hero.node.querySelector('.glass-current')
 if(water)water.style.transform=motionStats.saving?'scale(1.09)':'translate3d(0,'+Math.min(9,Math.max(-9,(y-hero.top)*.022+drift*2)).toFixed(2)+'px,0) scale(1.09)'
 if(Math.abs(drift)>.03&&!motionStats.saving)schedule()
 }
 for(const item of items){
 const {node,top,height,range}=item
 const incoming=Math.max(bottom+y-top,range-(maxY-y))
 const outgoing=Math.max(top+height-y-topInset,range-y)
 const p=Math.max(0,Math.min(1,Math.min(incoming,outgoing)/range))
 const alpha=p*p*(3-2*p)
 const lift=(incoming<outgoing?26:-20)*(1-alpha)
 const nearby=top+height>y-bottom*1.15&&top<y+bottom*2.15
 if(item.nearby!==nearby){item.nearby=nearby;node.classList.toggle('within-reach',nearby)}
 if(item.last===lift)continue
 item.last=lift
 node.classList.toggle("pulse-edge",p<1)
 node.style.setProperty('--pulse-visibility',Math.max(.005,alpha).toFixed(4))
 node.style.setProperty('--pulse-lift',lift.toFixed(2)+'px')
 node.style.setProperty('--pulse-depth',(1-Math.min(.034,14/Math.max(height,1))*(1-alpha)).toFixed(4))
 }
 }
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',measure)
 const sizes=new ResizeObserver(measure)
 sizes.observe(document.body)
 sizes.observe(header);sizes.observe(footer)
 function refresh(){
 tuneMotion()
 const container=active?main:app
 installTone(container)
 const next=new Set()
 if(!reduce.matches&&motionStats.mode!=='reduced')for(const el of container.querySelectorAll(selector)){
 if(!el.parentElement.closest(selector))next.add(el)
 }
 for(const el of observed)if(!next.has(el)){
 geometry.delete(el);proximity.unobserve(el);sizes.unobserve(el)
 el.classList.remove('pulse-motion','in-frame','pulse-edge','within-reach')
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

