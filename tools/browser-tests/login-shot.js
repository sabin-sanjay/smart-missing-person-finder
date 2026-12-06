const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 1 })
  for (let i = 0; i < 20; i++) { try { await p.goto('http://localhost:4173/login', { waitUntil: 'load' }); break } catch { await new Promise(r => setTimeout(r, 1000)) } }
  await p.waitForTimeout(3000)
  await p.screenshot({ path: '../crystal/login.png' }); await b.close()
})()
