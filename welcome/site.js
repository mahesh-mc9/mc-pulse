const preview=document.querySelector('#preview'),buttons=[...document.querySelectorAll('#gallery .picker button')]
let phoneView=false
let theme='Crystal',dark=false
for(const button of buttons)button.onclick=()=>{
 if(button.id==='mode')dark=!dark
 else theme=button.textContent
 for(const b of buttons)b.setAttribute('aria-pressed',b.id==='mode'?dark:b.textContent===theme)
 updatePreview()
}
function updatePreview(){
 const mode=dark?'dark':'light'
 preview.src='../docs/'+(phoneView?'phone-':'')+theme+'-'+mode+'.png'
 document.querySelector('#companion').src='../docs/phone-'+theme+'-'+mode+'.png'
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

const devices=[...document.querySelectorAll('.devices button')]
function showDevice(item){
 phoneView=item.id==='phone'
 for(const b of devices)b.setAttribute('aria-pressed',b===item)
 preview.parentElement.classList.toggle('phone',phoneView)
 updatePreview()
}
const money=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
const bills=document.querySelector('#bills'),reserve=document.querySelector('#reserve')
function project(){
 const left=50000-bills.value-reserve.value
 document.querySelector('#billValue').textContent=money.format(bills.value)
 document.querySelector('#reserveValue').textContent=money.format(reserve.value)
 document.querySelector('#room').textContent=money.format(Math.abs(left))+(left<0?' shortfall':' remaining')
}
bills.oninput=reserve.oninput=project
project()

const narrow=matchMedia('(max-width:680px)')
let picked=false
function syncDevice(){if(!picked)showDevice(devices[narrow.matches?1:0])}
for(const item of devices)item.onclick=()=>{picked=true;showDevice(item)}
narrow.addEventListener('change',syncDevice)
syncDevice()
const night=document.querySelector('#night')
function setNight(value){
 document.documentElement.classList.toggle('night',value)
 night.setAttribute('aria-pressed',String(value))
 night.textContent=value?'☀':'☾'
 if(dark!==value)document.querySelector('#mode').click()
}
night.onclick=()=>setNight(night.getAttribute('aria-pressed')!=='true')
setNight(matchMedia('(prefers-color-scheme: dark)').matches)
const flows=[
 ['Fictional entries → Temporary memory','Refreshing clears practice changes. Never put a real statement in the demo.'],
 ['Statement → Browser ledger → Your backup','The app processes entries locally. Save an encrypted backup outside the browser before clearing data or changing files.'],
 ['Browser ledger → Services you enable','Core tools work locally. Check requests before sharing information with an AI or quote provider. WebDAV sync uses encrypted snapshots.']
]
const choices=[...document.querySelectorAll('#privacy-tabs button')]
choices.forEach((b,i)=>b.onclick=()=>{
 choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)))
 document.querySelector('#route').textContent=flows[i][0]
 document.querySelector('#explain').textContent=flows[i][1]
})
