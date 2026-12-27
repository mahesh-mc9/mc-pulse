const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {edition, output} = require('../project.json')
const root = path.resolve(__dirname, '..')
const {noticeFiles}=require('../build.cjs')
const docs=noticeFiles.map(([file])=>file).filter(file=>!file.startsWith('vendor/'))
const fresh = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-pulse-build-'))
try {
  for (const name of [...docs, 'build.cjs', 'project.json', 'src', 'styles', 'vendor', 'ui']) {
    fs.cpSync(path.join(root, name), path.join(fresh, name), {recursive:true})
  }
  const build = () => {
    execFileSync(process.execPath, ['build.cjs'], {cwd:fresh})
    return fs.readFileSync(path.join(fresh, output), 'utf8')
  }
  const page = build()
  assert.equal(page, fs.readFileSync(path.join(root, output), 'utf8'), 'Rebuild the standalone HTML')
  assert.ok(page.includes('<title>' + edition + ' · '))
  assert.ok(!page.includes('function sampleData()'))
  assert.equal(require('../package.json').license,'MIT')
  assert.ok(page.includes('Copyright (c) 2026 Mahesh'))
  assert.ok(page.includes('Copyright 2024 Mozilla Foundation'))
  assert.ok(page.includes('Copyright (C) 2012-present   SheetJS LLC'))
  for(const [file] of noticeFiles)assert.ok(page.includes('data-notice="'+file+'"'))
  for(const file of ['LICENSE','vendor/LICENSE.txt']){
    const text=fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n')
    assert.ok(page.includes(text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')))
  }
  if(fs.existsSync(path.join(root,'..','Offline','project.json'))&&fs.existsSync(path.join(root,'..','Online','project.json'))){
    for(const file of docs)assert.equal(fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n'),fs.readFileSync(path.join(root,'..',file),'utf8').replaceAll('\r\n','\n'),file+' differs from repository root')
  }
  assert.equal(page.includes('function aiPanel()'), edition === 'Online')
  assert.equal(page.includes('function syncCloud('), edition === 'Online')
  if (edition === 'Offline') assert.ok(!page.includes('fetch('))
  fs.appendFileSync(path.join(fresh, 'styles/workspace.css'), '\n/* project edit check */\n')
  assert.ok(build().includes('/* project edit check */'))
  console.log('PASS independent source build, edition isolation and stylesheet edit')
} finally {
  if (path.dirname(fresh) === path.resolve(os.tmpdir()) && path.basename(fresh).startsWith('mc-pulse-build-')) {
    fs.rmSync(fresh, {recursive:true,force:true})
  }
}
