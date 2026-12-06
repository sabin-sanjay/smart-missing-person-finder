const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, geolocation: { latitude: 13.06, longitude: 80.23 }, permissions: ['geolocation'] })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  const base = 'http://localhost:4173'
  for (const [name, path, full] of [['home', '/', true], ['map', '/map', false], ['pets', '/pets', false], ['login', '/login', false], ['post', '/post', false]]) {
    await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
    if (name === 'map') { const pin = p.locator('.map-pin').first(); if (await pin.count()) { await pin.click(); await p.waitForTimeout(600) } }
    await p.screenshot({ path: `look-${name}.png`, fullPage: full })
  }
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1000)
  const href = await p.locator('a[href^="/case/"]').first().getAttribute('href')
  await p.goto(base + href, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
  await p.screenshot({ path: 'look-case.png', fullPage: true })
  console.log('errors:', errs.length ? errs : 'none')
  await b.close()
})()
