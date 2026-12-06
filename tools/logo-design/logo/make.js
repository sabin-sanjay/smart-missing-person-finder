// Builds the Lumen logo SVGs and renders PNG previews.
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')

// The mark: white pin, teal person inside, light-teal signal waves, red "alert" dot.
// scale/offset let us shrink it for the maskable (Android circle) icon.
function mark(s = 1) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})">
    <g fill="none" stroke-width="22" stroke-linecap="round">
      <path d="M118 128 A170 170 0 0 0 118 312" stroke="#F8F8F8"/>
      <path d="M394 128 A170 170 0 0 1 394 312" stroke="#F8F8F8"/>
      <path d="M72 92 A228 228 0 0 0 72 348" stroke="#D7B29C"/>
      <path d="M440 92 A228 228 0 0 1 440 348" stroke="#D7B29C"/>
    </g>
    <path d="M256 430 C216 372 156 312 156 222 A100 100 0 1 1 356 222 C356 312 296 372 256 430 Z" fill="#fff"/>
    <circle cx="256" cy="196" r="30" fill="#5F0502"/>
    <path d="M200 286 Q200 236 256 236 Q312 236 312 286 Z" fill="#5F0502"/>
    <circle cx="336" cy="138" r="24" fill="#170807" stroke="#fff" stroke-width="10"/>
  </g>`
}
const svg = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg}${inner}</svg>`
const rounded = '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#g)"/>'
const square = '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/>'

const files = {
  'logo.svg': svg(mark(0.94), rounded),          // favicon + general use
  'logo-square.svg': svg(mark(0.94), square),      // apple icon (iOS rounds it itself)
  'logo-maskable.svg': svg(mark(0.72), square),    // Android circle crop safe zone
}
for (const [n, c] of Object.entries(files)) fs.writeFileSync(n, c)

;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage()
  async function png(file, size, out) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>*{margin:0}</style><img src="data:image/svg+xml;base64,${Buffer.from(files[file]).toString('base64')}" width="${size}" height="${size}">`)
    await p.screenshot({ path: out, omitBackground: true })
  }
  await png('logo.svg', 512, 'pwa-512x512.png')
  await png('logo.svg', 192, 'pwa-192x192.png')
  await png('logo-maskable.svg', 512, 'pwa-maskable-512x512.png')
  await png('logo-square.svg', 180, 'apple-touch-icon.png')
  // preview sheet: big, medium, tiny, and inside a circle (Android)
  const img = (f, s, r = 0) => `<img src="data:image/svg+xml;base64,${Buffer.from(files[f]).toString('base64')}" width="${s}" style="border-radius:${r}">`
  await p.setViewportSize({ width: 720, height: 300 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#F8FAFA;display:flex;gap:30px;align-items:center;font-family:sans-serif">
    ${img('logo.svg', 220)} ${img('logo.svg', 96)} ${img('logo.svg', 48)} ${img('logo.svg', 24)} ${img('logo-maskable.svg', 140, '50%')}
    <span style="font:600 30px sans-serif;color:#5F0502">Lumen</span></body>`)
  await p.screenshot({ path: 'preview.png' })
  await b.close()
})()
