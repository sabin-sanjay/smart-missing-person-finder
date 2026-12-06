const fs = require('fs')
const { chromium } = require('../pw/node_modules/playwright-core')
const D = `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5F0502"/><stop offset=".55" stop-color="#B72E0D"/><stop offset="1" stop-color="#DB9163"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#FFE1B8" stop-opacity=".8"/><stop offset="1" stop-color="#FFE1B8" stop-opacity="0"/></radialGradient>`
const bg = `<rect width="512" height="512" rx="112" fill="url(#g)"/>`

// 1. DIYA: an Indian oil lamp ("Lumen" = light, lighting the way home).
//    Its flame is shaped like a map pin with a hole: light + location in one.
const DIYA = `<defs>${D}</defs>${bg}
  <circle cx="256" cy="220" r="150" fill="url(#glow)"/>
  <path d="M256 70 C300 140 330 186 330 236 A74 74 0 0 1 182 236 C182 186 212 140 256 70 Z" fill="#fff"/>
  <circle cx="256" cy="238" r="30" fill="#B72E0D"/>
  <path d="M96 324 L416 324 Q404 436 256 444 Q108 436 96 324 Z" fill="#fff"/>
  <path d="M416 324 L458 304 Q446 346 404 358 Z" fill="#fff"/>
  <circle cx="196" cy="372" r="11" fill="#B72E0D"/><circle cx="256" cy="384" r="11" fill="#B72E0D"/><circle cx="316" cy="372" r="11" fill="#B72E0D"/>`

// 2. LOTUS: India's flower of hope; the centre petal holds a person.
const petal = (rot, len, w, fill) => `<path transform="rotate(${rot} 256 400)" d="M256 400 C${256 - w} ${400 - len * .45} ${256 - w * .6} ${400 - len * .85} 256 ${400 - len} C${256 + w * .6} ${400 - len * .85} ${256 + w} ${400 - len * .45} 256 400 Z" fill="${fill}"/>`
const LOTUS = `<defs>${D}</defs>${bg}
  ${petal(-62, 220, 70, '#D7B29C')}${petal(62, 220, 70, '#D7B29C')}${petal(-30, 270, 80, '#fff')}${petal(30, 270, 80, '#fff')}${petal(0, 310, 92, '#fff')}
  <circle cx="256" cy="210" r="30" fill="#B72E0D"/><path d="M210 290 Q210 252 256 252 Q302 252 302 290 Z" fill="#B72E0D"/>
  <rect x="120" y="420" width="272" height="16" rx="8" fill="#fff" opacity=".7"/>`

// 3. COMPASS: a compass whose north needle is a person: "pointing the way to them".
const COMPASS = `<defs>${D}</defs>${bg}
  <circle cx="256" cy="268" r="168" fill="none" stroke="#fff" stroke-width="26"/>
  <path d="M256 140 L296 268 L216 268 Z" fill="#fff"/><path d="M256 396 L296 268 L216 268 Z" fill="#D7B29C"/>
  <circle cx="256" cy="268" r="20" fill="#5F0502"/>
  <circle cx="256" cy="86" r="36" fill="#fff"/>`

const ideas = { 1: DIYA, 2: LOTUS, 3: COMPASS }
const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${i}</svg>`
for (const [k, v] of Object.entries(ideas)) fs.writeFileSync(`idea-${k}.svg`, svg(v))
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 640, height: 560 } })
  const img = (k, s) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg(ideas[k])).toString('base64')}" width="${s}">`
  await p.setContent(`<body style="margin:0;padding:20px;background:#fff;font:600 22px sans-serif">${Object.keys(ideas).map(k => `<div style="display:flex;gap:22px;align-items:center;margin-bottom:16px"><span style="width:20px">${k}</span>${img(k, 150)}${img(k, 64)}${img(k, 32)}${img(k, 20)}</div>`).join('')}</body>`)
  await p.screenshot({ path: 'ideas.png' })
  await b.close()
})()
