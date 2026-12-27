const statusText=document.querySelector('#result'),retry=document.querySelector('#again')
async function check(){
 retry.disabled=true
 let db,name
 try{
  if(!window.indexedDB||!window.structuredClone||!crypto.subtle)throw Error()
  name='pulse-probe-'+crypto.randomUUID()
  db=await new Promise((ok,no)=>{
   const r=indexedDB.open(name,1)
   r.onupgradeneeded=()=>r.result.createObjectStore('test')
   r.onerror=no
   r.onsuccess=()=>ok(r.result)
  })
  await new Promise((ok,no)=>{
   const t=db.transaction('test','readwrite')
   t.oncomplete=ok;t.onabort=no;t.objectStore('test').put('ok',1)
  })
  await new Promise((ok,no)=>{
   const r=db.transaction('test').objectStore('test').get(1)
   r.onerror=no;r.onsuccess=()=>r.result==='ok'?ok():no()
  })
  statusText.textContent='Read and write passed. Browser encryption is available.'
  const persistent=await navigator.storage?.persisted?.().catch(()=>undefined)
  if(persistent===false)statusText.textContent+=' Persistent storage is not guaranteed. Export a backup regularly.'
 }catch{statusText.textContent='Storage or encryption unavailable. Try a regular window in a recent desktop browser and enable site storage before entering records.'}
 finally{if(db){db.close();indexedDB.deleteDatabase(name)}retry.disabled=false}
}
retry.onclick=check
check()