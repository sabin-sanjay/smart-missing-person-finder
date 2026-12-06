const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const errs = []
  for (const [name, w, h] of [['phone', 390, 844], ['desktop', 1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } })
    p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(process.argv[2], { waitUntil: 'networkidle', timeout: 30000 })
    if (name === 'desktop') await p.locator('.tab-top').nth(1).hover()   // hover "Map"
    await p.waitForTimeout(700)
    await p.screenshot({ path: `${process.argv[3]}/resp-${name}.png` })
    await p.close()
  }
  console.log('errors:', errs.length ? errs : 'none')
  await b.close()
})()
