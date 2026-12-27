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