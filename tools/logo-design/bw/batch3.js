const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const frame = (inner, bg, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="f"><rect width="512" height="512" rx="112"/></clipPath>${defs}</defs><g clip-path="url(#f)"><rect width="512" height="512" fill="${bg}"/>${inner}</g></svg>`
// a map pin pointing down, centred at (cx,cy) radius r, tip length t
const pin = (cx, cy, r, t, fill) => `<path d="M${cx} ${cy + r + t} C${cx - r * .35} ${cy + r + t * .45} ${cx - r} ${cy + r * .6} ${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy} C${cx + r} ${cy + r * .6} ${cx + r * .35} ${cy + r + t * .45} ${cx} ${cy + r + t} Z" fill="${fill}"/>`

// A. NIGHT OWL: an owl that never sleeps, watching over the town. Its two eyes
//    are map pins: it sees exactly where people are.
const OWL = frame(`
  <path d="M96 150 L150 70 L200 128 Q256 108 312 128 L362 70 L416 150 Q452 230 430 330 Q400 450 256 462 Q112 450 82 330 Q60 230 96 150 Z" fill="#000"/>
  ${pin(184, 226, 62, 46, '#fff')}${pin(328, 226, 62, 46, '#fff')}
  <circle cx="184" cy="226" r="26" fill="#000"/><circle cx="328" cy="226" r="26" fill="#000"/>
  <path d="M232 318 L280 318 L256 360 Z" fill="#fff"/>`, '#fff')

// B. IN OUR HANDS: an open hand; the palm holds a map pin cut out of it:
//    the place where they are is safe in the community's hands.
const HAND = frame(`
  <g fill="#fff">
    <rect x="150" y="96" width="46" height="190" rx="23"/><rect x="206" y="64" width="46" height="210" rx="23"/>
    <rect x="262" y="72" width="46" height="204" rx="23"/><rect x="318" y="104" width="44" height="180" rx="22"/>
    <path d="M100 250 Q86 214 112 206 Q136 200 150 236 L176 300 Z"/>
    <path d="M150 230 L362 230 L362 330 Q362 452 252 452 Q150 452 136 352 Z"/>
  </g>
  ${pin(256, 318, 46, 40, '#000')}<circle cx="256" cy="318" r="18" fill="#fff"/>`, '#000')

// C. HOMING PIGEON: a pigeon always finds its way home. Its raised wing is a
//    map pin: Lumen brings people home.
const BIRD = frame(`
  <path d="M86 300 Q150 260 230 276 Q300 290 360 262 L432 236 L404 282 Q380 330 320 352 Q240 380 160 352 Q120 338 86 300 Z" fill="#000"/>
  <circle cx="380" cy="246" r="34" fill="#000"/><path d="M410 238 L452 248 L410 262 Z" fill="#000"/>
  <circle cx="390" cy="240" r="7" fill="#fff"/>
  <g transform="rotate(-24 230 210)">${pin(230, 170, 70, 70, '#000')}<circle cx="230" cy="170" r="28" fill="#fff"/></g>
  <path d="M86 300 L40 270 L70 316 Z" fill="#000"/>`, '#fff')

// D. FOOTSTEPS: footprints walk up the page and turn the corner, drawing the
//    letter L; the last step is a map pin: the journey ends where they are found.
const foot = (x, y, rot, f = '#fff') => `<g transform="translate(${x} ${y}) rotate(${rot})" fill="${f}"><ellipse cx="0" cy="0" rx="17" ry="27"/><circle cx="-10" cy="-38" r="7"/><circle cx="2" cy="-42" r="6"/><circle cx="12" cy="-37" r="5"/></g>`
const STEPS = frame(`
  ${foot(150, 120, 0)}${foot(186, 190, 0)}${foot(150, 260, 0)}${foot(186, 330, 0)}${foot(170, 410, 90)}${foot(250, 380, 90)}${foot(316, 414, 90)}
  ${pin(410, 360, 40, 40, '#fff')}<circle cx="410" cy="360" r="15" fill="#000"/>`, '#000')

// E. DAWN PIN: a map pin whose round head is a sun rising over the horizon:
//    hope returns to the place they were last seen.
const rays = [-70, -35, 0, 35, 70].map(a => { const r1 = 92, r2 = 136, t = a * Math.PI / 180; return `<line x1="${256 + r1 * Math.sin(t)}" y1="${214 - r1 * Math.cos(t)}" x2="${256 + r2 * Math.sin(t)}" y2="${214 - r2 * Math.cos(t)}"/>` }).join('')
const DAWN = frame(`
  <g stroke="#fff" stroke-width="20" stroke-linecap="round">${rays}</g>
  ${pin(256, 236, 76, 120, '#fff')}
  <path d="M180 236 A76 76 0 0 1 332 236 Z" fill="#000"/>
  <rect x="160" y="240" width="192" height="14" fill="#000"/>`, '#000')

// F. EMBRACE: two people hugging; the space between their arms forms a heart.
const HUG = frame(`
  <circle cx="196" cy="128" r="50" fill="#000"/><circle cx="316" cy="128" r="50" fill="#000"/>
  <path d="M96 470 Q96 196 196 196 Q256 196 256 236 Q256 196 316 196 Q416 196 416 470 Z" fill="#000"/>
  <path d="M256 418 C232 386 170 352 170 300 C170 272 192 254 214 254 C232 254 248 264 256 280 C264 264 280 254 298 254 C320 254 342 272 342 300 C342 352 280 386 256 418 Z" fill="#fff"/>`, '#fff')

const all = { A: OWL, B: HAND, C: BIRD, D: STEPS, E: DAWN, F: HUG }
for (const [k, v] of Object.entries(all)) fs.writeFileSync(`b3-${k}.svg`, v)
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const pg = await b.newPage({ viewport: { width: 860, height: 600 } })
  const u = (k) => 'data:image/svg+xml;base64,' + Buffer.from(all[k]).toString('base64')
  await pg.setContent(`<body style="margin:0;padding:20px;display:flex;flex-wrap:wrap;gap:20px;background:#bbb">${Object.keys(all).map(k => `<div style="text-align:center;font:600 18px sans-serif"><img src="${u(k)}" width="220"><br>${k} <img src="${u(k)}" width="40"> <img src="${u(k)}" width="22"></div>`).join('')}</body>`)
  await pg.screenshot({ path: 'b3.png' })
  await b.close()
})()
