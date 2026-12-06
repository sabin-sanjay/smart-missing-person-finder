// Opens a public case page, taps "Share poster", saves the downloaded poster + a page screenshot.
const { chromium } = require('playwright-core')
;(async () => {
  const [url, out] = process.argv.slice(2)
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 1.5, acceptDownloads: true })
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }) })
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message))
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE:', m.text()) })
  await page.goto(url)
  await page.waitForTimeout(3000)
  await page.screenshot({ path: out + '-page.png', fullPage: true })
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.getByRole('button', { name: /share poster/i }).click(),
  ])
  await download.saveAs(out + '-poster.jpg')
  console.log('poster saved:', download.suggestedFilename())
  await browser.close()
})()
