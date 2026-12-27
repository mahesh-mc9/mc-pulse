const fs=require('node:fs'),assert=require('node:assert/strict')
const modules=['model','views','merchants','imports','control','intelligence','wealth','recovery'].concat('workspace','planning','review').map(k=>'../src/'+k)
const code=modules.map(k=>fs.readFileSync(__dirname+'/'+k+'.js','utf8')).join('\n;\n')
new Function('assert',"const edition='Offline',money=n=>String(n),accList=()=>db.accounts.map(a=>[a.id,a.name]);const window={};let db,period='2026-03';"+code+'\n;('+checks.toString()+')()')(assert)
function checks(){
 db=empty()
 const dates=Array.from({length:240},(_,i)=>shift(period,-i)+'-01')
 db.accounts=Array.from({length:100},(_,i)=>({name:'Account '+i,id:'a'+i,kind:i<50?'Bank':'Credit card',opening:100000,limit:500000,day:10}))
 db.entries=Array.from({length:100000},(_,i)=>({id:'t'+i,name:'Shop '+(i%10000),date:dates[i%240],account:'a'+(i%100),amount:i%999+1,category:'Food',type:'Expense',batch:'s'+Math.floor(i/100)}))
 db.prefs.checks=Array.from({length:1000},(_,i)=>({name:'Account '+(i%100),account:'a'+(i%100),from:dates[Math.floor(i/100)],to:due({day:31},dates[Math.floor(i/100)].slice(0,7)),valid:true,difference:0,issues:0,ledgerGap:0,openingGap:0}))
 validate(db)
 assert.equal(coverageSummary(),'600 / 600')
 assert.equal(searchLedger('expenses above 5').hits.length,db.entries.filter(t=>t.amount>500).length)
 const previous=db
 const card={...db.entries[0],id:'pay',name:'Bank payment',type:'Transfer',to:'a51'}
 db={...db,entries:[...db.entries,card],prefs:structuredClone(db.prefs)}
 expireReviews(previous,db)
 assert.equal(coverageSummary(),'598 / 600')
 assert.deepEqual(searchLedger('card payments March').hits,[card])
 assert.equal(searchLedger('Expenses March 2026').hits.length,417)
 assert.equal(classifyRecord('Swiggy Instamart').category,'Groceries')
 db.prefs.learned=[{key:'swiggy instamart',category:'House'}]
 assert.equal(classifyRecord('SWIGGY   Instamart').category,'House')
 assert.equal(searchLedger('expenses 2006-04').hits.length,416)
 console.log('PASS 100k entries, 10k names, 100 accounts including 50 cards, 240 months, 1k batches and coverage checks, search and rule precedence')
}
