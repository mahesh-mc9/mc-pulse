
boot().catch(e=>{document.getElementById('app').textContent='Unable to open the database. Your saved data has not been cleared. '+e.message;report(e)})
if(location.protocol!=='file:'&&'serviceWorker' in navigator&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js')

