const {readFileSync}=require('node:fs'),assert=require('node:assert/strict')
const {merchantName,merchantGroups}=new Function(readFileSync(__dirname+'/../src/merchants.js','utf8')+';return {merchantName,merchantGroups}')()
for(const [label,note,expected] of [
 ['SWIGGY.IN','', 'Swiggy'],['UPI/SWIGGY/429','', 'Swiggy'],['Swiggy Instamart','','Swiggy'],
 ['Book My Show','','BookMyShow'],['POS/BOOKMYSHOW123','','BookMyShow'],['Zomato Online','','Zomato'],
 ['UPI','Pay Zomato','Zomato'],['UPI','Swiggy and Zomato','UPI'],['Zomato Swiggy','','Zomato Swiggy'],
 ['LOCAL MART','Swiggy','LOCAL MART'],['Olaa','','Olaa'],['Superamazon','','Superamazon'],['रेल यात्रा','','रेल यात्रा']
])assert.equal(merchantName({name:label,note},new Map()),expected)
assert.equal(merchantName({name:'  sWiGgy '},new Map([['swiggy','Other']])),'Other')
const types=['Expense','Income','Refund','Transfer','Loan payment','Investment']
let net=0
const rows=Array.from({length:100000},(_,i)=>{
 const type=types[i%6],amount=100+i
 net+=type==='Expense'?amount:type==='Refund'?-amount:0
 return {type,amount,date:'2026-01-01',name:'POS merchant '+i%379}
})
const groups=merchantGroups(rows,new Map())
assert.equal(groups.reduce((n,g)=>n+g.net,0),net)
assert.equal(groups.length,379)
console.log('PASS merchant labels, ambiguous names, exclusions, 100000 in-memory rows and 379 groups')
