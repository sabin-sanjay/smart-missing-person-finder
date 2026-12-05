// FINAL Seen logo: "MOON FACE" (black and white only, colour can be added later).
// At first glance: a crescent moon and a star in the night.
// Look again: the moon's inner edge is a face in profile, gazing at the star:
// someone searching the dark for the person they love. The star = the person, finally seen.
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
function smooth(pts) {
  let d = ''
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d
}
const T = [292, 74], B = [292, 438]
// the face, top to bottom: forehead, brow, eye, nose, lips, chin, neck
const profile = [T, [252, 104], [226, 142], [218, 180], [226, 196], [218, 212], [236, 238], [266, 264], [242, 276], [252, 292], [240, 300], [250, 314], [238, 326], [254, 352], [228, 368], [214, 400], [240, 426], B]
const MOON = `<path d="M${T[0]} ${T[1]} A188 188 0 1 0 ${B[0]} ${B[1]}${smooth(profile.slice().reverse())} Z" fill="#fff"/>`
const r = 44, cx = 372, cy = 214
const STAR = `<path d="M${cx} ${cy - r} Q${cx + r * .18} ${cy - r * .18} ${cx + r} ${cy} Q${cx + r * .18} ${cy + r * .18} ${cx} ${cy + r} Q${cx - r * .18} ${cy + r * .18} ${cx - r} ${cy} Q${cx - r * .18} ${cy - r * .18} ${cx} ${cy - r} Z" fill="#fff"/>`
const mark = (s) => { const o = 256 * (1 - s); return `<g transform="translate(${o} ${o}) scale(${s})">${MOON}${STAR}</g>` }
const svg = (s, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="f"><rect width="512" height="512" ${round ? 'rx="112"' : ''}/></clipPath></defs><g clip-path="url(#f)"><rect width="512" height="512" fill="#000"/>${mark(s)}</g></svg>`
const files = { 'logo.svg': svg(0.96, true), 'logo-square.svg': svg(0.96, false), 'logo-maskable.svg': svg(0.78, false) }
fs.mkdirSync('moon', { recursive: true })
for (const [n, c] of Object.entries(files)) fs.writeFileSync('moon/' + n, c)
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage()
  const uri = (f) => `data:image/svg+xml;base64,${Buffer.from(files[f]).toString('base64')}`
  async function png(f, size, out) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>*{margin:0}</style><img src="${uri(f)}" width="${size}" height="${size}">`)
    await p.screenshot({ path: 'moon/' + out, omitBackground: true })
  }
  await png('logo.svg', 512, 'pwa-512x512.png'); await png('logo.svg', 192, 'pwa-192x192.png')
  await png('logo-maskable.svg', 512, 'pwa-maskable-512x512.png'); await png('logo-square.svg', 180, 'apple-touch-icon.png')
  await png('logo.svg', 1024, 'lumen-logo-1024.png')
  await p.setViewportSize({ width: 860, height: 300 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#fff;display:flex;gap:26px;align-items:center">
    <img src="${uri('logo.svg')}" width="230"><img src="${uri('logo.svg')}" width="96"><img src="${uri('logo.svg')}" width="48"><img src="${uri('logo.svg')}" width="24">
    <img src="${uri('logo-maskable.svg')}" width="150" style="border-radius:50%">
    <div style="display:flex;align-items:center;gap:8px;background:#5F0502;padding:10px 14px;border-radius:14px"><img src="${uri('logo.svg')}" width="32"><span style="font:600 20px sans-serif;color:#fff">Browse</span></div></body>`)
  await p.screenshot({ path: 'moon/preview.png' })
  await b.close()
})()
