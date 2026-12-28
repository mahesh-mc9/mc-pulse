function displayDesk(){
 const modes=[['auto','Adaptive'],['full','Ultra'],['balanced','Balanced'],['quiet','Efficiency'],['reduced','Reduced motion']]
 const stats=motionStats.frames.slice().sort((a,b)=>a-b)
 const prefs=db.prefs
 return block('Motion & readability',line('Current effects',motionPreference.matches?'Reduced by system':modes.find(m=>m[0]===(prefs.motionMode||'auto'))?.[1])+
 line('Adaptive frame interval',motionStats.interval?motionStats.interval.toFixed(1)+' ms':'Calibrates in Adaptive')+
 line('Recent animation intervals',stats.length?stats.length+' samples':'Scroll first')+
 line('95th percentile',stats.length?Math.round(stats[Math.floor(stats.length*.95)])+' ms':'—')+
 line('Intervals over 26 ms',motionStats.slow)+
 '<p>Adaptive pauses secondary effects when several frames run long. System reduced motion takes priority.</p><p id="live-frame">Measuring live frames…</p>'+button('Run performance test',testMotion)+
 button('Display options',()=>ask('Display options',select('motionMode','Effects',modes,prefs.motionMode||'auto')+select('density','Spacing',['Comfortable','Compact'],prefs.density),f=>commit(d=>Object.assign(d.prefs,f)))))+
 block('Quick access','<p>Press Ctrl + K to find a page, enter a ledger query or add an entry. Focus opens one panel at full width. Escape returns to the dashboard.</p>'+button('Presentation shield',shield)+button('Open commands',openPalette)+button('Arrange dashboard',arrangeHome)+button('Customize Home',homePreferences)+button('Backup health',backupDetails)+button('Browse records',()=>openPulse('Ledger')))+
 block('Inspect totals',Object.entries({Income:'Income',Expense:'Spending',Refund:'Refunds',Investment:'Investments','Loan payment':'Loan payments',Transfer:'Transfers'}).map(([type,label])=>{
 const rows=monthRows(period).filter(t=>t.type===type)
 return line(label,money(sum(rows,t=>t.amount)),button('View '+rows.length,()=>previewRows(label,rows)))
 }).join(''),'','wide')
}
function arrangeHome(){
 const keys=['Alerts','Payments','Spending','Wealth'],order=db.prefs.ccOrder||keys
 ask('Command Centre layout',keys.map(k=>select(k,k,['Hide','1','2','3','4'],order.includes(k)?String(order.indexOf(k)+1):'Hide')+select(k+'Size',k+' width',['Standard','Wide'],db.prefs.panelSizes?.[k])).join(''),f=>commit(d=>{
 d.prefs.ccOrder=keys.filter(k=>f[k]!=='Hide').sort((a,b)=>+f[a]-f[b])
 d.prefs.panelSizes=Object.fromEntries(keys.map(k=>[k,f[k+'Size']]))
 }))
}
function openPalette(){
 if(!ready||locked||modal.open)return
 const native=!active
 if(native){main.hidden=true;root.hidden=false}
 const choices=[...sections.map(s=>[s,()=>{desk=s;openPulse('Desk')}]),...Object.entries(routes).filter(([k])=>k!=='Desk').map(([k,v])=>[v[1],()=>openPulse(k)]),['Add entry',()=>{openPulse('Ledger');edit('entries')}]]
 function exit(){modal.close();if(native){main.hidden=false;if(!active)root.hidden=true}}
 function launch(fn){exit();return fn()}
 const marker=actions.length
 ask('Go to · ↑↓ + Enter',input('lookup','Page or ledger search','','search','autocomplete="off"')+'<div id="choices"></div>',f=>launch(()=>{desk='Search';mixFilter=null;question=f.lookup;openPulse('Desk')}),'Search ledger')
 const box=$('#choices'),q=modal.querySelector('[name=lookup]')
 const fixed=actions.length
 const tools=[
 ['+ Quick log',openQuickLog],
 ['Customize Home',homePreferences],
 ['Backup health',backupDetails],
 ['Import compatibility centre',()=>{showDesk('Import');compatibilityCheck()}],
 ['User guide',()=>{if(!active)openPulse('Settings');openManual()}],
 ['Add full entry',()=>{openPulse('Ledger');edit('entries')}],
 ['Import statement',()=>{desk='Import';openPulse('Desk')}],
 ['Toggle privacy blur',()=>document.getElementById('priv-btn').click()],
 ['Toggle light / dark mode',()=>document.getElementById('theme-btn').click()],
 ['Accountant report',()=>{if(!active)openPulse('Centre');reportDialog()}],
 ['Export filtered CSV',()=>exportCSV(filtered())],
 ['Portable HTML backup',()=>{if(!active)openPulse('Settings');portableExport()}],
 ['Back up everything',backupDialog]
 ]
 choices.push(...tools)
 let selected=-1
 function highlight(i){
 const list=[...box.querySelectorAll('button')]
 if(!list.length)return
 selected=(i+list.length)%list.length
 list.forEach((b,j)=>{b.classList.toggle('mc-selected',j===selected);b.id='mc-command-'+j})
 q.setAttribute('aria-activedescendant',list[selected].id)
 list[selected].scrollIntoView({block:'nearest'})
 }
 q.onkeydown=e=>{
 if(e.isComposing)return
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();highlight(selected<0?(e.key==='ArrowDown'?0:-1):selected+(e.key==='ArrowDown'?1:-1))
 }else if(e.key==='Enter'&&!e.shiftKey){
 const item=box.querySelectorAll('button')[selected<0?0:selected]
 if(item){e.preventDefault();item.click()}
 }
 }
 q.oninput=()=>{
 selected=-1;q.removeAttribute('aria-activedescendant')
 actions.length=fixed
 box.innerHTML=choices.filter(([label])=>merchantKey(label).includes(merchantKey(q.value))).map(([label,fn])=>button(label,()=>launch(fn))).join('')
 }
 q.oninput();q.focus()
 modal.addEventListener('close',()=>{if(native){main.hidden=false;if(!active)root.hidden=true}if(!active&&!modal.open)actions.length=marker},{once:true})
}
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!modal.open){e.preventDefault();openPalette()}
 if(e.key==='Escape'&&main.querySelector('.panel-focus')){e.stopImmediatePropagation();main.querySelector('.panel-focus').classList.remove('panel-focus')}
},true)
function focusTools(){
 for(const panel of main.querySelectorAll('.g2>.card')){
 const head=panel.querySelector('header.sh')
 if(!head)continue
 const b=document.createElement('button')
 b.className='focus-button';b.type='button';b.textContent='⛶';b.title='Focus panel'
 b.setAttribute('aria-label','Focus '+(head.querySelector('h2')?.textContent||'panel'))
 b.onclick=()=>{panel.classList.toggle('panel-focus');b.setAttribute('aria-pressed',panel.classList.contains('panel-focus'));panel.scrollIntoView({block:'start'})}
 head.append(helpButton(head.querySelector('h2')?.textContent||'Panel'),b)
 }
}

