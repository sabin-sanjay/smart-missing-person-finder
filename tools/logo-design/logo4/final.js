// FINAL Lumen logo: "the Constellation Pin".
//  - a map pin (where someone was last seen)...
//  - ...drawn as a constellation of connected dots (the community: many
//    helpers linked together, searching as one)
//  - one bright star in the middle (the person they find; "Lumen" = light)
// Colours: the app's maroon -> red -> orange gradient (Nixtio design).
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const defs = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
const pts = [[256,70],[338,96],[392,164],[398,248],[360,330],[306,404],[256,462],[206,404],[152,330],[114,248],[120,164],[174,96]]
const ring = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>` }).join('')
const spokes = [0, 3, 6, 9].map(i => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="256" y2="236" stroke-opacity=".5"/>`).join('')
const dots = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 22 : 15}" fill="#fff"/>`).join('')
const r = 84, cx = 256, cy = 236
const star = `<path d="M${cx} ${cy - r} Q${cx + r * .17} ${cy - r * .17} ${cx + r} ${cy} Q${cx + r * .17} ${cy + r * .17} ${cx} ${cy + r} Q${cx - r * .17} ${cy + r * .17} ${cx - r} ${cy} Q${cx - r * .17} ${cy - r * .17} ${cx} ${cy - r} Z" fill="#fff"/>`
function mark(s) {
  const o = 256 * (1 - s)
  return `<g transform="translate(${o} ${o}) scale(${s})"><g stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-opacity=".9">${ring}${spokes}</g>${dots}<circle cx="${cx}" cy="${cy}" r="120" fill="url(#glow)"/>${star}</g>`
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
