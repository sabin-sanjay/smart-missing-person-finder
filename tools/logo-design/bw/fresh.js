const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const head = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`
const body = (cx, top, w, h) => `<path d="M${cx - w} ${top + h} Q${cx - w} ${top} ${cx} ${top} Q${cx + w} ${top} ${cx + w} ${top + h} Z"/>`
const person = (cx, cy, s) => `<g>${head(cx, cy, 52 * s)}${body(cx, cy + 70 * s, 104 * s, 120 * s)}</g>`

// 1. "FOUND IN THE LIGHT": a beam of light falls into the dark. A person is
//    hidden in the dark and only shows where the light touches them.
//    Lumen = light. Black on black is invisible; the beam reveals them.
const LIGHT = `<defs><clipPath id="sq"><rect width="512" height="512" rx="112"/></clipPath>
  <clipPath id="beam"><path d="M232 40 L280 40 L470 512 L42 512 Z"/></clipPath></defs>
  <g clip-path="url(#sq)"><rect width="512" height="512" fill="#000"/>
  <path d="M232 40 L280 40 L470 512 L42 512 Z" fill="#fff"/>
  <g fill="#000" clip-path="url(#beam)">${person(330, 300, 1.25)}</g>
  <rect x="216" y="22" width="80" height="26" rx="13" fill="#fff"/></g>`

// 2. "THE MISSING PIECE": a person made of puzzle; one piece is out, being put
//    back: finding them makes the family whole again.
const PIECE = `<defs><clipPath id="sq2"><rect width="512" height="512" rx="112"/></clipPath>
  <mask id="cut"><rect width="512" height="512" fill="#fff"/>
  <path d="M256 300 L256 352 C232 344 216 360 216 378 C216 396 232 412 256 404 L256 456 L360 456 L360 404 C384 412 400 396 400 378 C400 360 384 344 360 352 L360 300 Z" fill="#000"/></mask></defs>
  <g clip-path="url(#sq2)"><rect width="512" height="512" fill="#fff"/>
  <g fill="#000" mask="url(#cut)">${person(256, 190, 1.45)}</g>
  <path transform="translate(70 -64) rotate(12 308 378)" d="M256 300 L256 352 C232 344 216 360 216 378 C216 396 232 412 256 404 L256 456 L360 456 L360 404 C384 412 400 396 400 378 C400 360 384 344 360 352 L360 300 Z" fill="#000"/></g>`

// 3. "RIPPLE": a person is the centre of rings spreading outward: the alert
//    travelling through the neighbourhood. Rings are cut by the person.
const rings = [150, 196, 242].map((r, i) => `<circle cx="256" cy="210" r="${r}" fill="none" stroke="#000" stroke-width="${22 - i * 4}"/>`).join('')
const RIPPLE = `<defs><clipPath id="sq3"><rect width="512" height="512" rx="112"/></clipPath>
  <mask id="m3"><rect width="512" height="512" fill="#fff"/><g fill="#000">${head(256, 210, 96)}${body(256, 330, 168, 200)}</g></mask></defs>
  <g clip-path="url(#sq3)"><rect width="512" height="512" fill="#fff"/><g mask="url(#m3)">${rings}</g>
  <g fill="#000">${head(256, 210, 66)}${body(256, 300, 128, 220)}</g></g>`

const all = { 1: LIGHT, 2: PIECE, 3: RIPPLE }
const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${i}</svg>`
for (const [k, v] of Object.entries(all)) fs.writeFileSync(`fresh-${k}.svg`, svg(v))
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const pg = await b.newPage({ viewport: { width: 860, height: 330 } })
  const u = (k) => 'data:image/svg+xml;base64,' + Buffer.from(svg(all[k])).toString('base64')
  await pg.setContent(`<body style="margin:0;padding:24px;display:flex;gap:24px;align-items:center;background:#ccc">${Object.keys(all).map(k => `<div style="text-align:center;font:600 18px sans-serif"><img src="${u(k)}" width="230"><br>${k} <img src="${u(k)}" width="40"> <img src="${u(k)}" width="22"></div>`).join('')}</body>`)
  await pg.screenshot({ path: 'fresh.png' })
  await b.close()
})()
