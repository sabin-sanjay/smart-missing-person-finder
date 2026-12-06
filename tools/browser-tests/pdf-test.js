const { chromium } = require('playwright-core')
;(async () => {
  const [base, out] = process.argv.slice(2)
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ acceptDownloads: true })
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  const [dl] = await Promise.all([
    p.waitForEvent('download', { timeout: 30000 }),
    p.evaluate(async () => {
      const { downloadCasePdf } = await import('/src/lib/casePdf.js')
      await downloadCasePdf({ id: '00000000-0000-0000-0000-000000000000', full_name: 'Sample Person', age: 9, gender: 'male',
        status: 'active', last_seen_at: new Date().toISOString(), last_seen_lat: 13.06, last_seen_lng: 80.23, created_at: new Date().toISOString(),
        alert_radius_km: 2, description: 'Blue shirt, black shorts.' })
    }),
  ])
  await dl.saveAs(out + '/sample-case.pdf')
  console.log('PDF made:', dl.suggestedFilename(), '| errors:', errs.length ? errs : 'none')
  await b.close()
})()
