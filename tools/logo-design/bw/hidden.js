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
const frame = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="f"><rect width="512" height="512" rx="112"/></clipPath></defs><g clip-path="url(#f)"><rect width="512" height="512" fill="${bg}"/>${inner}</g></svg>`
const star = (cx, cy, r) => `<path d="M${cx} ${cy - r} Q${cx + r * .18} ${cy - r * .18} ${cx + r} ${cy} Q${cx + r * .18} ${cy + r * .18} ${cx} ${cy + r} Q${cx - r * .18} ${cy + r * .18} ${cx - r} ${cy} Q${cx - r * .18} ${cy - r * .18} ${cx} ${cy - r} Z" fill="#fff"/>`

// 1. MOON FACE: a crescent moon in the night. Its inner edge is a face in
//    profile, looking at a star: someone searching the dark for the one they love.
const T = [292, 74], B = [292, 438]
const profile = [T, [252, 104], [226, 142], [218, 180], [226, 196], [218, 212], [236, 238], [266, 264], [242, 276], [252, 292], [240, 300], [250, 314], [238, 326], [254, 352], [228, 368], [214, 400], [240, 426], B]
const back = profile.slice().reverse()
const MOON = frame(`<path d="M${T[0]} ${T[1]} A188 188 0 1 0 ${B[0]} ${B[1]}${smooth(back)} Z" fill="#fff"/>${star(372, 214, 44)}`, '#000')

// 2. LIGHTHOUSE L: the tower and its base form the letter L (for Lumen);
//    the lamp at the top sends light out to find people.
const LIGHT = frame(`
  <path d="M150 168 L210 168 L222 400 L138 400 Z" fill="#fff"/>
  <rect x="138" y="372" width="276" height="58" rx="29" fill="#fff"/>
  <rect x="140" y="112" width="80" height="50" rx="10" fill="#fff"/>
  <path d="M150 106 L180 72 L210 106 Z" fill="#fff"/>
  <path d="M226 124 L440 70 L440 178 Z" fill="#fff" opacity=".9"/>
  <rect x="160" y="222" width="40" height="20" rx="6" fill="#000"/><rect x="164" y="290" width="36" height="20" rx="6" fill="#000"/>`, '#000')

// 3. HOMECOMING: a house; its open doorway is the shape of a person coming home.
const HOME = frame(`
  <path d="M256 70 L452 236 L410 236 L410 446 L102 446 L102 236 L60 236 Z" fill="#000"/>
  <circle cx="256" cy="268" r="46" fill="#fff"/>
  <path d="M180 446 L180 384 Q180 322 256 322 Q332 322 332 384 L332 446 Z" fill="#fff"/>`, '#fff')

const all = { 1: MOON, 2: LIGHT, 3: HOME }
for (const [k, v] of Object.entries(all)) fs.writeFileSync(`hidden-${k}.svg`, v)
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const pg = await b.newPage({ viewport: { width: 860, height: 320 } })
  const u = (k) => 'data:image/svg+xml;base64,' + Buffer.from(all[k]).toString('base64')
  await pg.setContent(`<body style="margin:0;padding:20px;display:flex;gap:24px;background:#ccc">${Object.keys(all).map(k => `<div style="text-align:center;font:600 18px sans-serif"><img src="${u(k)}" width="220"><br>${k} <img src="${u(k)}" width="40"> <img src="${u(k)}" width="22"></div>`).join('')}</body>`)
  await pg.screenshot({ path: 'hidden.png' })
  await b.close()
})()
