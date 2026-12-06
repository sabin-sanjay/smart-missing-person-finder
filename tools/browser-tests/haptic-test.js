// Checks that tapping a red button and a menu button calls navigator.vibrate
const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ viewport: { width: 400, height: 860 } })
  await p.addInitScript(() => { window.__buzz = []; navigator.vibrate = (x) => { window.__buzz.push(x); return true } })
  await p.goto(process.argv[2], { waitUntil: 'networkidle' })
  await p.getByRole('link', { name: /report sighting/i }).first().click({ noWaitAfter: true }).catch(e => console.log('no report link', e.message))
  await p.waitForTimeout(800)
  await p.locator('.nav-circle').first().click().catch(e => console.log('no nav', e.message))
  await p.waitForTimeout(500)
  console.log('vibrations recorded:', JSON.stringify(await p.evaluate(() => window.__buzz)))
  await b.close()
})()
