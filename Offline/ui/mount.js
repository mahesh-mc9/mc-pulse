const edition="Offline"
// Managed tools use the existing page header, tab bar and liquid components.
const app=document.getElementById('app')
const root=document.createElement('div')
root.id='pulse-tools'
root.hidden=true
root.innerHTML='<div class="stack"><div id="tool-tabs"></div><div id="sync" role="status"></div><div id="tool-body" class="stack"></div></div><dialog class="modal"></dialog>'
app.after(root)
let ready=false,locked=false,active=false,publishing=false
const routes={Desk:['home','Offline workspace'],
 Centre:['home','Command Centre'],Control:['home','Cards & checks'],Forecast:['home','Forecast'],Wealth:['home','Wealth'],Recovery:['home','Recovery'],
 Accounts:['accounts','Manage accounts'],Overview:['accounts','Monthly overview'],
 Merchants:['transactions','Merchants'],Ledger:['transactions','Entries & imports'],Settings:['transactions','Advanced tools'],
 Insights:['breakdown','Insights'],Planner:['planner','Portfolio & loans']
}
function addTools(){
 if(!(publishing&&active)){active=false;app.hidden=false;root.hidden=true}
 if(S.tab==='home'){homeStudio();return}
 const items=Object.entries(routes).filter(([,v])=>v[0]===S.tab)
 if(!items.length)return
 let bar=app.querySelector('.subtab-bar')
 if(S.tab==='transactions'){
 bar=document.createElement('div');bar.className='subtab-bar'
 bar.innerHTML='<button class="subtab-btn on" onclick="render()">Full ledger</button>'
 app.prepend(bar)
 }
 if(!bar)return
 bar.classList.add('pulse-tabs')
 for(const [key,[,title]] of items){
 const btn=document.createElement('button')
 btn.setAttribute('aria-selected','false')
 btn.textContent=title;btn.className='subtab-btn';btn.dataset.tool=key
 btn.setAttribute('onclick',"openPulse('"+key+"')")
 bar.append(btn)
 }
}
window.bindPulseTabs=addTools
function showPanel(){
 root.hidden=false
 if(locked)return
 active=true
 app.hidden=true
 document.querySelector('.subbar-p2p').style.display='none'
 document.getElementById('subbar-pills').style.display='none'
 document.getElementById('page-title').textContent=routes[page][1]
 document.getElementById('page-sub').textContent='All accounts · INR (₹) · IST'
 const tabs=page==='Desk'?workspaceTabs():Object.hasOwn(studioTabs,page)?studioBar():app.querySelector('.pulse-tabs').cloneNode(true)
 for(const btn of tabs.querySelectorAll('button')){
 const selected=btn.dataset.tool===page
 btn.classList.toggle('on',selected)
 btn.setAttribute('aria-selected',String(selected));btn.setAttribute('aria-pressed',String(selected))
 }
 $('#tool-tabs').replaceChildren(tabs)
 const current=tabs.querySelector('.on')
 tabs.scrollLeft=current.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-current.offsetWidth)/2
}
function returnHome(){
 if(!locked)render()
}
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&!modal.open)returnHome()})
function navigate(tab){window.openPulse(tab)}
function draw(){
 resetIdle()
 if(!active)return
 hidden=document.documentElement.classList.contains('privacy-on')
 actions=[]
 const pages={Desk:workspace,Centre:centre,Control:controlsPage,Wealth:wealthPage,Forecast:forecastPage,Recovery:historyPage,Merchants:merchants,Overview:overview,Ledger:ledger,Accounts:accounts,Insights:insights,Planner:planner,Settings:settings}
 const rows=db.entries.filter(t=>t.date.startsWith(period))
 const dates=['Desk','Centre','Control','Forecast','Wealth','Recovery'].includes(page)||page==='Settings'||(page==='Merchants'&&shop.scope!=='Month')||(page==='Ledger'&&['Dashboard','All'].includes(range))?'':`<div class="tool-month">${button('‹',()=>{period=shift(period,-1);draw()})}<input aria-label="Report month" type="month" class="inp" id="period" value="${period}">${button('›',()=>{period=shift(period,1);draw()})}</div>`
 main.innerHTML=`<div class="tool-strip">${dates}${secret?button('Lock',()=>location.reload()):''}</div><div class="g2">${pages[page](rows)}</div>`
 if($('#period'))$('#period').onchange=e=>{if(validDate(e.target.value+'-01')){period=e.target.value;draw()}}
 if(page==='Ledger')bindLedger()
 if(page==='Desk')wireWorkspace()
 focusTools()
 if(page==='Merchants')bindMerchants()
}
// Watch the actual state so the two presentations cannot read opposite toggle states.
new MutationObserver(()=>{
 if(active&&hidden!==document.documentElement.classList.contains('privacy-on'))draw()
}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
document.getElementById('theme-btn').addEventListener('click',()=>{if(active&&page==='Settings')draw()})

