// Session-only sync. Conditional requests prevent silently overwriting changed snapshots.
let remote=null,syncing=false,syncTimer
function disconnect(){
 clearInterval(syncTimer);remote=null
 $('#sync').textContent=''
}
function requireFullSync(x){
 if(x?.version!==3||x.prefs?.archiveYear!=null)throw Error('Sync requires a full current backup. Use Safety for year extracts or older files.')
 return x
}
async function cloudSnapshot(response,link){
 const envelope=await response.json()
 if(!envelope?.encrypted)throw Error('Select an encrypted full snapshot for sync.')
 return requireFullSync(await unpack(envelope,link.pass))
}
function connect(){
 ask('Sync while this tab stays open',`<p>Enter an HTTPS WebDAV file URL supporting ETag, conditional writes and CORS. A new file starts with this device’s data. An existing file replaces local records after confirmation. Changes sync every minute. New remote snapshots need approval. Conflicts or a local restore disconnect sync.</p>${input('url','Remote file URL','','url')+input('token','Optional bearer token','','password','')+password(true)}`,async f=>{
 const url=new URL(f.url)
 if(url.protocol!=='https:'||url.username||url.password||url.hash)throw Error('HTTPS required')
 const link={url,pass:checked(f),headers:f.token?{Authorization:'Bearer '+f.token}:{},rev:revision}
 const response=await requestCloud(link)
 if(link.rev!==revision||busy)throw Error('Local records changed. Try again.')
 if(response.status===404){
 requireFullSync(db)
 if(!confirm('Create encrypted file on '+url.host+'?'))return
 link.etag=await uploadCloud(link,true)
 }else{
 link.etag=tag(response)
 const x=await cloudSnapshot(response,link)
 if(!confirm('Load '+x.entries.length+' entries and '+x.accounts.length+' accounts from '+url.host+'? This replaces local data.'))return
 if(link.rev!==revision)throw Error('Records changed. Try again.')
 await replaceAll(x,true);link.rev=revision
 }
 remote=link;modal.close();draw();$('#sync').textContent='Sync connected'
 syncTimer=setInterval(tickSync,60000)
 },'Connect')
}
function requestCloud(link,headers={},body){
 return fetch(link.url,{method:body?'PUT':'GET',headers:{...link.headers,...headers},body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(25000)})
}
function tag(r){
 const etag=r.headers.get('etag')
 if(!r.ok||!etag||etag.startsWith('W/'))throw Error('Sync requires a successful response with a strong ETag. Server status '+r.status)
 return etag
}
async function uploadCloud(link,create){
 requireFullSync(db)
 const body=JSON.stringify(await seal(db,link.pass))
 return tag(await requestCloud(link,create?{'If-None-Match':'*'}:{'If-Match':link.etag},body))
}
async function tickSync(){
 if(operations||busy||syncing||!remote||modal.open)return
 const link=remote,rev=revision
 syncing=true
 try{
 if(link.rev!==rev){
 link.etag=await uploadCloud(link,false);link.rev=rev
 }else{
 const response=await requestCloud(link,{'If-None-Match':link.etag})
 if(response.status!==304&&tag(response)!==link.etag){
 const x=await cloudSnapshot(response,link)
 if(remote!==link||busy||revision!==rev||modal.open)return
 if(!confirm('A different snapshot is available. Replace '+db.entries.length+' local entries and '+db.accounts.length+' accounts with '+x.entries.length+' entries and '+x.accounts.length+' accounts? Cancel to keep local records and disconnect.')){
 disconnect();draw();$('#sync').textContent='Sync paused · local records kept';return
 }
 await replaceAll(x,true);link.rev=revision;link.etag=tag(response)
 }
 }
 if(remote===link)$('#sync').textContent=link.rev===revision?'Synced '+new Date().toLocaleTimeString():'Changes pending'
 }catch(e){
 if(remote===link){disconnect();draw();$('#sync').textContent='Sync stopped. Back up local records before reconnecting. '+e.message}
 }finally{syncing=false}
}

