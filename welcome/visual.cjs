// CI uses the Chrome and ChromeDriver already present on the GitHub runner.
// Locally set PW to an existing Playwright Core module to use Edge.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {spawn}=require('node:child_process'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+req.url+(req.url.endsWith('/')?'index.html':''))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',svg:'image/svg+xml'})[file.split('.').pop()]||'text/plain')
 fs.createReadStream(file).pipe(res)
})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function test(){
 const base='http://127.0.0.1:'+server.address().port
 let browser,page,driver,id
 async function wd(route,body){
  const response=await fetch('http://127.0.0.1:9515'+(id?'/session/'+id:'')+route,body?{method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json'}}:{})
  const {value}=await response.json()
  if(value?.error)throw Error(value.message)
  return value
 }
 try{
 if(process.env.PW){
  browser=await require(process.env.PW).chromium.launch({channel:'msedge'})
  page=await browser.newPage({reducedMotion:'reduce'})
 }else{
  driver=spawn('chromedriver',['--port=9515'],{stdio:'inherit'})
  await wait(1500)
  id=(await wd('/session',{capabilities:{alwaysMatch:{browserName:'chrome','goog:chromeOptions':{args:['--headless=new','--force-prefers-reduced-motion']}}}})).sessionId
 }
 for(const width of [320,390,768,1280]){
  if(page)await page.setViewportSize({width,height:880})
  else await wd('/window/rect',{width:1300,height:1050})
  for(const url of ['/','/welcome/','/guide/']){
   // Fixed width via a same-origin test frame, independent of browser window minimum.
   if(page)await page.goto(base+url)
   else{
    await wd('/url',{url:base+'/guide/'})
    await wd('/execute/sync',{script:"document.body.innerHTML='<iframe style=border:0;width:'+arguments[0]+'px;height:880px src='+arguments[1]+'></iframe>';document.body.style='margin:0;text-align:left'",args:[width,base+url]})
   }
   await wait(1450)
   const inspect=()=>{
    const doc=document.querySelector('iframe')?.contentDocument||document
    const w=doc.documentElement.clientWidth
    const rects=[...doc.querySelectorAll('.paths>*,nav a,header a.button')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect())
    const pills=[...doc.querySelectorAll('#period-pills button')]
    if(pills.length&&new Set(pills.map(x=>x.offsetTop)).size!==1)throw Error('Period bar wrapped')
    const collision=rects.some((r,i)=>rects.slice(i+1).some(t=>Math.min(t.right,r.right)>Math.max(t.left,r.left)+1&&Math.min(t.bottom,r.bottom)>Math.max(t.top,r.top)+1))
    return {w,overflow:doc.documentElement.scrollWidth-w,collision,bad:rects.some(r=>r.width<1||r.left<0||r.right>w+1),paths:doc.querySelectorAll('.paths>*').length,failed:[...doc.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0).length}
   }
   const report=page?await page.evaluate(inspect):await wd('/execute/sync',{script:'return ('+inspect.toString()+')()',args:[]})
   console.log(url,width,report)
   assert(report.w<=width&&report.w>=width-24&&report.overflow<=1&&!report.collision&&!report.bad&&!report.failed)
   if(url==='/')assert.equal(report.paths,3)
   if(process.env.PULSE_SHOTS){
    fs.mkdirSync(process.env.PULSE_SHOTS,{recursive:true})
    const png=page?await page.screenshot():Buffer.from(await wd('/screenshot'),'base64')
    fs.writeFileSync(path.join(process.env.PULSE_SHOTS,(url.split('/')[1]||'home')+'-'+width+'.png'),png)
   }
  }
 }
 }finally{await browser?.close();driver?.kill()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))

