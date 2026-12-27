// Fully simulated WebDAV responses. The fixture never opens a socket or real database.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=fs.readFileSync(path.join(__dirname,'../src/sync.js'),'utf8')
const fixtures=String.raw`
let revision=4,busy=false,operations=0,modal={open:false},answer=true
let applied=0,body
const el={},draw=()=>{},$=()=>el,confirm=()=>answer,db={accounts:[{}],entries:[{}]}
const unpack=async response=>response.data
const replaceAll=async(x,fromSync)=>{assert.ok(fromSync);applied++;revision++}
requestCloud=async()=>({status:200,ok:true,headers:{get:()=>'next'},json:async()=>body})
function reset(){remote={rev:revision,etag:'old'}}
async function run(){
 reset()
 body={encrypted:true,data:{version:3,prefs:{archiveYear:2026},entries:[],accounts:[]}}
 await tickSync();assert.equal(applied,0);assert.equal(remote,null)
 assert.match(el.textContent,/full current/)
 reset()
 body={version:3,prefs:{},entries:[],accounts:[]}
 await tickSync();assert.equal(applied,0);assert.equal(remote,null)
 reset()
 body={encrypted:true,data:{version:3,prefs:{},entries:[],accounts:[]}}
 answer=false
 await tickSync();assert.equal(applied,0);assert.equal(remote,null)
 reset();answer=true
 await tickSync();assert.equal(applied,1);assert.equal(remote.etag,'next')
 console.log('PASS Online simulated sync rejects year extracts and plain snapshots, keeps declined changes, accepts approved full snapshot')
}
return run()
`
new Function('assert',source+';'+fixtures)(assert).catch(e=>{console.error(e);process.exitCode=1})