function virtualLedger(rows){
 const view=document.createElement('div')
 view.className='windowed-ledger';view.tabIndex=0
 view.setAttribute('aria-label','Ledger · '+rows.length+' records')
 const stride=Math.max(74,Math.ceil(parseFloat(getComputedStyle(document.documentElement).fontSize)*4.65))
 const canvas=document.createElement('div');canvas.style.height=rows.length*stride+'px';view.append(canvas)
 const pool=new Map()
 let frame=0
 function drawWindow(){
 frame=0
 const from=Math.max(0,Math.floor(view.scrollTop/stride)-4),to=Math.min(rows.length,from+22)
 for(const [i,b] of pool)if(i<from||i>=to){pool.delete(i);b.remove()}
 for(let i=from;i<to;i++){
 if(pool.has(i))continue
 const r=rows[i],b=document.createElement('button')
 b.type='button';b.style.top=i*stride+'px';b.style.height=(stride-4)+'px';b.setAttribute('aria-label',r.date+' '+r.name+' '+accountName(r.account)+' '+money(signed(r)))
 b.innerHTML='<span>'+esc(r.name)+'<small>'+esc(r.date+' · '+accountName(r.account)+' · '+r.category)+'</small></span><b>'+esc(money(signed(r)))+'</b>'
 b.onclick=()=>ask('Transaction preview',transactions([r],true))
 pool.set(i,b);canvas.append(b)
 }
 }
 view.onscroll=()=>{if(!frame)frame=onFrame(drawWindow)}
 $('#results').append(view);drawWindow()
}
function shield(){
 const cover=document.createElement('dialog')
 cover.className='shield'
 cover.innerHTML='<form method="dialog"><strong>MC Pulse</strong><p>Private view · content hidden</p><button class="btn btn-primary">Resume</button></form>'
 document.body.append(cover)
 cover.oncancel=e=>e.preventDefault()
 cover.onclose=()=>{cover.remove();document.documentElement.classList.remove('shielded')}
 document.documentElement.classList.add('shielded')
 cover.showModal()
}
addEventListener('keydown',event=>{
 if(event.ctrlKey&&event.shiftKey&&event.code==='KeyH'&&!document.querySelector('dialog.shield')){
 event.preventDefault();shield()
 }
})
