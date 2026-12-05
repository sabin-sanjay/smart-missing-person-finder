// Builds the "Seen" dot-person logo in a liquid-crystal (glossy glass) style
// on a white background, then renders it to a 4K PNG (3840 x 3840).
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright-core')

const OUT = path.join(__dirname, '..', 'crystal')
fs.mkdirSync(OUT, { recursive: true })

const step = 102.4, x0 = 128
const X = (c) => x0 + c * step
const Y = (r) => x0 + r * step

// colour helpers
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')

// which cells are big (L) or medium (M); everything else is a tiny bead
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
// main colour of each row: warm head (gold -> coral), cool body (sky -> royal blue)
const rowColour = (r) =>
  r <= 6 ? mix('#F7B23F', '#EE4E2E', Math.max(0, Math.min(1, (r - 2) / 3.6)))
         : mix('#5C9BFF', '#1F5FE0', (r - 7) / 3)
// faint background beads: gold at top, rose in the middle, blue at the bottom
const beadColour = (r) =>
  r <= 6 ? mix('#D9A53A', '#C9503F', r / 6) : mix('#6E9BF0', '#3C6FD6', (r - 7) / 3)

let shadows = '', dots = ''
for (let r = 0; r <= 10; r++) {
  for (let c = 0; c <= 10; c++) {
    const kind = big[r]?.[c]
    const cx = X(c), cy = Y(r)
    if (!kind) {
      // tiny glass bead
      const col = beadColour(r)
      dots += `<g opacity="0.55"><circle cx="${cx}" cy="${cy}" r="9.5" fill="${col}"/>` +
        `<circle cx="${cx}" cy="${cy}" r="9.5" fill="url(#shade)"/>` +
        `<ellipse cx="${cx - 3}" cy="${cy - 3.6}" rx="3.6" ry="2.4" fill="#fff" opacity="0.85"/></g>`
      continue
    }
    const R = kind === 'L' ? 36 : 22
    const col = rowColour(r)
    const deep = mix(col, '#1a0b2e', 0.35)
    const lite = mix(col, '#ffffff', 0.45)
    // soft coloured glow under the drop (like light through tinted glass)
    shadows += `<ellipse cx="${cx}" cy="${cy + R * 0.55}" rx="${R * 0.9}" ry="${R * 0.55}" fill="${col}" opacity="${kind === 'L' ? 0.42 : 0.32}"/>`
    dots +=
      `<g>` +
      // body of the liquid drop: lighter top, deeper bottom
      `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#shade)"/>` +
      // inner glow at the bottom (light bending through the drop)
      `<ellipse cx="${cx}" cy="${cy + R * 0.42}" rx="${R * 0.72}" ry="${R * 0.42}" fill="url(#caustic)"/>` +
      // crisp glass edge
      `<circle cx="${cx}" cy="${cy}" r="${R - 0.8}" fill="none" stroke="${lite}" stroke-width="1.6" opacity="0.9"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${deep}" stroke-width="0.8" opacity="0.35"/>` +
      // big soft reflection + sharp spark
      `<ellipse cx="${cx - R * 0.22}" cy="${cy - R * 0.42}" rx="${R * 0.58}" ry="${R * 0.34}" fill="url(#gloss)"/>` +
      `<ellipse cx="${cx - R * 0.38}" cy="${cy - R * 0.4}" rx="${R * 0.17}" ry="${R * 0.12}" fill="#fff" transform="rotate(-30 ${cx - R * 0.38} ${cy - R * 0.4})"/>` +
      `<circle cx="${cx + R * 0.45}" cy="${cy + R * 0.3}" r="${R * 0.06}" fill="#fff" opacity="0.8"/>` +
      `</g>`
  }
}

// scan-frame corners as glossy glass tubes
const corners = [
  ['M370 320 V230 H460', '#FF7A45', '#E8431C'],
  ['M820 230 H908 V320', '#FF7A45', '#E8431C'],
  ['M370 625 V716 H460', '#4F8DFF', '#1F5FE0'],
  ['M820 716 H908 V625', '#4F8DFF', '#1F5FE0'],
]
let tubes = '', masks = ''
corners.forEach(([d, a, b], i) => {
  masks += `<mask id="m${i}" maskUnits="userSpaceOnUse"><path d="${d}" stroke="#fff" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/></mask>`
  tubes +=
    `<path d="${d}" stroke="${a}" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#blur)" transform="translate(0 10)"/>` +
    `<linearGradient id="t${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>` +
    `<path d="${d}" stroke="url(#t${i})" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g mask="url(#m${i})">` +
    `<path d="${d}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.6" filter="url(#soft)" transform="translate(-6 -6)"/>` +
    `<path d="${d}" stroke="#000" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.08" filter="url(#soft)" transform="translate(9 9)"/>` +
    `</g>`
})

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1280" width="1280" height="1280">
<defs>
  <radialGradient id="shade" cx="0.42" cy="0.32" r="0.75">
    <stop offset="0" stop-color="#fff" stop-opacity="0.35"/>
    <stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.28"/>
  </radialGradient>
  <radialGradient id="caustic" cx="0.5" cy="0.6" r="0.5">
    <stop offset="0" stop-color="#fff" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.9"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0.05"/>
  </linearGradient>
  <filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
  ${masks}
</defs>
<rect width="1280" height="1280" fill="#ffffff"/>
<g filter="url(#blur)">${shadows}</g>
${dots}
${tubes}
</svg>`

fs.writeFileSync(path.join(OUT, 'seen-logo-crystal.svg'), svg)

;(async () => {
  const browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 1280 }, deviceScaleFactor: 3 })
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`)
  await page.screenshot({ path: path.join(OUT, 'seen-logo-crystal-4k.png'), clip: { x: 0, y: 0, width: 1280, height: 1280 } })
  const small = await browser.newPage({ viewport: { width: 1280, height: 1280 }, deviceScaleFactor: 0.5 })
  await small.setContent(`<html><body style="margin:0">${svg}</body></html>`)
  await small.screenshot({ path: path.join(OUT, 'preview.png'), clip: { x: 0, y: 0, width: 1280, height: 1280 } })
  await browser.close()
  console.log('done')
})()
