const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  for (const [url, out] of [['/', 'c-home.png'], ['/post', 'c-post.png'], ['/map', 'c-map.png']]) {
    await p.goto('http://localhost:4173' + url, { waitUntil: 'load' })
    await p.waitForTimeout(4000)
    await p.screenshot({ path: out })
  }
  await b.close()
})()
