// Injected into the isolated demo only. Accept a fixed set of view names.
window.addEventListener('message',event=>{
 if(event.source!==parent||event.origin!==new URL(document.baseURI).origin)return
 const key=event.data?.practice
 if(!['Overview','Merchants','Cards','Wealth','Review','Forecast','Import'].includes(key))return
 if(modal.open||locked){parent.postMessage({practiceState:'busy'},'*');return}
 if(['Merchants','Overview'].includes(key)){
  S.period='ALL'
  S.tab=key==='Overview'?'breakdown':'home'
  if(key==='Overview')FIN18.mixSub='spending'
  render()
  if(key==='Overview'){window.scrollTo(0,0);return}
 }
 if(['Cards','Review','Import'].includes(key)){desk=key;openPulse('Desk')}
 else openPulse(key)
})
function practiceReady(){if(window.pulseReady?.())parent.postMessage({practiceState:'ready'},'*');else setTimeout(practiceReady,120)}
practiceReady()
