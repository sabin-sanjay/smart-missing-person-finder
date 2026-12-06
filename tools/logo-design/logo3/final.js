// FINAL Lumen logo: "the flame of hope".
//  - a flame of light ("Lumen" = light, hope)
//  - a person cut out of it (the missing person at the heart of the app)
//  - turned upside down, the flame is a map pin (the place they were last seen)
// Colours: the app's maroon -> red -> orange gradient (Nixtio design).
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const G = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>`
const person = `<g fill="#000"><circle cx="256" cy="282" r="38"/><path d="M186 392 Q186 334 256 334 Q326 334 326 392 Q326 400 318 400 L194 400 Q186 400 186 392 Z"/></g>`
const flame = `<path d="M256 52 C268 112 330 152 372 214 C398 252 410 286 410 318 C410 404 342 466 256 466 C170 466 102 404 102 318 C102 258 136 214 170 176 C176 214 196 238 222 248 C210 186 222 112 256 52 Z"/>`
const flicker = `<path d="M318 196 C344 226 360 254 362 284" fill="none" stroke="#D7B29C" stroke-width="14" stroke-linecap="round"/>`
function mark(s) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})"><g fill="#fff" mask="url(#m)">${flame}</g>${flicker}</g>`
}
const svg = (s, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${G}<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/>${person}</mask></defs><rect width="512" height="512" ${round ? 'rx="112"' : ''} fill="url(#g)"/>${mark(s)}</svg>`
const files = { 'logo.svg': svg(0.86, true), 'logo-square.svg': svg(0.86, false), 'logo-maskable.svg': svg(0.68, false) }
for (const [n, c] of Object.entries(files)) fs.writeFileSync(n, c)
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage()
  const uri = (f) => `data:image/svg+xml;base64,${Buffer.from(files[f]).toString('base64')}`
  async function png(f, size, out) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>*{margin:0}</style><img src="${uri(f)}" width="${size}" height="${size}">`)
    await p.screenshot({ path: out, omitBackground: true })
  }
  await png('logo.svg', 512, 'pwa-512x512.png'); await png('logo.svg', 192, 'pwa-192x192.png')
  await png('logo-maskable.svg', 512, 'pwa-maskable-512x512.png'); await png('logo-square.svg', 180, 'apple-touch-icon.png')
  await p.setViewportSize({ width: 800, height: 280 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#fff;display:flex;gap:26px;align-items:center">
    <img src="${uri('logo.svg')}" width="220"><img src="${uri('logo.svg')}" width="96"><img src="${uri('logo.svg')}" width="48"><img src="${uri('logo.svg')}" width="24">
    <img src="${uri('logo-maskable.svg')}" width="150" style="border-radius:50%">
    <div style="display:flex;align-items:center;gap:8px;background:#5F0502;padding:10px 14px;border-radius:14px"><img src="${uri('logo.svg')}" width="32"><span style="font:600 20px sans-serif;color:#fff">Browse</span></div></body>`)
  await p.screenshot({ path: 'preview.png' })
  await b.close()
})()
