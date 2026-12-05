// FINAL Lumen logo: "the Diya".
//  - a diya, the Indian oil lamp: "Lumen" = light, lighting the way home
//  - its flame is a map pin with a hole: light + location in one shape
//  - a warm glow behind the flame: hope
// Colours: the app's maroon -> red -> orange gradient (Nixtio design).
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const defs = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFE1B8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE1B8" stop-opacity="0"/></radialGradient></defs>`
function mark(s) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})">
    <circle cx="256" cy="214" r="160" fill="url(#glow)"/>
    <path d="M256 56 C304 132 336 182 336 232 A80 80 0 0 1 176 232 C176 182 208 132 256 56 Z" fill="#fff"/>
    <circle cx="256" cy="234" r="32" fill="#B72E0D"/>
    <path d="M88 330 L424 330 Q412 448 256 456 Q100 448 88 330 Z" fill="#fff"/>
    <path d="M420 330 L466 306 Q456 354 408 368 Z" fill="#fff"/>
    <path d="M88 330 L424 330" stroke="#D7B29C" stroke-width="12" stroke-linecap="round"/>
    <circle cx="192" cy="384" r="12" fill="#B72E0D"/><circle cx="256" cy="398" r="12" fill="#B72E0D"/><circle cx="320" cy="384" r="12" fill="#B72E0D"/>
  </g>`
}
const svg = (s, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}<rect width="512" height="512" ${round ? 'rx="112"' : ''} fill="url(#g)"/>${mark(s)}</svg>`
const files = { 'logo.svg': svg(0.92, true), 'logo-square.svg': svg(0.92, false), 'logo-maskable.svg': svg(0.7, false) }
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
