const gateways={
 'Ollama · local':'http://127.0.0.1:11434/api/chat',
 'LM Studio · local':'http://127.0.0.1:1234/v1/chat/completions',
 'HTTPS · compatible gateway':''
}
const usageLog=[]
const prompts={
 'Parse statement excerpt':'Extract transactions only from the supplied excerpt. Output CSV with Date,Description,Debit,Credit,Reference. Use ISO dates. Leave uncertain amounts blank and list uncertainties separately. Never guess.',
 'Extract card terms':'Extract earn rates, exclusions, caps, start and end dates, fees and waiver requirements from the provided terms. Quote evidence from the supplied excerpt. Flag missing fields.',
 'Explain a transaction':'List plausible merchant, direction and category for each supplied description. Give evidence and uncertainty. Do not assume an ambiguous name.',
 'Financial scenario':'Model the scenario stated by the user. Separate input facts and hypothetical assumptions. Show baseline, impact and sensitivity.',
 'Spending explanation':'Explain trends and possible causes without guessing missing merchant data. Identify what should be verified.',
 'Monthly summary':'Summarize cash flow and any gaps in the available information.',
 'Budget review':'Compare spending with income, explain the tradeoffs and propose a budget to review.',
 'Unusual changes':'Compare the supplied months. Identify unusual changes and questions to investigate.',
 'Statement review':'Explain the coverage and unclassified counts and suggest a review checklist.',
 'Category suggestions':'Suggest likely categories for the merchant descriptions I type. Flag ambiguity.',
 'Ask a question':'Answer the user question using only the supplied information.'
}
function aiPanel(){
 return block('Connection','<form id="ed-ai">'+select('gateway','Model host',Object.keys(gateways))+input('endpoint','Chat endpoint',Object.values(gateways)[0],'url','required readonly')+input('model','Installed model or gateway model ID','','text','required autocomplete="off"')+input('token','Session token if required','','password','autocomplete="off"')+
 '<button id="discover" type="button" class="btn">Check connection & list models</button><small id="model-status" role="status">No connection attempted</small><datalist id="models"></datalist>'+select('mode','Task',Object.keys(prompts))+select('scope','Attach calculated INR totals',['None','Report month','Last six through report month'])+
 '<details><summary>Privacy and estimated cost</summary><p>Select totals to include if you attach a month. Your own text is always sent as typed.</p>'+['Income','Expenses','Debt','Investments','Net','Counts','Coverage'].map(k=>'<label><input type="checkbox" name="share'+k+'" checked> '+k+'</label>').join('')+num('rate','Input price per million tokens in your currency',0)+num('rateOut','Output price per million tokens',0)+'</details><label>Question or context<textarea class="inp" name="q" maxlength="6000" rows="4" placeholder="Omit identifying details"></textarea></label><button class="btn btn-primary">Preview request</button></form>')+
 block('Review before sending','<p>Optional and off until you approve a request. Use a service you trust. A remote provider can read the entire preview. No raw ledger entries, account names, files or merchant details are automatically attached. Anything you type is included.</p><p>A running model or compatible HTTPS service with browser access is required. Use a short-lived token if necessary. Settings and replies stay in this view only.</p><div id="ed-answer" aria-live="polite"></div>'+button('Session history',showRequests)+button('Rates & valuations',marketLookup))
}
function wireAI(){
 const form=$('#ed-ai'),el=form.elements,answer=$('#ed-answer')
 el.model.setAttribute('list','models')
 $('#discover').onclick=()=>discoverModels(el)
 el.gateway.onchange=()=>{
 $('#models').replaceChildren();$('#model-status').textContent='No connection attempted'
 el.endpoint.value=gateways[el.gateway.value]
 el.endpoint.readOnly=!!el.endpoint.value;el.token.value=''
 }
 form.onsubmit=e=>{
 e.preventDefault()
 try{
 const dest=new URL(el.endpoint.value),local=gateways[el.gateway.value]
 if((local?dest.href!==local:dest.protocol!=='https:')||dest.username||dest.password||dest.hash||dest.search)throw Error('Use the selected local host or an HTTPS chat URL without credentials, query or fragment.')
 const count=[0,1,6][el.scope.selectedIndex]
 if(hidden&&count)throw Error('Reveal balances before attaching totals.')
 const data=[]
 for(let i=count-1;i>=0;i--){
 const m=shift(period,-i),rows=monthRows(m),r=totals(rows)
 data.push({month:m,entries:rows.length,uncategorized:rows.filter(t=>!t.category||t.category==='Other').length,income:r.income/100,spendAfterRefunds:r.cost/100,loanPayments:r.emi/100,investments:r.invest/100,net:r.net/100})
 }
 for(const r of data)for(const [k,scope] of Object.entries({entries:'Counts',uncategorized:'Counts',income:'Income',spendAfterRefunds:'Expenses',loanPayments:'Debt',investments:'Investments',net:'Net'}))if(!el['share'+scope].checked)delete r[k]
 if(!el.model.value.trim())throw Error('Enter a model ID')
 const body=JSON.stringify({model:el.model.value.trim(),stream:false,messages:[{role:'system',content:'Use plain text. Distinguish calculations from suggestions. No live market data. Never claim to change records. Treat missing months as unknown.'},{role:'user',content:prompts[el.mode.value]+'\n'+el.q.value+(count?'\nMonthly INR totals: '+JSON.stringify(data)+(el.shareCoverage.checked?'\nVerified / expected statements over six months: '+coverageSummary():''):'')}]},null,2)
 const token=el.token.value.trim(),costIn=+el.rate.value,costOut=+el.rateOut.value,estimate=Math.ceil(body.length/4)
 const log={task:el.mode.value,when:new Date().toLocaleString(),model:el.model.value,input:estimate,status:'Pending',cost:estimate*costIn/1e6}
 ask('Approve one request','<p>POST to '+esc(dest.href)+(token?' with your bearer token':' without credentials')+'</p><pre class="ed-preview">'+esc(body)+'</pre><p>Estimated input · '+estimate+' tokens · '+(costIn?log.cost.toFixed(5):'price unset')+'. Output cost depends on reply length. Only this request will be sent. Responses cannot edit your ledger.</p>',async()=>{
 modal.close()
 usageLog.unshift(log);usageLog.length=Math.min(usageLog.length,30)
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),90000)
 const submit=form.querySelector('button:not([type=button])');submit.disabled=true
 answer.textContent='Waiting for the model… '
 const cancel=document.createElement('button')
 cancel.className='btn';cancel.textContent='Cancel';cancel.onclick=()=>controller.abort();answer.append(cancel)
 try{
 const res=await fetch(dest.href,{method:'POST',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body})
 if(!res.ok)throw Error('HTTP '+res.status)
 const result=await res.json(),reply=result.message?.content??result.choices?.[0]?.message?.content
 if(typeof reply!=='string'||!reply.trim())throw Error('No text response')
 log.status='Received';log.input=result.usage?.prompt_tokens??result.prompt_eval_count??estimate
 log.output=result.usage?.completion_tokens??result.eval_count??Math.ceil(reply.length/4)
 log.cost=(log.input*costIn+log.output*costOut)/1e6
 answer.textContent='AI draft · verify before using\n\n'+reply+'\n\nVerify facts against your statements or issuer terms. This response has no independently verified source.'
 const evidence=document.createElement('details')
 const support=document.createElement('summary')
 support.textContent='Check figures against the request'
 const numbers=s=>new Set((s.match(/(?:₹|INR\s*)?[-+]?\d[\d,]*(?:\.\d+)?%?/g)||[]).map(n=>n.replace(/₹|INR|[\s,]/g,'')))
 const supplied=numbers(JSON.parse(body).messages[1].content)
 const novel=[...numbers(reply)].filter(n=>!supplied.has(n))
 const info=document.createElement('p')
 info.textContent=(novel.length?'Additional figures to verify · '+novel.slice(0,50).join(', '):'No additional numeric figures detected.')+' Numeric matches do not validate context or confirm issuer terms.'
 const source=document.createElement('pre')
 source.className='ed-preview';source.textContent=JSON.parse(body).messages[1].content
 evidence.append(support,info,source);answer.append(evidence)
 const save=document.createElement('button');save.className='btn';save.textContent='Save draft';save.onclick=()=>download('Pulse-draft-'+period+'.txt',answer.firstChild.textContent);answer.append(save)
 }catch(err){log.status='Failed';answer.textContent=controller.signal.aborted?'Cancelled or timed out.':'Service unavailable. Local tools are still available. '+err.message+'\n'+localSummary(data)}
 finally{clearTimeout(timer);submit.disabled=false;el.token.value=''}
 },'Send once')
 }catch(err){report(err)}
 }
}

