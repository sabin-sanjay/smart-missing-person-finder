const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  await p.goto('http://localhost:4173/', { waitUntil: 'load' }); await p.waitForTimeout(4000)
  await p.locator('.bk-panel').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(800)
  await p.screenshot({ path: 'c-hero.png' }); await b.close()
})()
