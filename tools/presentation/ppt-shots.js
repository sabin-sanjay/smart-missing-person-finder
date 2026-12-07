// Takes phone-size screenshots of the app for the presentation.
const { chromium } = require('playwright-core')
const fs = require('fs')
const OUT = '../ppt/shots/'
fs.mkdirSync(OUT, { recursive: true })
const BASE = 'http://localhost:4173'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, geolocation: { latitude: 13.0827, longitude: 80.2707 }, permissions: ['geolocation'] })
  const p = await ctx.newPage()
  async function go(path, name, extra = 4000) {
    for (let i = 0; i < 30; i++) { try { await p.goto(BASE + path, { waitUntil: 'load', timeout: 60000 }); break } catch { await wait(1500) } }
    await wait(extra)
    await p.screenshot({ path: OUT + name + '.png' })
    console.log('shot', name)
  }
  await go('/', 'browse', 6000)
  // first case link on Browse
  const href = await p.locator('a[href^="/case/"]').first().getAttribute('href').catch(() => null)
  console.log('case link', href)
  await go('/map', 'map', 9000)
  if (href) {
    await go(href, 'case', 6000)
  }
  await go('/pets', 'pets', 5000)
  await go('/post', 'post', 4000)
  await go('/login', 'login', 3000)

  // safety card filled in
  await go('/safety-card', 'safety-form', 3000)
  const inputs = p.locator('form input')
  await inputs.nth(0).fill('Arun Kumar'); await inputs.nth(1).fill('8')
  await inputs.nth(2).fill('Priya (mother)'); await inputs.nth(3).fill('+91 98765 43210')
  await p.locator('form button[type=submit]').click()
  await wait(3000)
  const src = await p.locator('section img').first().getAttribute('src')
  const data = await p.evaluate(async (u) => { const r = await fetch(u); const bl = await r.blob(); return await new Promise((res) => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(bl) }) }, src)
  fs.writeFileSync(OUT + 'safety-card.png', Buffer.from(data.split(',')[1], 'base64'))
  // Tamil version of Browse
  await p.evaluate(() => localStorage.setItem('lang', 'ta'))
  await go('/', 'browse-ta', 6000)
  await p.evaluate(() => localStorage.setItem('lang', 'en'))
  await b.close()
})()
