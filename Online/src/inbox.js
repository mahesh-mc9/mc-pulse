function wireInbox(){
 const box=$('#drop-statements')
 if(!box)return
 box.ondragover=e=>{e.preventDefault();box.classList.add('hover')}
 box.ondragleave=()=>box.classList.remove('hover')
 box.ondrop=e=>{
 e.preventDefault();box.classList.remove('hover')
 const files=e.dataTransfer.files
 if(!files.length)return
 batchReview()
 const field=modal.querySelector('[name=files]')
 if(field)field.files=files
 }
}
function checkSequence(rows){
 const bad=new Set()
 let checked=0
 for(let i=1;i<rows.length;i++){
 const prev=rows[i-1],r=rows[i]
 if(prev.runningBalance==null||r.runningBalance==null)continue
 checked++
 if(prev.runningBalance+signed(r)!==r.runningBalance)bad.add(i)
 }
 return {bad,checked}
}
function bankRows(rows){
 const synonyms=[[/^(?:dr cr|cr dr|d c|c d|credit debit|debit credit|transaction type|txn type|debit credit indicator)$/,'Type'],[/^(?:transaction particulars|txn narrative|txn description|transaction narration|payment details|transaction details|transaction remarks)$/,'Description'],[/^(?:book date|booking date|posted on|transaction posted date)$/,'Date'],[/^(?:dr|debit value|withdrawal amt)$/,'Debit'],[/^(?:cr|credit value|deposit amt)$/,'Credit'],[/^(?:running balance|closing balance|ledger balance|bal amt)$/,'Balance'],[/^(?:txn ref|txn ref no|transaction reference|utr number)$/,'Reference'],[/^(txn|tran|trans|posting|transaction|value)\s*(dt|date)$/i,'Date'],[/^(details|transaction details|particulars|description of transaction|transaction remarks|transaction description|narrative|transaction particulars)$/i,'Description'],[/^(withdrawals?|withdrawal amount|debit amount|amount dr|dr amount|debit amt)$/i,'Debit'],[/^(deposits?|deposit amount|credit amount|amount cr|cr amount|credit amt)$/i,'Credit'],[/^(closing bal|available balance|balance after transaction|running bal|bal)$/i,'Balance'],[/^(txn amt|amt|transaction amount)$/i,'Amount'],[/^(chq ref no|ref no|reference number|utr no)$/i,'Reference']]
 const clean=s=>String(s||'').toLowerCase().replace(/\b(inr|rs)\b|[^a-z0-9]/g,' ').replace(/\s+/g,' ').trim()
 for(let i=0;i<Math.min(60,rows.length);i++){
 const head=rows[i].map(s=>synonyms.find(([re])=>re.test(clean(s)))?.[1]||s)
 if(head.some(s=>/date/i.test(s))&&head.some(s=>/debit|credit|amount/i.test(s)))return [head,...rows.slice(i+1)]
 }
 return rows
}
async function pdfLines(page){
 const lines=new Map()
 const items=(await page.getTextContent()).items
 function add(y,x,str){
 if(!str?.trim())return
 const row=Math.round(y/3)
 if(!lines.has(row))lines.set(row,[])
 lines.get(row).push({str,x})
 }
 for(const item of items)add(item.transform[5],item.transform[4],item.str)
 const scanned=!lines.size
 if(scanned){
 if(!window.TextDetector)throw Error('Scanned page. This browser has no built-in OCR. Import an OCR text export or a readable statement.')
 const canvas=document.createElement('canvas'),viewport=page.getViewport({scale:1.8})
 canvas.width=viewport.width;canvas.height=viewport.height
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
 for(const item of await new TextDetector().detect(canvas))add(-item.boundingBox.y,item.boundingBox.x,item.rawValue)
 }
 return {scanned,lines:[...lines.entries()].sort(([a],[b])=>b-a).map(([,items])=>items.sort((a,b)=>a.x-b.x).map(t=>t.str.trim()).join(' '))}
}
async function readPDF(file,fmt={}){
 const pdf=await import(library('pdf.mjs'))
 pdf.GlobalWorkerOptions.workerSrc=library('worker.mjs')
 const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
 task.onPassword=(unlock,code)=>{
 ask('Protected PDF',line(file.name,code===2?'Password incorrect':'Password required')+input('pdfPass','Password','','password','required autocomplete="off"'),f=>{modal.onclose=null;modal.close();unlock(f.pdfPass)},'Unlock PDF')
 modal.onclose=()=>{modal.onclose=null;task.destroy()}
 }
 const doc=await task.promise,out=[]
 try{
 for(let i=1;i<=doc.numPages;i++){
 const {lines,scanned}=await pdfLines(await doc.getPage(i))
 for(const s of lines){
 const mx=s.match(/^(\d{1,4}[./-]\d{1,2}[./-]\d{2,4})\s+(.+?)\s+([\d,]+\.\d\d)\s*(cr|dr)?\b/i)
 if(mx)out.push({...sourceDate(mx[1],fmt),name:mx[2],amount:cents(mx[3].replaceAll(',','')),type:/cr/i.test(mx[4])?'Income':'Expense',ref:'',format:scanned?'OCR':'PDF'})
 }
 }
 return out
 }finally{await doc.destroy()}
}
function pickSource(title,choices){
 if(choices.length===1)return Promise.resolve(0)
 return new Promise((resolve,reject)=>{
 const dlg=document.createElement('dialog')
 dlg.className='modal pulse-pick'
 dlg.innerHTML='<form method="dialog"><h2>'+esc(title)+'</h2>'+select('choice','Select one',choices.map((v,i)=>[String(i),v]))+'<footer><button value="ok" class="btn btn-primary">Use selection</button><button class="btn" value="cancel">Cancel</button></footer></form>'
 document.body.append(dlg)
 dlg.onclose=()=>{
 const index=Number(dlg.querySelector('select').value)
 dlg.remove()
 if(dlg.returnValue==='ok')resolve(index)
 else reject(Error('File skipped. No rows were posted.'))
 }
 dlg.showModal()
 })
}
async function workbookRows(file){
 const reader=bytes(globalThis.vendor['xlsx.js'])
 const source=";let book;onmessage=e=>{try{if(typeof e.data!=='number'){book=XLSX.read(e.data,{dateNF:'yyyy-mm-dd'});postMessage({names:book.SheetNames});return}postMessage({rows:XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[e.data]],{header:1,raw:false,dateNF:'yyyy-mm-dd',defval:''})})}catch(err){postMessage({error:err.message})}}"
 const url=URL.createObjectURL(new Blob([reader,'\n',source],{type:'text/javascript'}))
 let worker,index
 const choose=async names=>{
 if(!names.length)throw Error('No worksheets found.')
 return pickSource('Worksheet · '+file.name,names)
 }
 try{
 worker=new Worker(url)
 const send=data=>new Promise((ok,no)=>{
 worker.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data)
 worker.onerror=()=>no(Error('Workbook reader unavailable'))
 worker.postMessage(data,typeof data==='number'?[]:[data])
 })
 const {names}=await send(await file.arrayBuffer())
 index=await choose(names)
 return (await send(index)).rows
 }catch(err){
 if(err.message.startsWith('File skipped'))throw err
 if(!window.XLSX)await new Promise((ok,no)=>{const el=document.createElement('script');el.src=library('xlsx.js');el.onload=ok;el.onerror=no;document.head.append(el)})
 const book=XLSX.read(await file.arrayBuffer(),{dateNF:'yyyy-mm-dd'})
 index??=await choose(book.SheetNames)
 return XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[index]],{header:1,raw:false,dateNF:'yyyy-mm-dd',defval:''})
 }finally{worker?.terminate();URL.revokeObjectURL(url)}
}
