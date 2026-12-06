// FINAL Lumen logo: a magnifying glass with a person inside (= searching
// for a missing person) and a curved shine on the glass (= "Lumen", light).
// Colours: the app's maroon -> red -> orange gradient (Nixtio design).
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const defs = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient></defs>`
function mark(s) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})">
    <circle cx="236" cy="230" r="128" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-width="36"/>
    <path d="M330 324 L404 398" stroke="#fff" stroke-width="50" stroke-linecap="round"/>
    <path d="M160 190 A92 92 0 0 1 206 146" fill="none" stroke="#D7B29C" stroke-width="16" stroke-linecap="round"/>
    <circle cx="236" cy="206" r="36" fill="#fff"/>
    <path d="M170 300 Q170 252 236 252 Q302 252 302 300 Q302 306 296 306 L176 306 Q170 306 170 300 Z" fill="#fff"/>
  </g>`
}
const svg = (inner, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}<rect width="512" height="512" ${round ? 'rx="112"' : ''} fill="url(#g)"/>${inner}</svg>`
const files = {
  'logo.svg': svg(mark(1.04), true),          // favicon, top bar, general use
  'logo-square.svg': svg(mark(1.04), false),  // iPhone (it rounds the corners itself)
  'logo-maskable.svg': svg(mark(0.8), false), // Android round crop: kept inside the safe zone
}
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
  await png('logo.svg', 512, 'pwa-512x512.png')
  await png('logo.svg', 192, 'pwa-192x192.png')
  await png('logo-maskable.svg', 512, 'pwa-maskable-512x512.png')
  await png('logo-square.svg', 180, 'apple-touch-icon.png')
  await p.setViewportSize({ width: 760, height: 280 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#fff;display:flex;gap:28px;align-items:center">
    <img src="${uri('logo.svg')}" width="220"><img src="${uri('logo.svg')}" width="96"><img src="${uri('logo.svg')}" width="48"><img src="${uri('logo.svg')}" width="24">
    <img src="${uri('logo-maskable.svg')}" width="150" style="border-radius:50%">
    <div style="display:flex;align-items:center;gap:8px;background:#5F0502;padding:10px 14px;border-radius:14px"><img src="${uri('logo.svg')}" width="32"><span style="font:600 20px sans-serif;color:#fff">Browse</span></div></body>`)
  await p.screenshot({ path: 'preview.png' })
  await b.close()
})()
