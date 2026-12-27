// Reports are read-only snapshots. Amount columns use rupees and source rows remain in paise.
function reportSheets(data,from,to,detail=false){
 if(!validDate(from)||!validDate(to)||from>to)throw Error('Choose a valid reporting interval.')
 const rows=data.entries.filter(t=>from<=t.date&&t.date<=to).sort((a,b)=>a.date.localeCompare(b.date))
 const labels=new Map(data.accounts.map(a=>[a.id,a.name+(a.last?' •'+a.last:'')]))
 const books=new Map(data.accounts.map(a=>[a.id,[a.opening,0,0]]))
 const groups=new Map(),monthly=new Map()
 for(const t of data.entries){
 if(t.date>to)continue
 const post=(key,delta)=>{
 const b=books.get(key)
 if(t.date<from)b[0]+=delta
 else if(delta<0)b[2]-=delta
 else b[1]+=delta
 }
 post(t.account,signed(t))
 if(t.to)post(t.to,t.amount)
 }
 const tx=[['Date','Counterparty','Account','Type','Category','INR','Destination','Origin',...(detail?['Reference','Note']:[])]]
 const splits=[['Date','Counterparty','Channel','Category','Net cost INR']]
 const purchases=new Map(data.entries.filter(t=>t.type==='Expense').map(t=>[t.id,t]))
 for(const t of rows){
 tx.push([t.date,t.name,labels.get(t.account),t.type,t.category,t.amount/100,labels.get(t.to)||'',t.source||'',...(detail?[t.ref||'',t.note||'']:[])])
 const key=t.date.slice(0,7)
 if(!monthly.has(key))monthly.set(key,[])
 monthly.get(key).push(t)
 if(!['Expense','Refund'].includes(t.type))continue
 const payee=purchases.get(t.refundOf)?.name||t.name
 for(const [category,value] of partRows(t)){
 const cost=t.type==='Refund'?-value:value
 splits.push([t.date,payee,t.type,category,cost/100])
 groups.set(category,(groups.get(category)||0)+cost)
 }
 }
 const byAccount=[['Account','Opening INR','Credits INR','Debits INR','Closing INR']]
 let movement=0
 for(const [key,[opening,credit,debit]] of books){
 byAccount.push([labels.get(key),opening/100,credit/100,debit/100,(opening+credit-debit)/100])
 movement+=credit-debit
 }
 const r=totals(rows)
 if(!Number.isSafeInteger(movement)||movement!==r.net||sum([...groups.values()],x=>x)!==r.cost)throw Error('Report totals differ. Review splits and account links.')
 const values=t=>[t.income,t.cost,t.invest,t.emi,t.net].map(n=>n/100)
 return {
 Summary:[['MC Pulse • INR',from,to],['Rows',rows.length],['Net account change',movement/100],['Includes posted and future-dated entries within the chosen dates.'],['Transfers cancel across accounts. Refunds reduce spending on their posting date.'],['Based on ledger balances. Check against statements before filing.']],
 Monthly:[['Month','Income INR','Net spending INR','Investments INR','Loan payments INR','Net INR'],...[...monthly].map(([key,list])=>[key,...values(totals(list))]),['Total',...values(r)]],
 Accounts:byAccount,Categories:[['Category','Net spending INR'],...[...groups].map(([key,n])=>[key,n/100])],Allocations:splits,Entries:tx
 }
}
async function workbookLibrary(){
 if(!window.XLSX)await new Promise((ok,no)=>{
 const el=document.createElement('script'),url=library('xlsx.js')
 el.src=url;el.onload=()=>{URL.revokeObjectURL(url);ok()};el.onerror=()=>no(Error('Workbook writer unavailable'));document.head.append(el)
 })
 return window.XLSX
}
function reportDialog(){
 if(hidden)throw Error('Reveal amounts before generating a readable report.')
 const y=fy()
 ask('Accountant report',input('from','From',y+'-04-01','date')+input('to','Through',(y+1)+'-03-31','date')+
 '<p>Six sheets · INR. Includes account names, last four digits when stored, merchant names and amounts. Choose dates to exclude future entries. This unencrypted report stays on your device until you share it.</p><label><input type="checkbox" name="detail"> Include bank references and notes</label>',async f=>{
 if(hidden)throw Error('Reveal amounts before generating a readable report.')
 await writing
 const sheets=reportSheets(db,f.from,f.to,!!f.detail)
 const X=await workbookLibrary()
 const book=X.utils.book_new()
 for(const [name,rows] of Object.entries(sheets)){
 const sheet=X.utils.aoa_to_sheet(rows)
 sheet['!cols']=rows[0].map((_,i)=>({wch:i===1?32:22}))
 if(name!=='Summary')sheet['!autofilter']={ref:sheet['!ref']}
 X.utils.book_append_sheet(book,sheet,name)
 }
 download('MC-Pulse-'+f.from+'-'+f.to+'.xlsx',X.write(book,{bookType:'xlsx',type:'array',compression:true}))
 modal.close()
 },'Download XLSX')
}
const assumptionDefaults={days:90,spike:2,category:35,backup:7,hours:176,years:5,small:500,large:1000,util:30}
const assumptions=()=>({...assumptionDefaults,...db.prefs.reportDefaults})
function adjustAssumptions(){
 const labels={days:'Forecast days',spike:'Merchant spike multiplier',category:'Category increase %',backup:'Backup reminder · days',hours:'Working hours per month',years:'Investment scenario · years',small:'Small purchase up to ₹',large:'Large purchase above ₹',util:'Card usage target %'}
 const v=assumptions()
 const limits={days:[30,365],spike:[1,100],category:[1,10000],backup:[1,365],hours:[1,744],years:[1,100],small:[0,1e10],large:[0,1e10],util:[1,100]}
 ask('Planning defaults','<div class="g2">'+Object.entries(labels).map(([k,label])=>input(k,label,v[k],'number','required step="'+(['spike','small','large'].includes(k)?'.01':'1')+'" min="'+limits[k][0]+'" max="'+limits[k][1]+'"')).join('')+'</div><p>Changes affect comparisons and alerts only. No entries are created.</p>',f=>{
 if(+f.small>+f.large)throw Error('The small purchase limit exceeds the large purchase limit.')
 scenario=null
 return commit(d=>d.prefs.reportDefaults=Object.fromEntries(Object.keys(labels).map(k=>[k,Number(f[k])])))
 })
}
function traceCash(f){
 const rows=db.accounts.filter(funds)
 ask('Cash calculation · '+today(),rows.map(a=>line(accountName(a.id),money(f.initial.get(a.id)),button('Entries',()=>{
 modal.close();openPulse('Ledger');range='All';filter=a.id;category=kind=batch=query='';draw()
 }))).join('')+line('Opening balances',money(sum(rows,a=>a.opening)))+line('Current liquid cash',money(f.now))+line('Minimum daily close',money(f.low))+line('Reserve',money(db.prefs.buffer||0))+line('Scheduled outflow within 30 days',money(f.committed))+'<p>Current cash excludes cards and future postings. The ledger also lists future entries. Daily room uses the lower of the forecast low and cash after commitments, less the reserve, divided by 30.</p>')
}
function crossSearch(q){
 const key=merchantKey(q)
 if(!key)return ''
 const matches=collections.filter(k=>k!=='entries').flatMap(k=>db[k].filter(t=>merchantKey([t.name,t.last,t.category,t.note].join(' ')).includes(key)).map(t=>[k,t]))
 return matches.length?block('Related records · '+matches.length,matches.slice(0,30).map(([k,t])=>line(t.name,k,button('Open',()=>edit(k,t)))).join('')+(matches.length>30?'<p>First 30 results. Refine your search to narrow the list.</p>':''),'','wide'):''
}