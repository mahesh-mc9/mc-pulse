 // Hosted dashboard only. The existing ledger remains the source of truth.
 const guide=document.createElement('details')
 guide.className='card ledger-guide'
 const last=db.prefs.backupAt
 guide.innerHTML='<summary>Ledger check & shortcuts</summary><div class="check-grid"></div><p>Cash now uses opening balances and posted movements through today for liquid accounts. Commitments include scheduled outflows over the next 30 days. Unrecorded expenses can change the result.</p><p>Press Ctrl or ⌘ + K to search, Esc to close a dialog. Display has motion and spacing controls.</p><div class="guide-buttons"></div><p><a href="./guide/#restore">Switch versions safely</a> · <a href="./guide/#updates">What’s new</a></p>'
 const actions=guide.querySelector('.guide-buttons')
 const list=guide.querySelector('.check-grid')
 function showProgress(){
  if(!guide.open||locked)return
  const c=coverage()
  list.replaceChildren()
  const privateMode=document.documentElement.classList.contains('privacy-on')
  for(const [label,value] of [
   ['1 · Add account',db.accounts.length?'Added':'To do'],
   ['2 · Record entries',db.entries.length?'Recorded':'To do'],
   ['3 · Check statements',c.expected?c.verified+' of '+c.expected+' expected account-months verified over six months ending '+c.months.at(-1):'No statements expected'],
   ['4 · Back up',last?'Last request '+last+' · verify the file':'No backup request recorded']
  ]){
   const item=document.createElement('div'),title=document.createElement('b')
   title.textContent=label
   item.append(title,document.createTextNode(privateMode?'••••':value))
   list.append(item)
  }
 }
 guide.addEventListener('toggle',showProgress)
 for(const [label,fn] of [['Find a tool',()=>openPalette()],['Statements',()=>{desk='Import';openPulse('Desk')}],['Backup & recovery',()=>{desk='Safety';openPulse('Desk')}],['Display',()=>{desk='Display';openPulse('Desk')}]]) {
  const item=document.createElement('button')
  item.type='button';item.className='btn';item.textContent=label;item.onclick=fn;actions.append(item)
 }
 launch.after(guide)
