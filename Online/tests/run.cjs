const {execFileSync}=require('node:child_process')
const path=require('node:path')
for(const suite of ['test','five-test','merchant-unit','scale','contracts','project','preview']){
  execFileSync(process.execPath,[path.join(__dirname,suite+'.cjs')],{stdio:'inherit'})
}
