function filterManual(root){
 const field=root.querySelector('input'),items=[...root.querySelectorAll('details')]
 const count=root.querySelector('[role=status]')
 function filter(){
 const terms=field.value.trim().toLowerCase().split(/\s+/)
 let hits=0
 for(const item of items){
 const text=item.textContent.toLowerCase()
 item.hidden=terms.join(" ")==="advanced tools"?!text.includes("advanced tools"):!terms.every(term=>text.includes(term))
 if(!item.hidden)hits++
 }
 count.textContent=hits?hits+' topics · Select a title to read':'No match. Try “account”, “backup” or “Settings”.'
 }
 field.addEventListener('input',filter)
 filter()
}
filterManual(document.querySelector('.mc-book'))
