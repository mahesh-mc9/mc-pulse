const preview=document.querySelector('#preview'),buttons=[...document.querySelectorAll('.picker button')]
let theme='Crystal',dark=false
for(const button of buttons)button.onclick=()=>{
 if(button.id==='mode')dark=!dark
 else theme=button.textContent
 for(const b of buttons)b.setAttribute('aria-pressed',b.id==='mode'?dark:b.textContent===theme)
 const mode=dark?'dark':'light'
 preview.src='../docs/'+theme+'-'+mode+'.png'
 preview.alt=theme+' dashboard in '+mode+' mode with fictional transactions'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)preview.animate([{opacity:.6},{opacity:1}],300)
}
const tour=document.querySelector('#tour'),steps=[...document.querySelectorAll('#steps article')]
let clock,step=-1
function showStep(n){
 clearTimeout(clock)
 step=n
 steps.forEach((card,i)=>card.classList.toggle('current',i===n))
 tour.setAttribute('aria-pressed',n>=0)
 tour.textContent=n<0?'Play guided tour ▷':'Stop tour · '+(n+1)+' / 3'
 if(n>=0)clock=setTimeout(()=>showStep(n===2?-1:n+1),5000)
}
tour.onclick=()=>showStep(step<0?0:-1)
document.addEventListener('visibilitychange',()=>{if(document.hidden)showStep(-1)})
