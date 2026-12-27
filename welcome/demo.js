// Use the unmodified release as a template inside an opaque-origin frame.
(async()=>{
 const status=document.querySelector('p')
 try{
 const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.text()}
 let [html,fixture]=await Promise.all([load('../Offline/MC_Pulse_Offline.html'),load('./sample.txt')])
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
 const frame=document.querySelector('iframe')
 frame.onload=()=>status.hidden=true
 frame.srcdoc=html
 }catch(e){status.textContent='Demo unavailable. Reload or return home to download Offline.'}
})()
