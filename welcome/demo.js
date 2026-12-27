// Use the unmodified release as a template inside an opaque-origin frame.
(async()=>{
 const status=document.querySelector('p')
 try{
 const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.text()}
 let [html,fixture,questions]=await Promise.all([load('../Offline/MC_Pulse_Offline.html'),load('./sample.txt'),load('./questions.js')])
 function patch(pattern,value){
  if(!pattern.test(html))throw Error('Unexpected release layout')
  html=html.replace(pattern,()=>value)
 }
 patch(/function readStore\(key\)\{[\s\S]*?let \[x,v,u\]=await Promise.all\([^\n]+/,fixture+`
 const demoMemory=new Map()
 async function readStore(key){return structuredClone(demoMemory.get(key))}
 async function boot(){
 let x=sampleData(),v=0,u=null
 demoMemory.set('current',structuredClone(x))`)
 patch(/function persist\(data,undo,journal=null,reset=false\)\{[\s\S]*?(?=async function saveSnapshot)/,`async function persist(data,undo,journal=null,reset=false){
 if(journal)demoMemory.set('journal',structuredClone(journal))
 else{
 demoMemory.delete('journal')
 demoMemory.set('current',structuredClone(data))
 demoMemory.set('previous',structuredClone(undo))
 }
 revision++
 }
 `)
 patch(/localStorage.getItem\(k\)/,'null')
 patch(/navigator.serviceWorker.register\('.\/sw.js'\)/,'void 0')
 patch(/base-uri 'none'/,"base-uri 'none'; form-action 'none'")
 patch(/window\.openPulse=/,questions+'\nwindow.openPulse=')
 const frame=document.querySelector('iframe')
 const explore=document.querySelector('#explore'),dialog=document.querySelector('dialog'),hint=document.querySelector('#hint')
 const showTip=text=>{hint.querySelector('span').textContent=text;hint.hidden=false}
 hint.querySelector('button').onclick=()=>hint.hidden=true
 document.querySelector('#cancel').onclick=()=>dialog.close()
 explore.onclick=()=>dialog.showModal()
 for(const [key,label,tip] of [
  ['Overview','Where did my money go?','Review spending across all dates and compare categories.'],
  ['Merchants','How much did I spend on food?','Search Swiggy or Zomato. Compare purchases with refunds across all dates.'],
  ['Cards','Which cards need attention?','Check due dates, minimums and the available cash for payments.'],
  ['Wealth','Am I building wealth?','Compare assets with debts and review any missing values.'],
  ['Review','Can I afford a purchase?','Try a purchase scenario. Estimates depend on the costs you enter.'],
  ['Forecast','What’s coming next month?','Look for the lowest projected balance and scheduled payments.'],
  ['Import','How do I import a statement?','Choose Review multiple files, select the practice CSV and click Preview.']
 ]){
  const b=document.createElement('button'),small=document.createElement('small')
  b.textContent=label;small.textContent=tip;b.append(small)
  b.onclick=()=>{dialog.close();showTip(tip);frame.contentWindow.postMessage({practice:key},'*')}
  document.querySelector('#questions').append(b)
 }
 window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||e.origin!=='null')return
  if(e.data?.practiceState==='ready'){status.hidden=true;explore.disabled=false}
  if(e.data?.practiceState==='busy')showTip('Finish or close the open dialog before exploring another page.')
 })

 frame.srcdoc=html
 }catch(e){status.textContent='Demo unavailable. Reload or return home to download Offline.'}
})()
