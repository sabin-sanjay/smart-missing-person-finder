// "REUNION": two faces in profile look at each other; the white space between
// them is a map pin. Black and white only.
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')

// smooth curve through points (Catmull-Rom -> cubic Bezier)
function smooth(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d
}
// the LEFT face's profile, top to bottom (it faces right, into the pin)
const left = [
  [256, 66],
  [198, 80], [158, 108], [140, 146],   // forehead (follows the round pin head)
  [146, 176],                           // brow
  [140, 196],                           // eye socket
  [160, 224],                           // bridge of the nose
  [188, 248],                           // nose tip
  [166, 262],                           // under the nose
  [178, 280],                           // upper lip
  [166, 290],                           // mouth
  [176, 304],                           // lower lip
  [164, 318],                           // chin dimple
  [184, 342],                           // chin
  [208, 362],                           // under the chin
  [234, 408],
  [256, 460],                           // tip of the pin
]
const right = left.map(([x, y]) => [512 - x, y]).reverse()
const pin = smooth(left) + ' ' + smooth(right).replace(/^M[^C]+/, '') + ' Z'

function logo(frame) {
  // frame: 'circle' = black disc with the pin cut out; 'none' = just the pin shape
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <defs><mask id="m"><rect width="512" height="512" fill="#fff"/><path d="${pin}" fill="#000"/></mask></defs>
    <rect width="512" height="512" fill="#fff"/>
    <circle cx="256" cy="256" r="232" fill="#000" mask="url(#m)"/>
    <circle cx="256" cy="168" r="30" fill="#000"/>
    <ellipse cx="118" cy="194" rx="11" ry="6" fill="#fff" transform="rotate(8 118 194)"/>
    <ellipse cx="394" cy="194" rx="11" ry="6" fill="#fff" transform="rotate(-8 394 194)"/>
  </svg>`
}
fs.writeFileSync('reunion.svg', logo())
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 760, height: 300 } })
  const u = 'data:image/svg+xml;base64,' + Buffer.from(logo()).toString('base64')
  await p.setContent(`<body style="margin:0;padding:30px;display:flex;gap:30px;align-items:center;background:#eee"><img src="${u}" width="240"><img src="${u}" width="96"><img src="${u}" width="48"><img src="${u}" width="24"></body>`)
  await p.screenshot({ path: 'reunion.png' })
  await b.close()
})()
