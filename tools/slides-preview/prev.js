const path = require('path'), fs = require('fs')
const { chromium } = require(path.resolve(__dirname, '../pw/node_modules/playwright-core'))
const deck = path.resolve(__dirname, '../deck')
const ids = process.argv.slice(2)
const css = `* { margin: 0 } body { font: 32px/1.2 sans-serif } body > section { width: 1920px !important; height: 1080px !important; overflow: hidden !important; box-sizing: border-box !important; position: relative; isolation: isolate } section[hidden], aside, noscript { display: none !important } h1 { font-size: 96px; font-weight: 600 } h2 { font-size: 64px; font-weight: 600 } h3 { font-size: 44px; font-weight: 600 } p, li, h1, h2, h3, td, th { overflow-wrap: break-word; text-wrap: pretty } table { width: 100%; border-collapse: separate; border-spacing: 0; border: solid #0003; border-width: 2px 0 0 2px } th, td { padding: .35em .6em; text-align: left; border: solid #0003; border-width: 0 2px 2px 0 } x-shape, x-icon, x-embed { display: block } x-embed { background: #8884 !important }`
const html = `<!doctype html><html><head><style>${css}</style><link rel="stylesheet" href="/project/deck.css"></head><body>${ids.map(i => fs.readFileSync(path.join(deck, 'project/slides', i + '.html'), 'utf8')).join('\n')}</body></html>`
;(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--host-resolver-rules=MAP * ^NOTFOUND'] })
  const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1920, height: 1080 } })
  const p = await ctx.newPage()
  let first = true
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url())
    if (r.request().isNavigationRequest()) { if (!first) return r.abort('aborted'); first = false; return r.fulfill({ contentType: 'text/html', body: html }) }
    if (u.pathname === '/project/deck.css') return r.fulfill({ contentType: 'text/css', body: fs.readFileSync(path.join(deck, 'project/deck.css'), 'utf8') })
    return r.abort('aborted')
  })
  await p.goto('http://deck.local/')
  for (const id of ids) {
    const s = p.locator('#' + id)
    await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(250)
    await s.screenshot({ path: path.join(__dirname, id + '.png'), animations: 'disabled', scale: 'css' })
  }
  await b.close()
})()
