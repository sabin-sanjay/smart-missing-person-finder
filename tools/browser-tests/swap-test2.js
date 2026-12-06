const { chromium } = require('playwright-core')
;(async () => {
  const [base] = process.argv.slice(2)
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ viewport: { width: 390, height: 860 } })
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  // record the icon's blur every few ms right after the tab switches
  await p.evaluate(() => {
    window.__blur = []
    new MutationObserver(() => {
      const svg = document.querySelector('.nav-active svg')
      if (!svg || window.__started) return
      window.__started = true
      const t0 = performance.now()
      const tick = () => { window.__blur.push([Math.round(performance.now() - t0), getComputedStyle(svg).filter]); if (performance.now() - t0 < 400) requestAnimationFrame(tick) }
      tick()
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await p.locator('.nav-circle').first().click()
  await p.waitForTimeout(1500)
  const samples = await p.evaluate(() => window.__blur)
  console.log('blur over time (ms, filter):', samples.filter((_, i) => i % 3 === 0).slice(0, 8).map(s => s.join(' ')).join(' | '))
  await b.close()
})()
