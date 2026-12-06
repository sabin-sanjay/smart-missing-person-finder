// Three new Lumen logo ideas, same warm gradient as the app (Nixtio style).
const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
const bg = (sq) => `<rect width="512" height="512" ${sq ? '' : 'rx="112"'} fill="url(#g)"/>`

// A: magnifying glass, a person inside the lens, a small light glint
const A = `<circle cx="226" cy="222" r="118" fill="none" stroke="#fff" stroke-width="34"/>
  <path d="M312 308 L394 390" stroke="#fff" stroke-width="46" stroke-linecap="round"/>
  <circle cx="226" cy="196" r="34" fill="#fff"/>
  <path d="M162 290 Q162 240 226 240 Q290 240 290 290 Z" fill="#fff"/>
  <circle cx="330" cy="120" r="16" fill="#D7B29C"/>`

// B: "Lumen" = light. A beam of light shines down from a lamp onto a person
const B = `<path d="M256 118 L120 392 L392 392 Z" fill="#fff" opacity=".18"/>
  <path d="M256 118 L176 392 L336 392 Z" fill="#fff" opacity=".22"/>
  <circle cx="256" cy="112" r="40" fill="#fff"/>
  <circle cx="256" cy="112" r="80" fill="url(#glow)"/>
  <circle cx="256" cy="290" r="34" fill="#fff"/>
  <path d="M196 392 Q196 336 256 336 Q316 336 316 392 Z" fill="#fff"/>`

// C: letter "L" whose foot ends in a location dot, with a glow (light + place)
const C = `<path d="M178 104 L178 352 Q178 392 218 392 L300 392" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="356" cy="392" r="96" fill="url(#glow)"/>
  <circle cx="356" cy="392" r="38" fill="#fff"/>
  <circle cx="356" cy="392" r="14" fill="#B72E0D"/>`

const svg = (inner, sq) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${grad}${bg(sq)}${inner}</svg>`
const opts = { A, B, C }
for (const [k, v] of Object.entries(opts)) fs.writeFileSync(`logo-${k}.svg`, svg(v))

;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 760, height: 560 } })
  const img = (k, s) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg(opts[k])).toString('base64')}" width="${s}">`
  await p.setContent(`<body style="margin:0;padding:24px;background:#fff;font:600 22px sans-serif;color:#170807">
    ${['A', 'B', 'C'].map(k => `<div style="display:flex;gap:24px;align-items:center;margin-bottom:22px"><span style="width:20px">${k}</span>${img(k, 140)}${img(k, 64)}${img(k, 32)}${img(k, 20)}</div>`).join('')}</body>`)
  await p.screenshot({ path: 'compare.png' })
  await b.close()
})()
