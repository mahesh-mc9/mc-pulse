function csv(text){
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 const header=text.split('\n',60).find(line=>/date|txn[ ._-]*dt/i.test(line)&&/amount|amt|debit|credit|withdraw|deposit|\bdr\b|\bcr\b/i.test(line))||text.split('\n',1)[0]
 const fields=header.replace(/"(?:[^"]|"")*"/g,'')
 const lines=[],sep=[',','\t',';','|'].sort((a,b)=>fields.split(b).length-fields.split(a).length)[0]
 let row=[],s='',quoted=false
 for(let i=0;i<=text.length;i++){
 const c=text[i]??'\n'
 if(c==='"'){if(quoted&&text[i+1]==='"'){s+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){row.push(s.trim());s='';if(c==='\n'){lines.push(row);row=[]}}
 else s+=c
 }
 if(quoted)throw Error('Unclosed CSV quote')
 return lines
}
function parseDate(s,order='DMY',century=''){
 const named=String(s).trim().match(/^(\d{1,2})[ ./-]+([a-z]{3})[ ./-]+(\d{4})(?:\s|$)/i)
 if(named){
 const n='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(named[2].toLowerCase())+1
 return n?named[3]+'-'+String(n).padStart(2,'0')+'-'+named[1].padStart(2,'0'):''
 }
 s=String(s).trim().split(/[ T]/)[0].replace(/[./]/g,'-')
 const m=s.match(/^(\d{1,4})-(\d{1,2})-(\d{2,4})$/)
 if(!m)return ''
 let [,d,b,y]=m
 if(d.length===4)[d,y]=[y,d]
 else if(order==='MDY')[d,b]=[b,d]
 if(y.length===2&&!century)return ''
 return [y.length===2?century+y:y,b.padStart(2,'0'),d.padStart(2,'0')].join('-')
}
function sourceDate(value,fmt={}){
 const raw=String(value||'')
 const date=parseDate(raw,fmt.order,fmt.century)
 return date?{date}:{date:'',rawDate:raw}
}
function parseRows(rows,positive='Income',fmt={}){
 const idx=rows.findIndex(r=>r.some(v=>/date/i.test(v))&&r.some(v=>/amount|debit|withdrawal|credit|deposit/i.test(v)))
 if(idx<0)throw Error('Need a header with Date, Description and Amount or Debit/Credit columns')
 const col=re=>rows[idx].findIndex(v=>re.test(String(v).trim()))
 const date=col(/date/i),desc=col(/description|remark|merchant|particular|narration|payee/i),dr=col(/^(debit|withdrawal|dr)\b(?!\/)/i),cr=col(/^(credit|deposit|cr)\b(?!\/)/i),amt=col(/amount/i),ref=col(/reference|utr|ref no|transaction id/i),type=col(/type|cr\/dr|dr\/cr|d\/c/i)
 const bal=col(/^(running |closing )?balance/i)
 const number=v=>{
 let text=String(v??'').trim().replace(/^(?:INR|Rs\.?|₹)\s*/i,'').replace(/−/g,'-')
 if(!text||text==='-'||text==='—')return 0
 const negative=/^\(.*\)$|dr\.?$/i.test(text)
 text=text.replace(/\s*(?:cr|dr)\.?$/i,'').replace(/^\((.*)\)$/,'$1').trim()
 if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?$/.test(text)&&!/^[-+]?\.\d+$/.test(text))return NaN
 const n=Number(text.replaceAll(',',''))
 return negative?-Math.abs(n):n
 }
 return rows.slice(idx+1).filter(r=>r.some(Boolean)).map(r=>{
 const debit=number(r[dr]),credit=number(r[cr]),amount=!Number.isFinite(debit)||!Number.isFinite(credit)||debit&&credit?NaN:debit||credit||(dr<0&&cr<0?number(r[amt]):0)
 const direction=String(r[type]||r[amt]||'').trim()
 const income=credit||!debit&&(/credit|income|^c$|\bcr\b/i.test(direction)||positive!=='Expense'&&amount>0&&!/debit|expense|^d$|\bdr\b/i.test(direction))
 return {...(bal>=0&&String(r[bal]??"").trim()&&Number.isFinite(number(r[bal]))?{runningBalance:cents(number(r[bal]))}:{}),...sourceDate(r[date],fmt),name:String(r[desc]||''),amount:cents(Math.abs(amount)),type:types.includes(direction)?direction:income?'Income':'Expense',note:String(r[col(/^(account|card)( number| no\.?)?$/i)]||''),ref:String(r[ref]||'')}
 })
}
window.pulseLibrary=library
function library(name){
 const data=globalThis.vendor?.[name]
 return data?URL.createObjectURL(new Blob([bytes(data)],{type:'text/javascript'})):new URL('./vendor/'+name,document.baseURI).href
}
async function statement(file,account,fmt={}){
 const rows=await readStatement(file,account,fmt)
 const short=rows.filter(t=>t.rawDate&&/^\d{1,2}[./-]\d{1,2}[./-]\d{2}\b/.test(t.rawDate))
 if(short.length){
 const sample=short[0].rawDate
 const options=['20','19','21']
 const c=await pickSource('Confirm century · '+sample,options.map(x=>parseDate(sample,fmt.order,x)+' · '+x+'00–'+x+'99').concat('Mixed years · review dates manually'))
 if(options[c])for(const t of short)t.date=parseDate(t.rawDate,fmt.order,options[c])
 }
 return rows
}
const dateChoice=()=>select('order','Numeric dates · ISO is automatic',[['DMY','Day / month / year'],['MDY','Month / day / year']])
async function readStatement(file,account,fmt){
 if(/\.ocr\.txt$/i.test(file.name)){
 const out=[]
 for(const s of (await file.text()).split(/\r?\n/)){
 const match=s.trim().match(/^(\d{1,4}[./-]\d{1,2}[./-]\d{2,4})\s+(.+?)\s+([\d,]+\.\d\d)\s*(cr|dr)?\b/i)
 if(match)out.push({...sourceDate(match[1],fmt),name:match[2],amount:cents(match[3].replaceAll(',','')),type:/cr/i.test(match[4])?'Income':'Expense',ref:'',format:'OCR'})
 }
 return out
 }
 if(/\.xlsx?$/i.test(file.name)){
 return fromSheet(await workbookRows(file),account,fmt)
 }
 if(/\.pdf$/i.test(file.name)){
 return readPDF(file,fmt)
 }
 if(/\.json$/i.test(file.name)){
 const old=JSON.parse(await file.text())
 if(!Array.isArray(old.manualTxns))throw Error('Use Settings to restore Pulse 2 backups')
 return old.manualTxns.map(t=>({...t,...old.txOverrides?.[t.id]})).map(t=>({date:t.d,name:t.mer||t.desc,amount:cents(t.a),category:t.cat,ref:t.ref||'',type:t.dc==='Credit'?'Income':'Expense',note:t.acc||''}))
 }
 return fromSheet(csv(await file.text()),account,fmt)
}
function importFile(){
 if(!db.accounts.length)return edit('accounts')
 ask('Review statement',select('account','Post to',accList())+dateChoice()+input('file','CSV, tab-separated text, Excel (choose a sheet), text PDF or old JSON','','file','required accept=".csv,.txt,.xls,.xlsx,.pdf,.json"')+'<p>Import one account at a time. Confirm the date order above. Unsigned positive amounts default to income. PDF detection is approximate and may miss rows or misread directions. JSON files open the full backup preview.</p>',async f=>{
 if(/\\.json$/i.test(f.file.name))return restore(await readBackupJSON(f.file))
 const rows=await statement(f.file,f.account,{order:f.order})
 if(!rows.length)throw Error('No readable entries. Try exporting CSV.')
 const batch=id(),review=rows.map(t=>{
 const suffix=String(t.note||'').match(/(\d{4})\D*$/)?.[1]
 const matches=db.accounts.filter(a=>suffix&&a.last===suffix)
 return {...t,note:suffix?'Source •'+suffix:'',account:matches.length===1?matches[0].id:f.account,category:t.category||classify(t.name||''),id:id(),source:'Import',batch}
 })
 const fingerprints=new Set()
 function possibleDuplicate(t){
 const keys=[JSON.stringify([t.account,t.date,t.amount,Math.sign(signed(t)),merchantKey(t.name)])]
 if(t.ref)keys.push(JSON.stringify([t.account,t.ref]))
 const match=keys.some(k=>fingerprints.has(k))
 keys.forEach(k=>fingerprints.add(k))
 return match
 }
 for(const t of db.entries){possibleDuplicate(t);if(t.transferSources)originalRows(t).forEach(possibleDuplicate)}
 let skipped=0
 const cards=review.map((t,i)=>{
 const dup=possibleDuplicate(t)
 const off=t.format==='OCR'||t.type==='Transfer'||dup||!validDate(t.date)||!(t.amount>0)||!t.name
 if(off)skipped++
 return `<fieldset><legend><label><input type=checkbox name="ok${i}" ${off?'':'checked'}> ${i+1} · ${t.type==='Transfer'?'Transfer · record separately':dup?'Possible duplicate':esc(t.note||t.ref||'Include')}</label></legend>${select('account'+i,'Account',accList(),t.account)+input('d'+i,'Date',t.date,'date','')+input('n'+i,'Description',t.name,'text','')+input('a'+i,'₹',t.amount/100,'number','step=.01')+select('t'+i,'Type',types.filter(x=>x!=='Transfer'),t.type)+input('c'+i,'Category',t.category,'text','')}</fieldset>`
 }).join('')
 ask('Review accounts & amounts',`<p>${esc(spanDates(rows))} · ${rows.length} detected · ${skipped} unchecked. Check each account. Unique matching last digits override the default account. Verify against your statement. Uncheck transfers and record them once with both accounts.</p>`+cards,g=>commit(d=>{
 const chosen=review.flatMap((t,i)=>g['ok'+i]?[{...t,account:g['account'+i],date:g['d'+i],name:g['n'+i],amount:cents(g['a'+i]),type:g['t'+i],category:g['c'+i]||'Other'}]:[])
 if(!chosen.length)throw Error('Select at least one row')
 d.entries.push(...chosen)
 }),'Import selected')
 },'Preview')
}
function exportCSV(rows){
 const data=[['Date','Description','Account','Type','Category','Amount','Reference','Destination','Notes'],...rows.map(t=>[t.date,t.name,accountName(t.account),t.type,t.category,t.amount/100,t.ref,accountName(t.to),t.note])]
 download('Pulse-'+today()+'.csv','\ufeff'+data.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'))
}


function spanDates(rows){
 let start='',end=''
 for(const {date} of rows)if(validDate(date)){if(!start||date<start)start=date;if(date>end)end=date}
 return start?start+' – '+end:'Check dates'
}
