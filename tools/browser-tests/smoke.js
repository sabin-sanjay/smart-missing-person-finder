const { chromium } = require('playwright-core')
;(async () => {
  const base = process.argv[2], out = process.argv[3]
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1 })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  for (const [n, u] of [['home', '/'], ['case', '/case/4505bd55-997e-4c44-93da-e07ef06d163b'], ['map', '/map'], ['login', '/login'], ['who', '/who-is-this'], ['report', '/report']]) {
    errs.length = 0
    await p.goto(base + u, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {})
    await p.waitForTimeout(1500)
    const crashed = await p.locator('text=Unexpected Application Error').count()
    await p.screenshot({ path: `${out}/live-${n}.png`, fullPage: false })
    console.log(n.padEnd(7), crashed ? 'CRASH' : 'ok', errs.join(' | ').slice(0, 150))
  }
  await b.close()
})()
