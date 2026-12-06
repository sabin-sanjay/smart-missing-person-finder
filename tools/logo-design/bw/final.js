// FINAL Lumen logo: "FOUND IN THE LIGHT" (black and white only).
// A beam of light shines down into the dark. A person stands in the dark and is
// only visible where the light touches them; outside the beam they vanish
// (black on black). Lumen = light: the app brings hidden people into view.
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const BEAM = 'M232 58 L280 58 L452 512 L60 512 Z'
const PERSON = `<circle cx="352" cy="298" r="66"/><path d="M212 528 Q212 380 352 380 Q492 380 492 528 Z"/>`
const LAMP = `<rect x="208" y="34" width="96" height="30" rx="15" fill="#fff"/>`
function mark(s) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})"><path d="${BEAM}" fill="#fff"/><g fill="#000" clip-path="url(#beam)">${PERSON}</g>${LAMP}</g>`
}
const svg = (s, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
<clipPath id="frame"><rect width="512" height="512" ${round ? 'rx="112"' : ''}/></clipPath>
<clipPath id="beam"><path d="${BEAM}"/></clipPath></defs>
<g clip-path="url(#frame)"><rect width="512" height="512" fill="#000"/>${mark(s)}</g></svg>`
const files = { 'logo.svg': svg(1, true), 'logo-square.svg': svg(1, false), 'logo-maskable.svg': svg(0.8, false) }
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
  await png('logo.svg', 1024, 'lumen-logo-1024.png')
  await p.setViewportSize({ width: 860, height: 300 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#fff;display:flex;gap:26px;align-items:center">
    <img src="${uri('logo.svg')}" width="230"><img src="${uri('logo.svg')}" width="96"><img src="${uri('logo.svg')}" width="48"><img src="${uri('logo.svg')}" width="24">
    <img src="${uri('logo-maskable.svg')}" width="150" style="border-radius:50%">
    <div style="display:flex;align-items:center;gap:8px;background:#5F0502;padding:10px 14px;border-radius:14px"><img src="${uri('logo.svg')}" width="32"><span style="font:600 20px sans-serif;color:#fff">Browse</span></div></body>`)
  await p.screenshot({ path: 'preview.png' })
  await b.close()
})()
