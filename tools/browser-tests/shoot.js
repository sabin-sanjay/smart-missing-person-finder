// Logs in to the local app as a given user and screenshots pages.
// usage: node shoot.js <email> <password> <outPrefix> <path1> [path2 ...]
const { chromium } = require('playwright-core')

;(async () => {
  const [email, password, prefix, ...paths] = process.argv.slice(2)
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true })
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message))
  await page.goto('http://localhost:5173/login')
  await page.fill('input[type=email]', email)
  await page.fill('input[type=password]', password)
  await page.click('button[type=submit]')
  await page.waitForTimeout(3000)
  for (const p of paths) {
    await page.goto('http://localhost:5173' + p)
    await page.waitForTimeout(3500)
    const name = `${prefix}${p.replace(/[^a-z0-9]+/gi, '_')}.png`
    await page.screenshot({ path: name, fullPage: true })
    console.log('saved', name)
  }
  await browser.close()
})()