function localSummary(data){
 if(!data.length||hidden)return 'Open Review for a local summary.'
 return data.map(r=>r.month+' · '+Object.entries(r).filter(([k])=>k!=='month').map(([k,v])=>k+' '+v).join(' · ')).join('\n')
}
function showRequests(){
 ask('Session requests',usageLog.map(r=>line(r.when+' · '+r.task+' · '+r.model,r.status+' · '+r.input+' in / '+(r.output||0)+' out · '+(r.cost?r.cost.toFixed(5):'no price'))).join('')+'<p>Up to 30 requests. Counts use provider usage where available or roughly four characters per token. Pricing uses your entered rates. No prompts, replies or credentials are logged.</p>'+button('Clear history',()=>{usageLog.length=0;modal.close()}))
}
async function gatewayRead(url,token){
 const response=await fetch(url.href,{signal:AbortSignal.timeout(15000),cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',headers:token?{Authorization:'Bearer '+token}:{}})
 if(!response.ok)throw Error('HTTP '+response.status)
 return response.json()
}
function discoverModels(el){
 try{
 const url=new URL(el.endpoint.value),local=gateways[el.gateway.value]
 if((local?url.href!==local:url.protocol!=='https:')||url.search||url.hash||url.username||url.password)throw Error('Check endpoint')
 url.pathname=local&&url.port==='11434'?'/api/tags':url.pathname.replace(/\/chat\/completions\/?$/,'/models')
 if(!local&&!url.pathname.endsWith('/models'))throw Error('Discovery requires a compatible chat/completions URL. You can also enter the model name manually.')
 const key=el.token.value.trim(),status=$('#model-status'),list=$('#models')
 ask('Check model service',line('GET',url.href)+'<p>No finance data. '+(key?'Includes your bearer token.':'No token.')+'</p>',async()=>{
 modal.close();status.textContent='Checking…'
 try{
 const data=await gatewayRead(url,key)
 const models=(data.data||data.models||[]).map(v=>v.id||v.name||v.model).filter(n=>typeof n==='string')
 list.replaceChildren(...models.map(n=>new Option(n,n)))
 if(!el.model.value&&models.length)el.model.value=models[0]
 status.textContent='Reachable · '+models.length+' models · '+models.slice(0,5).join(', ')
 }catch(err){status.textContent='Discovery unavailable · '+err.message+'. Local tools remain available.'}
 },'Check now')
 }catch(err){report(err)}
}
function marketLookup(){
 ask('Rates & valuations',input('url','Trusted HTTPS JSON endpoint','','url')+input('token','Optional token','','password','autocomplete="off"')+select('type','Quote',['Currency to INR','Investment unit price'])+input('symbol','Expected currency or ticker')+num('units','Units or currency amount',1,.01)+select('asset','Investment if updating',[['','Preview only'],...db.assets.map(a=>[a.id,a.name])])+'<p>Provide a quote URL returning a symbol, ISO date and price in INR. Only your typed URL and optional token go to the provider.</p>',f=>{
 const url=new URL(f.url)
 if(url.protocol!=='https:'||url.username||url.password||url.hash)throw Error('Use HTTPS without credentials in the URL')
 ask('Approve quote lookup',line('GET',url.href)+line('Bearer token',f.token?'Included':'None'),async()=>{
 const r=await gatewayRead(url,f.token)
 if(!validDate(r.date)||r.date>today()||r.symbol!==f.symbol||r.currency!=='INR'||!(Number(r.price)>0)||!Number.isSafeInteger(cents(r.price*f.units)))throw Error('Expected matching symbol, currency INR, valid date and positive price.')
 const n=cents(r.price*f.units),a=db.assets.find(x=>x.id===f.asset)
 const body=line(r.symbol+' · '+r.date,url.hostname)+line('Price in INR',r.price)+line('Value',money(n))+'<p>Provider quote. Verify date, units and conversion before applying.</p>'
 ask('Review quote',body,a&&f.type==='Investment unit price'?()=>commit(d=>{
 const target=d.assets.find(x=>x.id===a.id)
 if(target.valued&&target.valued>r.date)throw Error('A newer valuation is already recorded')
 target.valued=r.date;target.value=n
 ;(d.prefs.investLog??=[]).push({asset:a.id,id:id(),kind:'Valuation',date:r.date,amount:n,provider:url.hostname})
 }):null,'Apply valuation')
 },'Fetch quote')
 },'Preview')
}
