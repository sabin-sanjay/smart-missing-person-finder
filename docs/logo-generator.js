// Seen logo: "LIQUID CRYSTAL" dot person (the user's design: a person made of dots
// inside a scan frame; orange head, blue body), drawn as glossy glass drops on white.
//
// Makes every logo file the app needs and copies them into frontend/public:
//   seen-logo.svg / seen-favicon.svg small, light version (no faint background dots)
//   seen-icon-512 / -192     home-screen icon, rounded white tile
//   seen-icon-maskable-512   Android icon (artwork shrunk so the round crop never cuts it)
//   seen-apple-touch-icon    iPhone icon (square; iOS rounds the corners itself)
//   docs/seen-logo-1024.png  big copy for posters, slides, etc.
// (The 4K version is made by docs/seen-logo-crystal-generator.js)
//
// Run from the scratchpad pw folder (it needs playwright-core):  node logo-generator.js
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright-core')

const PUBLIC = 'C:/Users/sabin sanjay/Documents/smart-missing-person-finder/frontend/public'
const DOCS = 'C:/Users/sabin sanjay/Documents/smart-missing-person-finder/docs'

const step = 102.4, X = (c) => 128 + c * step
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')

// L = big drop, M = medium drop; any other cell = tiny background bead
const big = {
  2: { 4: 'M', 5: 'L', 6: 'M' },
  3: { 3: 'M', 4: 'L', 5: 'L', 6: 'L', 7: 'M' },
  4: { 3: 'M', 4: 'L', 5: 'L', 6: 'L', 7: 'M' },
  5: { 4: 'M', 5: 'L', 6: 'M' },
  7: { 4: 'M', 5: 'M', 6: 'M' },
  8: { 2: 'M', 3: 'L', 4: 'L', 5: 'L', 6: 'L', 7: 'L', 8: 'M' },
  9: { 1: 'M', 2: 'L', 3: 'L', 4: 'L', 5: 'L', 6: 'L', 7: 'L', 8: 'L', 9: 'M' },
  10: { 1: 'M', 2: 'L', 3: 'L', 4: 'L', 5: 'L', 6: 'L', 7: 'L', 8: 'L', 9: 'M' },
}
const rowColour = (r) => r <= 6 ? mix('#F7B23F', '#EE4E2E', Math.max(0, Math.min(1, (r - 2) / 3.6))) : mix('#5C9BFF', '#1F5FE0', (r - 7) / 3)
const beadColour = (r) => r <= 6 ? mix('#D9A53A', '#C9503F', r / 6) : mix('#6E9BF0', '#3C6FD6', (r - 7) / 3)

// The artwork, in a 1280 x 1280 box. beads = draw the faint background dots
function art(beads) {
  let shadows = '', dots = ''
  for (let r = 0; r <= 10; r++) for (let c = 0; c <= 10; c++) {
    const kind = big[r]?.[c], cx = X(c), cy = X(r)
    if (!kind) {
      if (beads) dots += `<circle cx="${cx}" cy="${cy}" r="9.5" fill="${beadColour(r)}" opacity=".55"/><use href="#g" transform="translate(${cx} ${cy}) scale(9.5)" opacity=".55"/>`
      continue
    }
    const R = kind === 'L' ? 36 : 22, col = rowColour(r)
    shadows += `<ellipse cx="${cx}" cy="${cy + R * .55}" rx="${R * .9}" ry="${R * .55}" fill="${col}" opacity="${kind === 'L' ? .42 : .32}"/>`
    // coloured drop + the shared glass shine on top
    dots += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}"/><use href="#g" transform="translate(${cx} ${cy}) scale(${R})"/>`
  }
  // the four scan-frame corners as glossy glass tubes
  const corners = [['M370 320V230H460', '#FF7A45', '#E8431C'], ['M820 230H908V320', '#FF7A45', '#E8431C'],
    ['M370 625V716H460', '#4F8DFF', '#1F5FE0'], ['M820 716H908V625', '#4F8DFF', '#1F5FE0']]
  const S = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
  let tubes = ''
  corners.forEach(([d, a, b], i) => {
    tubes += `<linearGradient id="t${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>` +
      `<mask id="m${i}" maskUnits="userSpaceOnUse"><path d="${d}" stroke="#fff" stroke-width="30" ${S}/></mask>` +
      `<path d="${d}" stroke="${a}" stroke-width="30" ${S} opacity=".35" filter="url(#b)" transform="translate(0 10)"/>` +
      `<path d="${d}" stroke="url(#t${i})" stroke-width="30" ${S}/>` +
      `<g mask="url(#m${i})" filter="url(#s)"><path d="${d}" stroke="#fff" stroke-width="6" ${S} opacity=".6" transform="translate(-6 -6)"/>` +
      `<path d="${d}" stroke="#000" stroke-width="10" ${S} opacity=".08" transform="translate(9 9)"/></g>`
  })
  return `<g filter="url(#b)">${shadows}</g>${dots}${tubes}`
}

