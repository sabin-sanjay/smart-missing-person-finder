const { chromium } = require('playwright-core')
;(async () => {
  const [base, out] = process.argv.slice(2)
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ viewport: { width: 330, height: 860 }, deviceScaleFactor: 2 })
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  const fade = await p.evaluate(() => { const el = document.querySelector('.fade-x'); return el ? [el.className.includes('fade-right'), el.scrollWidth > el.clientWidth] : null })
  await p.locator('.nav-circle').first().click()   // switch to Map
  await p.waitForTimeout(90)                      // catch the icon mid-blur
  const mid = await p.evaluate(() => getComputedStyle(document.querySelector('.nav-active svg')).filter)
  await p.waitForTimeout(500)
  const end = await p.evaluate(() => getComputedStyle(document.querySelector('.nav-active svg')).filter)
  console.log('filter chips fade on the right (and can scroll):', fade, '| icon filter mid-swap:', mid, '| after:', end)
  console.log('errors:', errs.length ? errs : 'none')
  await b.close()
})()
