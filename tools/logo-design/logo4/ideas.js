const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const G = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
const bg = `<rect width="512" height="512" rx="112" fill="url(#g)"/>`
const star = (cx, cy, r) => `<path d="M${cx} ${cy - r} Q${cx + r * .16} ${cy - r * .16} ${cx + r} ${cy} Q${cx + r * .16} ${cy + r * .16} ${cx} ${cy + r} Q${cx - r * .16} ${cy + r * .16} ${cx - r} ${cy} Q${cx - r * .16} ${cy - r * .16} ${cx} ${cy - r} Z" fill="#fff"/>`

// A. CONSTELLATION PIN: a map pin drawn as a constellation of connected dots
//    (the community, many helpers linked together) with one bright star in the
//    middle (the person they find, "Lumen" = light).
const pts = [[256,70],[338,96],[392,164],[398,248],[360,330],[306,404],[256,462],[206,404],[152,330],[114,248],[120,164],[174,96]]
const ring = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>` }).join('')
const spokes = [0, 3, 6, 9].map(i => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="256" y2="236" opacity=".45"/>`).join('')
const dots = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 17 : 12}" fill="#fff"/>`).join('')
const A = `<defs>${G}</defs>${bg}<g stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85">${ring}${spokes}</g>${dots}
  <circle cx="256" cy="236" r="110" fill="url(#glow)"/>${star(256, 236, 74)}`

// B. THE JOURNEY HOME: one unbroken line. It starts as a person (head at the
//    top), walks down into the letter "L" for Lumen, and ends in a heart:
//    a lost person's path back to the people who love them.
const B = `<defs>${G}</defs>${bg}
  <circle cx="170" cy="120" r="44" fill="#fff"/>
  <path d="M170 198 L170 330 Q170 392 232 392 L278 392" fill="none" stroke="#fff" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M352 446 C334 418 276 392 276 344 C276 316 296 298 318 298 C334 298 346 308 352 320 C358 308 370 298 386 298 C408 298 428 316 428 344 C428 392 370 418 352 446 Z" fill="#D7B29C"/>`

const ideas = { A, B }
const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${i}</svg>`
for (const [k, v] of Object.entries(ideas)) fs.writeFileSync(`idea-${k}.svg`, svg(v))
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 640, height: 380 } })
  const img = (k, s) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg(ideas[k])).toString('base64')}" width="${s}">`
  await p.setContent(`<body style="margin:0;padding:20px;background:#fff;font:600 22px sans-serif">${Object.keys(ideas).map(k => `<div style="display:flex;gap:22px;align-items:center;margin-bottom:16px"><span style="width:20px">${k}</span>${img(k, 150)}${img(k, 64)}${img(k, 32)}${img(k, 20)}</div>`).join('')}</body>`)
  await p.screenshot({ path: 'ideas.png' })
  await b.close()
})()
