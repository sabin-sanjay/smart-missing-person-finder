const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const G = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>`
const bg = `<rect width="512" height="512" rx="112" fill="url(#g)"/>`
const person = (cx, cy, s, fill) => `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}"><circle cx="0" cy="-40" r="34"/><path d="M-62 52 Q-62 4 0 4 Q62 4 62 52 Q62 58 56 58 L-56 58 Q-62 58 -62 52 Z"/></g>`

// 1. FLAME + PERSON: a flame of light ("Lumen") whose hollow forms a person.
//    Turned upside down the flame is also a map pin.
const flame = `<path d="M256 62 C290 130 392 190 392 300 C392 382 332 446 256 446 C180 446 120 382 120 300 C120 236 160 196 186 150 C196 196 222 214 240 218 C228 160 232 110 256 62 Z"/>`
const IDEA1 = `<defs>${G}<mask id="m1"><rect width="512" height="512" fill="#fff"/>${person(256, 330, 0.95, '#000')}</mask></defs>${bg}<g fill="#fff" mask="url(#m1)">${flame}</g>`

// 2. EYE + PERSON: the community "keeps an eye out"; the pupil is a person.
const IDEA2 = `<defs>${G}<clipPath id="c2"><circle cx="256" cy="256" r="92"/></clipPath></defs>${bg}
  <path d="M60 256 Q256 64 452 256 Q256 448 60 256 Z" fill="#fff"/>
  <circle cx="256" cy="256" r="92" fill="#5F0502"/>
  <g clip-path="url(#c2)">${person(256, 268, 1, '#fff')}</g>
  <circle cx="300" cy="206" r="14" fill="#D7B29C"/>`

// 3. HEART-PIN: a heart (love, family) that ends in a map-pin point (place),
//    with a person cut out of it = "bring them home".
const heart = `<path d="M256 452 C220 392 92 312 92 196 C92 132 140 92 192 92 C224 92 246 110 256 132 C266 110 288 92 320 92 C372 92 420 132 420 196 C420 312 292 392 256 452 Z"/>`
const IDEA3 = `<defs>${G}<mask id="m3"><rect width="512" height="512" fill="#fff"/>${person(256, 232, 0.9, '#000')}</mask></defs>${bg}<g fill="#fff" mask="url(#m3)">${heart}</g>`

// 4. SUNRISE + PERSON: a person rising like the sun with rays = hope, found.
const rays = [-60, -30, 0, 30, 60].map(a => `<line x1="256" y1="300" x2="${256 + 190 * Math.sin(a * Math.PI / 180)}" y2="${300 - 190 * Math.cos(a * Math.PI / 180)}" />`).join('')
const IDEA4 = `<defs>${G}<mask id="m4"><rect width="512" height="512" fill="#fff"/><circle cx="256" cy="300" r="140" fill="#000"/></mask></defs>${bg}
  <g stroke="#fff" stroke-width="22" stroke-linecap="round" mask="url(#m4)" opacity=".9">${rays}</g>
  <path d="M146 400 A110 110 0 0 1 366 400 Z" fill="#fff"/>
  <circle cx="256" cy="276" r="44" fill="#5F0502"/>${person(256, 360, 0.55, '#5F0502')}
  <rect x="96" y="398" width="320" height="22" rx="11" fill="#fff"/>`

const ideas = { 1: IDEA1, 2: IDEA2, 3: IDEA3, 4: IDEA4 }
const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${i}</svg>`
for (const [k, v] of Object.entries(ideas)) fs.writeFileSync(`idea-${k}.svg`, svg(v))
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 640, height: 720 } })
  const img = (k, s) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg(ideas[k])).toString('base64')}" width="${s}">`
  await p.setContent(`<body style="margin:0;padding:20px;background:#fff;font:600 22px sans-serif">${Object.keys(ideas).map(k => `<div style="display:flex;gap:22px;align-items:center;margin-bottom:16px"><span style="width:20px">${k}</span>${img(k, 140)}${img(k, 64)}${img(k, 32)}${img(k, 20)}</div>`).join('')}</body>`)
  await p.screenshot({ path: 'ideas.png' })
  await b.close()
})()
