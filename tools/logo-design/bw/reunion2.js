// "REUNION" v2: two faces, heads tilted slightly back, looking up toward each
// other. The white space between them is a map pin (round top, sharp point
// where their chins meet). Black and white only.
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
function smooth(pts) {
  let d = ''
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}
// a right-facing profile, local units (x = toward the other face, y = down)
const PROFILE = [[0,0],[5,38],[11,62],[3,80],[14,102],[40,130],[15,143],[20,158],[11,166],[17,178],[5,192],[16,216],[2,236]]
function build({ tilt = 24, scale = 1.25, ox = 120, oy = 120, R, tipY = 462 }) {
  const a = tilt * Math.PI / 180
  const L = PROFILE.map(([x, y]) => [ox + scale * (x * Math.cos(a) + y * Math.sin(a)), oy + scale * (-x * Math.sin(a) + y * Math.cos(a))])
  L.push([256, tipY])                          // chins meet: tip of the pin
  const top = L[0]                              // left forehead top
  const r = R || (256 - top[0])
  const Rr = L.map(([x, y]) => [512 - x, y]).reverse()
  // pin = arc over the top (right forehead -> left forehead), left face down, right face up
  const d = `M${(512 - top[0]).toFixed(1)} ${top[1].toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${top[0].toFixed(1)} ${top[1].toFixed(1)}`
    + smooth(L) + ` L${Rr[0][0]} ${Rr[0][1]}` + smooth(Rr) + ' Z'
  return { d, top, r, L }
}
function svg(p, hole = true) {
  const holeY = p.top[1] - p.r * 0.35
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><mask id="m"><rect width="512" height="512" fill="#fff"/><path d="${p.d}" fill="#000"/></mask></defs>
  <rect width="512" height="512" fill="#fff"/>
  <circle cx="256" cy="256" r="240" fill="#000" mask="url(#m)"/>
  ${hole ? `<circle cx="256" cy="${holeY.toFixed(1)}" r="${(p.r * 0.36).toFixed(1)}" fill="#000"/>` : ''}
</svg>`
}
const variants = {
  a: build({ tilt: 18, scale: 1.3, ox: 132, oy: 150 }),
  b: build({ tilt: 26, scale: 1.3, ox: 126, oy: 156 }),
  c: build({ tilt: 34, scale: 1.25, ox: 122, oy: 170 }),
}
for (const [k, v] of Object.entries(variants)) fs.writeFileSync(`reunion-${k}.svg`, svg(v))
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const pg = await b.newPage({ viewport: { width: 860, height: 330 } })
  const u = (k) => 'data:image/svg+xml;base64,' + Buffer.from(svg(variants[k])).toString('base64')
  await pg.setContent(`<body style="margin:0;padding:24px;display:flex;gap:24px;align-items:center;background:#ddd">${Object.keys(variants).map(k => `<div style="text-align:center;font:600 18px sans-serif"><img src="${u(k)}" width="230"><br>${k} <img src="${u(k)}" width="40"> <img src="${u(k)}" width="22"></div>`).join('')}</body>`)
  await pg.screenshot({ path: 'reunion2.png' })
  await b.close()
})()
