const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  await p.goto('http://localhost:4173/', { waitUntil: 'networkidle' })
  await p.waitForTimeout(2500)
  await p.screenshot({ path: 'home-top.png', clip: { x: 0, y: 0, width: 390, height: 120 } })
  await b.close()
})()
