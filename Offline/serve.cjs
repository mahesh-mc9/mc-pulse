// Loopback development preview. Rebuild on refresh without overwriting the release.
const http = require('node:http')
const {render} = require('./build.cjs')
const {port, edition} = require('./project.json')

const server = http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET' || !['/', '/index.html'].includes(req.url)) {
    return res.writeHead(404).end()
  }
  try {
    // The dev server always serves fresh source. Do not register a cache worker.
    const page = render().replace(/^if\(location\.protocol!=='file:'.+serviceWorker\.register.+$/m, '')
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(page)
  } catch (err) {
    console.error(err)
    res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'}).end(err.message)
  }
})
if (require.main === module) {
  server.listen(port, '127.0.0.1', () => {
    console.log('MC Pulse ' + edition + ' preview at http://127.0.0.1:' + port)
    console.log('Refresh after editing source. Press Ctrl+C to stop.')
  })
}
module.exports = server
