 // Only reached for an empty ledger in homeStudio().
 const [account,statement,restoreButton]=intro.querySelectorAll('button')
 intro.innerHTML=`<small>WELCOME TO MC PULSE &nbsp; / &nbsp; OFFLINE</small>
 <h2>How would you like to begin?</h2>
 <p>Your records stay in this browser. No bank login required.</p>
 <div class="paths">
 <button type="button" aria-expanded="false"><b>Start fresh</b><span>Add your first account</span></button>
 <a href="./welcome/demo.html" target="_blank" rel="noopener"><b>Explore demo ↗</b><span>Try fictional transactions</span></a>
 <button type="button"><b>Restore backup</b><span>Review a saved ledger</span></button>
 </div>
 <div class="first-steps" hidden id="first-steps"><p>Use a nickname and the balance just before your first transaction. Then review a statement or use Add Entry. Save an encrypted backup after checking the totals.</p></div>
 <div class="welcome-foot"><a href="./guide/">Setup guide</a> · <a href="./guide/#check">Check storage</a> · <a href="./classic.html">Older records</a></div>`
 const steps=intro.querySelector('.first-steps')
 steps.append(account,statement)
 const [start,resume]=intro.querySelectorAll('.paths button')
 start.setAttribute('aria-controls',steps.id)
 start.onclick=()=>{steps.hidden=!steps.hidden;start.setAttribute('aria-expanded',String(!steps.hidden));if(!steps.hidden)account.focus()}
 resume.onclick=()=>restoreButton.click()
 hero.before(intro)
