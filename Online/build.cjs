// Assemble this edition entirely from its own source files. No network or packages.
const fs = require('node:fs')
const path = require('node:path')
const project = require('./project.json')

const local = file => path.join(__dirname, file)
const read = file => fs.readFileSync(local(file), 'utf8').replaceAll('\r\n', '\n')

// Include the notices even when the HTML is distributed without the source folder.
const noticeFiles = [
  ['LICENSE', 'MIT License'],
  ['PRIVACY.md', 'Privacy'],
  ['DISCLAIMER.md', 'Financial disclaimer'],
  ['SECURITY.md', 'Security reporting'],
  ['CONTRIBUTING.md', 'Contributing'],
  ['THIRD_PARTY_NOTICES.md', 'Third-party notices'],
  ['vendor/LICENSE.txt', 'Apache License 2.0']
]
function renderNotices(){
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return noticeFiles.map(([file, label]) => {
    const text = read(file)
    const body = file.endsWith('.md')
      ? text.replace(/^# [^\n]*\n+/, '').replace(/^\x60{3}\w*\n?/gm, '')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, title, target) =>
          target.startsWith('https://') ? title + ' (' + target + ')' : title)
        .trim().split(/\n\n+/).map(part => part.startsWith('## ')
          ? '<h3>' + escape(part.slice(3)) + '</h3>'
          : '<p>' + escape(part) + '</p>').join('')
      : '<pre>' + escape(text) + '</pre>'
    return '<details data-notice="' + file + '"><summary>' + escape(label) + '</summary>' + body + '</details>'
  }).join('\n')
}

function render() {
  const libraries = {}
  for (const file of ['xlsx.js', 'pdf.mjs', 'worker.mjs']) {
    libraries[file] = fs.readFileSync(local('vendor/' + file)).toString('base64')
  }
  const ui = project.bridge.map(read).join('\n')
  const modules = project.app.map(read).join('\n;\n')
  const tools = project.features.map(read).join('\n')
  const script = '(()=>{\n' + ui + '\n' + modules + tools + '\n})();'
  // Parse the two browser scopes before replacing the working standalone file.
  new Function(read('ui/dashboard.js'))
  new Function(script)
  const runtime = read('src/portable.js') + 'globalThis.vendor=' +
    JSON.stringify(libraries) + ';\n' + script
  const html = read('ui/shell.html').replace(/\{\{([a-zA-Z0-9./_-]+)\}\}/g,
    (_, key) => key === 'notices' ? renderNotices() : key === 'runtime' ? runtime.replace(/<\/script/gi, '<\\/script') : key === 'markurl' ? 'data:image/svg+xml;base64,'+Buffer.from(read('ui/mark.svg')).toString('base64') : read(key))
  if (!html.includes(read('LICENSE').trim()) || !html.includes('function workspace()') || !html.includes('id="embedded-vault">null</script>')) {
    throw Error('Incomplete dashboard or unexpected embedded data')
  }
  return html
}

if (require.main === module) {
  const content = render()
  const file = local(project.output)
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(file, 'utf8') !== content) throw Error('Run node build.cjs to update ' + project.output)
    console.log('Verified', project.output)
  } else {
    const temp = file + '.' + process.pid + '.tmp'
    fs.writeFileSync(temp, content, {flag: 'wx'})
    fs.renameSync(temp, file)
    console.log('Built', project.output)
  }
}
module.exports = {render, noticeFiles}
