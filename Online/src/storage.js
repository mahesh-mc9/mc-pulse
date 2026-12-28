let db=empty(),storeDB,secret='',revision=0,previous=null,busy=false
const b64=a=>btoa(Array.from(new Uint8Array(a),x=>String.fromCharCode(x)).join('')),bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
async function cipher(pass,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data,pass){
 if(!pass)return data
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 return {salt:b64(salt),iv:b64(iv),encrypted:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cipher(pass,salt),new TextEncoder().encode(JSON.stringify(data))))}
}
async function unpack(x,p,patchOnly=false){
 const check=patchOnly?value=>value:validate
 if(!x.encrypted)return check(x)
 try{return check(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(x.iv)},await cipher(p,bytes(x.salt)),bytes(x.encrypted)))))}
 catch{throw Error('Incorrect passphrase or damaged backup')}
}
function readStore(key){
 return new Promise((resolve,reject)=>{let r=storeDB.transaction('data').objectStore('data').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
}
// Install the schema and the recovery point in one revision-checked transaction.
async function boot(){
 storeDB=await new Promise((resolve,reject)=>{const r=indexedDB.open(portableSeed?.key||'mc-pulse-online-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
 // Read one consistent snapshot even when another tab saves during launch.
 let [x,v,u,journal]=await new Promise((resolve,reject)=>{
 const tx=storeDB.transaction('data','readonly')
 const requests=['current','revision','previous','journal'].map(k=>tx.objectStore('data').get(k))
 tx.oncomplete=()=>resolve(requests.map(r=>r.result))
 tx.onabort=()=>reject(Error('Unable to read the ledger. Reopen this profile before importing anything.'))
 })
 revision=v||0
 const embeddedFirst=!!portableSeed&&!x
 if(embeddedFirst)x=portableSeed.data
 async function open(p){
 let previousData
 try{previousData=x?await unpack(x,p):null}
 catch(err){
 if(!u||x.encrypted)throw err
 const good=await unpack(u,p)
 if(!confirm('Current records failed validation. Recover the previous validated save?'))throw err
 await persist(u,u);x=u;previousData=good
 }
 baseSnapshot=x
 if(previousData)previousData=await snapshotBeforeLast(previousData,p,journal)
 secret=p
 if(!previousData||previousData.version===2){
 const source={}
 const next=upgrade(previousData?structuredClone(previousData):{...empty(),version:2},source)
 const recovery=u?upgrade(await unpack(u,p),source):next
 const [data,undo]=await Promise.all([seal(next,p),seal(recovery,p)])
 await persist(data,undo)
 baseSnapshot=data
 previous=u?recovery:null
 db=next
 }else{
 if(embeddedFirst)await persist(x,null)
 db=previousData
 if(!patches.length){try{previous=u?await unpack(u,p):null}catch{previous=null;toast('Previous recovery point unreadable. Current data validated.')}}
 }
 modal.close();startClassic();resetIdle()
 }
 if(x?.encrypted){locked=true;showPanel();ask('Unlock Pulse',password(),f=>open(f.pass),'Unlock',true)}
 else await open('')
}
function persist(data,undo,journal=null,reset=false){
 return new Promise((resolve,reject)=>{
 const tx=storeDB.transaction('data','readwrite'),s=tx.objectStore('data'),r=s.get('revision')
 let conflict=false,quota=false
 tx.addEventListener('error',e=>{if(e.target.error?.name==='QuotaExceededError')quota=true})
 r.onsuccess=()=>{
 if((r.result||0)!==revision){conflict=true;tx.abort();return}
 if(journal)s.put(journal,'journal')
 else{
 s.delete('journal')
 if(reset)for(let i=0;i<3;i++)s.delete('point'+i)
 else if(undo&&revision){
 const pointer=s.get('cursor')
 pointer.onsuccess=()=>{const slot=((pointer.result||0)+1)%3;s.put(slot,'cursor');s.put({data:undo,rev:revision,at:today()},'point'+slot)}
 }
 s.put(data,'current');s.put(undo,'previous')
 }
 s.put(revision+1,'revision')
 }
 tx.oncomplete=()=>{revision++;resolve()}
 tx.onabort=()=>reject(Error(conflict?'A different tab saved changes. Reload this tab and review the latest entries before retrying.':quota||tx.error?.name==='QuotaExceededError'?'Storage full. Nothing was saved. Free space without clearing site data, then retry.':'Save interrupted. Nothing was saved. Check storage and retry.'))
 })
}
async function saveSnapshot(change,pass,{settings=false,restore=false,replay=false}={}){
 busy=true
 try{
 const next=structuredClone(db)
 change(next)
 if(!restore){protectCycles(db,next);guardMonths(db,next);expireReviews(db,next)}
 if(!restore&&!replay&&!settings)captureChanges(db,next)
 validate(next)
 await saveRevision(next,pass,restore)
 previous=db;db=next;secret=pass
 if(!settings)modal.close()
 refreshClassic()
 if(!settings||!modal.open)draw()
 publish()
 if(remote)$('#sync').textContent='Changes pending'
 if(restore)toast('All records restored');else if(!settings&&!replay&&next.prefs.edits?.past[0]?.time!==previous.prefs.edits?.past[0]?.time)undoNotice()
 }finally{busy=false}
}


function password(create=false){return '<label>Passphrase<input required type="password" name="pass" autocomplete="off"></label>'+(create?'<label>Repeat passphrase<input required type="password" name="repeat" autocomplete="off"></label><small>Use at least 12 characters. Lost passphrases cannot be recovered.</small>':'')}
function checked(f){if(f.pass.length<12||f.pass!==f.repeat)throw Error('Use 12+ characters and match both fields');return f.pass}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function previewRestore(x){
 if(x?.prefs?.archiveYear)return selective(validate(x))
 validate(x)
 if(x.version===2){return mergeV2(x)}
 ask('Replace this device’s records?',compareSnapshot(x)+`<p>${x.accounts.length} accounts · ${x.entries.length} entries · ${x.loans.length} loans · ${x.goals.length} goals</p><p>Your current records will be available through Undo until the next save. The local lock setting stays unchanged.</p>`,()=>replaceAll(x),'Replace records')
}
function restore(x){if(!x.encrypted&&![2,3].includes(x.version))return legacyImport(x);if(x.encrypted)ask('Decrypt backup',password(),async f=>previewRestore(await unpack(x,f.pass)),'Preview');else previewRestore(x)}
function syncCloud(push){
 if(remote||syncing)throw Error('Disconnect automatic sync before transferring a snapshot.')
 ask(push?'Upload encrypted snapshot':'Load encrypted snapshot',`<p>Use a private HTTPS WebDAV file URL with browser CORS support. Upload replaces the remote snapshot after confirmation. No automatic merging.</p><label>File URL<input type=url name=url required></label><label>Bearer token (optional)<input name=token type=password></label>`+(push?password(true):''),async f=>{
 const url=new URL(f.url)
 if(url.protocol!=='https:')throw Error('HTTPS required')
 const headers=f.token?{Authorization:'Bearer '+f.token}:{}
 if(push&&!confirm('Replace remote file at '+url.host+'?'))return
 const r=await fetch(url,{headers,redirect:'error',cache:'no-store',method:push?'PUT':'GET',body:push?JSON.stringify(await seal(db,checked(f))):undefined})
 if(!r.ok)throw Error('Remote server returned '+r.status)
 if(push){modal.close();pulseToast('Snapshot uploaded','ok')}else restore(await r.json())
 },push?'Upload':'Download')
}
let idle
function resetIdle(){clearTimeout(idle);if(secret)idle=setTimeout(()=>location.reload(),300000)}
for(const event of ['pointerdown','keydown','scroll'])addEventListener(event,resetIdle)
