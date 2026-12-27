const assert = require('node:assert/strict')
const {once} = require('node:events')
const {edition} = require('../project.json')
const server = require('../serve.cjs')

async function test() {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const url = 'http://127.0.0.1:' + server.address().port
    const response = await fetch(url + '/')
    assert.equal(response.status, 200)
    const result = await response.text()
    assert.ok(result.includes('<title>' + edition + ' · '))
    assert.ok(result.includes('function workspace()'))
    assert.ok(!result.includes("navigator.serviceWorker.register('./sw.js')"))
    assert.equal((await fetch(url + '/project.json')).status, 404)
    console.log('PASS local development preview for', edition)
  } finally {
    server.close()
  }
}
test().catch(err => { console.error(err); process.exitCode = 1 })
