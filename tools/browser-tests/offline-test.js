const { chromium } = require('playwright-core')
;(async () => {
  const [base, out] = process.argv.slice(2)
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 } })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  await ctx.setOffline(true)
  const offlineCheck = await p.evaluate(async () => {
    const q = await import('/src/lib/offlineQueue.js')
    await q.queueSighting({ userId: 'test', case_id: 'test', seen_at: new Date().toISOString(), lat: 13, lng: 80, notes: 'test', photo: null })
    return { networkErr: q.isNetworkError(new TypeError('Failed to fetch')), count: await q.pendingCount() }
  })
  await p.waitForTimeout(500)
  const banner = await p.locator('text=/waiting for internet/i').first().textContent().catch(() => 'NOT SHOWN')
  await p.screenshot({ path: out + '/offline.png' })
  // clean up the fake report
  await p.evaluate(() => new Promise((r) => { const d = indexedDB.deleteDatabase('lumen'); d.onsuccess = d.onerror = d.onblocked = r }))
  console.log('detects no-internet error:', offlineCheck.networkErr, '| reports waiting:', offlineCheck.count, '| note shown:', banner.trim())
  console.log('errors:', errs.length ? errs : 'none')
  await b.close()
})()
