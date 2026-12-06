const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const R = (inner, bg = '#fff') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="f"><rect width="512" height="512" rx="112"/></clipPath>DEFS</defs><g clip-path="url(#f)"><rect width="512" height="512" fill="${bg}"/>${inner}</g></svg>`
const svg = (inner, bg, defs = '') => R(inner, bg).replace('DEFS', defs)

// 4. HALF FOUND: one person: left half solid (found), right half a dotted
//    outline (still missing). The app turns dotted people solid.
const HALF = svg(`
  <clipPath id="l"><rect width="256" height="512"/></clipPath>
  <g fill="#000" clip-path="url(#l)"><circle cx="256" cy="186" r="86"/><path d="M96 452 Q96 300 256 300 Q416 300 416 452 Z"/></g>
  <g fill="none" stroke="#000" stroke-width="16" stroke-linecap="round" stroke-dasharray="1 30">
    <path d="M256 100 A86 86 0 0 1 256 272"/><path d="M256 300 Q416 300 416 452 L256 452"/></g>`, '#fff')

// 5. SHADOW PIN: a person standing in the light; their shadow on the ground is
//    a map pin. Everyone leaves a place behind them.
const SHADOW = svg(`
  <path d="M256 476 C228 426 150 380 150 314 A106 106 0 0 1 362 314 C362 380 284 426 256 476 Z" fill="#000"/>
  <circle cx="256" cy="314" r="40" fill="#fff"/>
  <circle cx="256" cy="70" r="34" fill="#000"/>
  <path d="M212 168 Q212 114 256 114 Q300 114 300 168 Z" fill="#000"/>`, '#fff')

// 6. WATCHFUL PIN: a map pin whose round head is an eye: the whole
//    neighbourhood keeping watch over one place.
const EYE = svg(`
  <path d="M256 470 C214 400 112 330 112 220 A144 144 0 0 1 400 220 C400 330 298 400 256 470 Z" fill="#fff"/>
  <path d="M160 220 Q256 130 352 220 Q256 310 160 220 Z" fill="#000"/>
  <circle cx="256" cy="220" r="42" fill="#fff"/><circle cx="256" cy="220" r="20" fill="#000"/>`, '#000')

// 7. L MARKS THE SPOT: the letter L for Lumen, with a map pin dropping into
//    its corner: "this is where they are".
const LPIN = svg(`
  <path d="M120 80 L120 392 L400 392" fill="none" stroke="#fff" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M290 330 C270 296 220 262 220 214 A70 70 0 0 1 360 214 C360 262 310 296 290 330 Z" transform="translate(-10 0)" fill="#fff"/>
  <circle cx="280" cy="214" r="26" fill="#000"/>`, '#000')

// 8. SAFE HANDS: two hands cupped together hold a person safely.
const HANDS = svg(`
  <circle cx="256" cy="176" r="62" fill="#000"/>
  <path d="M60 250 Q80 440 256 452 Q120 400 112 270 Z" fill="#000"/>
  <path d="M452 250 Q432 440 256 452 Q392 400 400 270 Z" fill="#000"/>
  <path d="M176 320 Q176 262 256 262 Q336 262 336 320 L336 340 L176 340 Z" fill="#000"/>`, '#fff')

const all = { 4: HALF, 5: SHADOW, 6: EYE, 7: LPIN, 8: HANDS }
for (const [k, v] of Object.entries(all)) fs.writeFileSync(`more-${k}.svg`, v)
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const pg = await b.newPage({ viewport: { width: 900, height: 560 } })
  const u = (k) => 'data:image/svg+xml;base64,' + Buffer.from(all[k]).toString('base64')
  await pg.setContent(`<body style="margin:0;padding:20px;display:flex;flex-wrap:wrap;gap:20px;background:#ccc">${Object.keys(all).map(k => `<div style="text-align:center;font:600 18px sans-serif"><img src="${u(k)}" width="200"><br>${k} <img src="${u(k)}" width="36"> <img src="${u(k)}" width="20"></div>`).join('')}</body>`)
  await pg.screenshot({ path: 'more.png' })
  await b.close()
})()
