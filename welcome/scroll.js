function measure(){
 const send=data=>parent.postMessage({bench:true,...data},'*')
 const ready=setInterval(()=>{
 if(!window.pulseReady?.()||!document.querySelector('.pulse-hero'))return
 clearInterval(ready)
 send({ready:true,rows:pulseData.rows.length})
 },100)
 let running=false
 addEventListener('message',async e=>{
 if(e.source!==parent||e.data!=='go'||running)return
 running=true
 const tick=()=>new Promise(requestAnimationFrame)
 const max=Math.min(1800,document.documentElement.scrollHeight-innerHeight)
 if(max<100)return send({error:'Dashboard too short. Try portrait orientation.'})
 let cancelled=false
 document.addEventListener('visibilitychange',()=>{cancelled=true},{once:true})
 for(let i=0;i<3;i++){
 const gaps=[]
 let start=await tick(),last=start
 while(last-start<2400){
 const t=await tick()
 if(cancelled)return send({error:'Interrupted. Reload the test and keep it visible.'})
 gaps.push(t-last);last=t
 window.scrollTo(0,max*(1-Math.cos((t-start)*Math.PI/1200))/2)
 }
 window.scrollTo(0,0)
 gaps.sort((a,b)=>a-b)
 send({pass:i+1,p95:gaps[Math.ceil(.95*gaps.length)-1].toFixed(1),max:gaps.at(-1).toFixed(1),slow:gaps.filter(g=>g>50).length,n:gaps.length})
 }
 })
}
const frame=document.querySelector("iframe"),panel=document.querySelector("main"),button=document.querySelector("button"),note=document.querySelector("#note"),help=document.querySelector("#help");
let count=0;
addEventListener("message",e=>{if(e.source!==frame.contentWindow||!e.data?.bench)return;
const d=e.data;
if(d.ready){count=d.rows;
note.textContent=count+" fictional records · No account access";
button.disabled=false;
button.onclick=()=>{panel.hidden=true;
frame.contentWindow.postMessage("go","*")}}if(d.pass){let row=document.querySelector("tbody").insertRow();
for(let v of [d.pass,d.p95,d.max,d.slow+" / "+d.n])row.insertCell().textContent=v}if(d.pass===3||d.error){panel.hidden=false;
document.querySelector("table").hidden=!!d.error;
note.textContent=d.error||count+" records · "+innerWidth+" × "+innerHeight+" · Animation frame gaps";
help.textContent="P95 means 95% of gaps were this short or shorter. Compare the first pass with the repeats. Results stay here.";
button.textContent="Reload test";
button.onclick=()=>location.reload()}})
const ed=new URLSearchParams(location.search).get('edition')==='Online'?'Online':'Offline'
document.title='MC Pulse · '+ed+' performance'
document.querySelector('#label').textContent='MC PULSE · '+ed+' · 1.1.3'
async function start(){
 const read=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('Unavailable');return r.text()}
 let [html,fixture]=await Promise.all([read('../'+ed+'/MC_Pulse_'+ed+'.html'),read('./sample.txt')])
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

 patch(/connect-src [^;]+;/,'connect-src blob: data:;')
 patch(/<\/body>\s*<\/html>\s*$/i,'<script>('+measure.toString()+')()</script></body></html>')
 frame.srcdoc=html
}
start().catch(()=>note.textContent='Could not load the test. Reload while connected.')
setTimeout(()=>{if(!count)note.textContent='The sample dashboard could not start. Try a regular browser tab.'},25000)
