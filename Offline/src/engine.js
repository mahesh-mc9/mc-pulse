// Shared code for the inline worker and its local fallback. No merchant names,
// notes, IDs or account details are needed for the chart aggregates.
function groupFlow(){
 const groups=new Map()
 function receive({data}){
 if(data.batch){
 for(const row of data.batch){
 for(const k of [row.d,row.d.slice(0,7)]){
 if(!groups.has(k))groups.set(k,[])
 groups.get(k).push(row)
 }
 }
 return
 }
 if(data.stress){
 const start=performance.now()
 const dates=new Map()
 for(let i=0;i<data.stress;i++){
 const key=i%365
 dates.set(key,(dates.get(key)||0)+(i%997))
 }
 postMessage({ms:performance.now()-start,groups:dates.size})
 return
 }
 const result=new Map()
 for(const [k,rows] of groups)for(const flag of [false,true])result.set(k+flag,dayFlow(rows,flag))
 postMessage(result)
 }
 self.onmessage=receive
}
function flowWorker(){
 const body='const P2P_CATS=new Set('+JSON.stringify([...P2P_CATS])+');\n'+dayFlow.toString()+'\n('+groupFlow.toString()+')()'
 const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}))
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
let flowJob,flowNote='On demand'
window.indexFlow=rows=>{
 flowJob?.terminate();flowJob=null;flowNote='On demand'
 if(!rows.length||!window.Worker)return
 let worker
 try{worker=flowWorker()}catch{return}
 flowJob=worker;flowNote='Indexing'
 const finish=note=>{worker.terminate();if(worker===flowJob){flowNote=note;flowJob=null}}
 worker.onerror=e=>{e.preventDefault();finish('On demand')}
 worker.onmessage=({data})=>{
 if(rows===TXNS&&worker===flowJob){
 for(const [k,v] of data)dayStatsCache.set(k,v)
 }
 finish('Indexed '+rows.length.toLocaleString()+' entries')
 }
 let i=0
 function send(){
 if(worker!==flowJob||rows!==TXNS)return finish('On demand')
 const batch=rows.slice(i,i+1500).map(({d,a,ty,dc,cat,st})=>({d,a,ty,dc,cat,st}))
 i+=batch.length
 worker.postMessage({batch})
 if(i===rows.length)worker.postMessage({end:true})
 else setTimeout(send,8)
 }
 setTimeout(send,40)
}
function frameReport(a){
 if(!a.length)return 'Waiting for frames'
 const sorted=a.slice().sort((x,y)=>x-y)
 const pct=n=>sorted[Math.ceil(sorted.length*n)-1].toFixed(1)
 return pct(.5)+' ms median · '+pct(.95)+' ms p95 · '+a.filter(x=>x>50).length+'/'+a.length+' over 50 ms'
}
function liveMeter(){
 const out=$('#live-frame')
 if(!out)return
 const samples=[]
 let last=0,start=0
 function tick(now){
 if(!out.isConnected||document.hidden)return
 if(last)samples.push(now-last)
 last=now
 if(samples.length>240)samples.shift()
 if(now-start>500){
 start=now;out.textContent=frameReport(samples)+' · '+flowNote
 }
 requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function testMotion(){
 ask('Performance test','<p>Four seconds of local frame sampling and a synthetic 100,000-row grouping test. No records are saved.</p><div class="test-track"><i></i></div><p id="test-timing" role="status">Sampling…</p><p id="test-stress">Preparing worker…</p>')
 const el=$('#test-timing'),status=$('#test-stress')
 let worker
 try{
 worker=flowWorker()
 worker.onmessage=({data})=>{
 status.textContent='Synthetic grouping · '+data.groups+' groups in '+data.ms.toFixed(1)+' ms (worker only)'
 worker.terminate()
 }
 worker.onerror=()=>{status.textContent='Worker unavailable';worker.terminate()}
 worker.postMessage({stress:100000})
 }catch{status.textContent='Worker unavailable'}
 const a=[]
 let start=0,last=0
 function tick(now){
 if(!modal.open||!el.isConnected)return
 if(document.hidden){el.textContent='Interrupted. Run again with this window visible.';return}
 if(last)a.push(now-last)
 else start=now
 last=now
 if(now-start<4000)requestAnimationFrame(tick)
 else el.textContent=frameReport(a)
 }
 modal.addEventListener('close',()=>worker?.terminate(),{once:true})
 requestAnimationFrame(tick)
}
