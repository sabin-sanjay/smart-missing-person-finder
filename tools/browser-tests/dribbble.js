const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge', headless: false })
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } })
  await p.goto('https://dribbble.com/shots/27874976-Finance-Management-Banking-Mobile-App', { waitUntil: 'domcontentloaded', timeout: 45000 })
  await p.waitForTimeout(8000)
  await p.screenshot({ path: '../dribbble/shot.png' })
  const info = await p.evaluate(() => ({
    title: document.title,
    og: document.querySelector('meta[property="og:image"]')?.content,
    imgs: [...document.querySelectorAll('img')].map(i => i.currentSrc || i.src).filter(s => s.includes('cdn.dribbble.com/userupload')).slice(0, 8),
    colors: [...document.querySelectorAll('[class*="color"] a, [class*="color-chip"], .color-chips li, a[href*="color="]')].map(e => e.getAttribute('href') || e.getAttribute('style') || e.textContent.trim()).slice(0, 20),
  }))
  console.log(JSON.stringify(info, null, 1))
  await b.close()
})()
