function accountCard(a,buttons){
 const n=balance(a,endRows())
 const tone={'Bank':'vc-bank','Credit card':'vc-c2','Wallet':'vc-lp','Cash':'vc-c1'}[a.kind]||'vc-bank'
 const credit=a.limit?`<div class="pulse-pair"><span>Available credit</span><b>${money(a.limit+n)}</b></div>${bar(-n,a.limit)}`:''
 return `<article class="pulse-account" data-amount-id="${a.id}">
 <div class="vc ${tone}" style="--card-hue:${(199+db.accounts.findIndex(x=>x.id===a.id)*137.508)%360}">
 <div class="pulse-pair"><b>${esc(a.name)}</b><span>${esc(a.kind)}</span></div>
 <div class="pulse-pair"><div class="vc-chip"></div><span>${a.last?'•••• '+esc(a.last):''}</span></div>
 <div class="pulse-pair"><strong class="tab">${money(n)}</strong><span>${a.day?'Due '+esc(fmtDay(due(a,period))):'Balance'}</span></div>
 ${credit}</div>
 <div class="pulse-actions">${button('Reconcile',()=>reconcile(a))}${buttons}</div></article>`
}