// shared parts: gradients, blurs and the glass shine (drawn once, reused by every drop)
const DEFS = `<radialGradient id="sh" cx=".42" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
<radialGradient id="ca" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
<filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
<g id="g"><circle r="1" fill="url(#sh)"/><ellipse cy=".42" rx=".72" ry=".42" fill="url(#ca)"/><circle r=".98" fill="none" stroke="#fff" stroke-width=".045" opacity=".55"/><ellipse cx="-.22" cy="-.42" rx=".58" ry=".34" fill="url(#gl)"/><ellipse cx="-.38" cy="-.4" rx=".17" ry=".12" fill="#fff" transform="rotate(-30 -.38 -.4)"/><circle cx=".45" cy=".3" r=".06" fill="#fff" opacity=".8"/></g>`

// round = rounded white tile (transparent corners); scale = shrink the artwork (for Android's round crop)
function svg({ beads = true, round = true, scale = 1 }) {
  const o = 640 * (1 - scale)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1280"><defs>${DEFS}</defs>` +
    `<rect width="1280" height="1280" ${round ? 'rx="282"' : ''} fill="#fff"/>` +
    `<g transform="translate(${o} ${o}) scale(${scale})">${art(beads)}</g></svg>`
}

const files = {
  'seen-logo.svg': svg({ beads: false, scale: 1.08 }),      // top bar + favicon: bigger, no faint beads
  'icon.svg': svg({}),                                  // home-screen icon
  'square.svg': svg({ round: false }),                  // iPhone
  'maskable.svg': svg({ round: false, scale: 0.8 }),    // Android round crop
}
fs.writeFileSync(path.join(PUBLIC, 'seen-logo.svg'), files['seen-logo.svg'])
fs.writeFileSync(path.join(PUBLIC, 'seen-favicon.svg'), files['seen-logo.svg'])

;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage()
  const uri = (f) => `data:image/svg+xml;base64,${Buffer.from(files[f]).toString('base64')}`
  async function png(f, size, out) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>*{margin:0}</style><img src="${uri(f)}" width="${size}" height="${size}">`)
    await p.waitForTimeout(150)
    await p.screenshot({ path: out, omitBackground: true })
  }
  await png('icon.svg', 512, path.join(PUBLIC, 'seen-icon-512.png'))
  await png('icon.svg', 192, path.join(PUBLIC, 'seen-icon-192.png'))
  await png('maskable.svg', 512, path.join(PUBLIC, 'seen-icon-maskable-512.png'))
  await png('square.svg', 180, path.join(PUBLIC, 'seen-apple-touch-icon.png'))
  await png('icon.svg', 1024, path.join(DOCS, 'seen-logo-1024.png'))
  // preview sheet: icon sizes, Android round crop, top bar
  await p.setViewportSize({ width: 900, height: 300 })
  await p.setContent(`<body style="margin:0;padding:30px;background:#eee;display:flex;gap:26px;align-items:center">
    <img src="${uri('icon.svg')}" width="230"><img src="${uri('icon.svg')}" width="96"><img src="${uri('seen-logo.svg')}" width="48"><img src="${uri('seen-logo.svg')}" width="24">
    <img src="${uri('maskable.svg')}" width="150" style="border-radius:50%">
    <div style="display:flex;align-items:center;gap:8px;background:#5F0502;padding:10px 14px;border-radius:14px"><img src="${uri('seen-logo.svg')}" width="32"><span style="font:600 20px sans-serif;color:#fff">Browse</span></div></body>`)
  await p.waitForTimeout(300)
  await p.screenshot({ path: process.argv[2] || 'logo-preview.png' })
  await b.close()
  console.log('logo files written')
})()
