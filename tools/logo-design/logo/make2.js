// Round 2: more creative logo concepts with unique colours.
const fs = require('fs')
const { Resvg } = require('@resvg/resvg-js')

const person = (cx, cy, s, fill) => `
  <circle cx="${cx}" cy="${cy - s * 0.42}" r="${s * 0.3}" fill="${fill}"/>
  <path d="M${cx - s * 0.62} ${cy + s * 0.62} C ${cx - s * 0.62} ${cy + s * 0.05}, ${cx - s * 0.3} ${cy - s * 0.05}, ${cx} ${cy - s * 0.05}
           C ${cx + s * 0.3} ${cy - s * 0.05}, ${cx + s * 0.62} ${cy + s * 0.05}, ${cx + s * 0.62} ${cy + s * 0.62} Z" fill="${fill}"/>`

const foot = (x, y, a, s, o) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" opacity="${o}">
    <ellipse cx="0" cy="0" rx="13" ry="22"/><ellipse cx="0" cy="30" rx="10" ry="12"/>
    <circle cx="-9" cy="-30" r="5"/><circle cx="1" cy="-34" r="5"/><circle cx="10" cy="-30" r="4.5"/></g>`

const logos = {
  // E "Beacon": a glowing amber beacon person sending signal waves, on deep teal
  E: `<defs>
        <linearGradient id="bgE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d9488"/><stop offset="1" stop-color="#042f2e"/></linearGradient>
        <radialGradient id="glowE"><stop offset="0" stop-color="#fde68a" stop-opacity=".9"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
        <linearGradient id="dotE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#f97316"/></linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#bgE)"/>
      <circle cx="256" cy="270" r="200" fill="url(#glowE)" opacity=".35"/>
      <path d="M118 210 A 160 160 0 0 1 394 210" fill="none" stroke="#fcd34d" stroke-width="18" stroke-linecap="round" opacity=".45"/>
      <path d="M160 238 A 112 112 0 0 1 352 238" fill="none" stroke="#fcd34d" stroke-width="18" stroke-linecap="round" opacity=".75"/>
      <path d="M202 266 A 64 64 0 0 1 310 266" fill="none" stroke="#fde68a" stroke-width="18" stroke-linecap="round"/>
      <circle cx="256" cy="330" r="70" fill="url(#dotE)"/>
      <clipPath id="clipE"><circle cx="256" cy="330" r="70"/></clipPath>
      <g clip-path="url(#clipE)">${person(256, 352, 84, '#042f2e')}</g>`,

  // F "Lighthouse": a lighthouse beam sweeping the night, guiding people home
  F: `<defs>
        <linearGradient id="bgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d28d9"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
        <linearGradient id="beamF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fde047" stop-opacity=".95"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#bgF)"/>
      <circle cx="120" cy="120" r="5" fill="#fff" opacity=".7"/><circle cx="410" cy="150" r="4" fill="#fff" opacity=".6"/>
      <circle cx="380" cy="90" r="3" fill="#fff" opacity=".5"/><circle cx="90" cy="250" r="3" fill="#fff" opacity=".5"/>
      <path d="M262 168 L470 96 L470 260 Z" fill="url(#beamF)"/>
      <path d="M214 440 L228 200 L284 200 L298 440 Z" fill="#f8fafc"/>
      <path d="M220.5 330 L291.5 330 L294.7 386 L217.3 386 Z" fill="#ef4444"/>
      <path d="M224.6 260 L287.4 260 L289.7 300 L222.3 300 Z" fill="#ef4444"/>
      <rect x="220" y="156" width="72" height="44" rx="8" fill="#fde047"/>
      <path d="M212 156 L256 118 L300 156 Z" fill="#ef4444"/>
      <path d="M150 440 Q 256 410 362 440 L362 470 L150 470 Z" fill="#312e81"/>`,

  // G "Heart pin": a location pin shaped as a heart, with a person: care + place
  G: `<defs>
        <linearGradient id="bgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb7185"/><stop offset=".55" stop-color="#e11d48"/><stop offset="1" stop-color="#7e22ce"/></linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#bgG)"/>
      <path d="M256 448 C 236 400, 110 330, 110 220 C 110 160, 155 118, 206 118 C 230 118, 248 130, 256 146 C 264 130, 282 118, 306 118 C 357 118, 402 160, 402 220 C 402 330, 276 400, 256 448 Z" fill="#fff"/>
      ${person(256, 240, 110, '#e11d48')}
      <ellipse cx="256" cy="462" rx="54" ry="10" fill="#4c0519" opacity=".35"/>`,

  // H "Footsteps home": footprints leading to a glowing pin, on emerald
  H: `<defs>
        <linearGradient id="bgH" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#064e3b"/><stop offset="1" stop-color="#10b981"/></linearGradient>
        <radialGradient id="glowH"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#fef08a" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="512" height="512" fill="url(#bgH)"/>
      <g fill="#ecfdf5">
        ${foot(112, 438, 42, .62, .5)} ${foot(168, 418, 42, .62, .62)} ${foot(176, 360, 42, .62, .74)} ${foot(232, 340, 42, .62, .86)} ${foot(240, 282, 42, .62, .95)}
      </g>
      <circle cx="354" cy="168" r="110" fill="url(#glowH)" opacity=".55"/>
      <path d="M354 250 C 340 225, 300 200, 300 160 A 54 54 0 1 1 408 160 C 408 200, 368 225, 354 250 Z" fill="#fde047"/>
      <path d="M354 126 L382 150 L374 150 L374 180 L334 180 L334 150 L326 150 Z" fill="#065f46"/>`,
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>`
for (const [k, body] of Object.entries(logos)) fs.writeFileSync(`logo-${k}.svg`, svg(body))

const cell = 300, pad = 40
const W = pad + Object.keys(logos).length * (cell + pad)
let sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="470" viewBox="0 0 ${W} 470"><rect width="100%" height="100%" fill="#f8fafc"/>`
Object.entries(logos).forEach(([k, body], i) => {
  const x = pad + i * (cell + pad)
  // each logo gets its own id prefix so gradients don't clash
  const big = body.replaceAll('id="', `id="b${k}`).replaceAll('url(#', `url(#b${k}`)
  const small = body.replaceAll('id="', `id="s${k}`).replaceAll('url(#', `url(#s${k}`)
  sheet += `
  <defs><clipPath id="c${k}"><rect x="${x}" y="40" width="${cell}" height="${cell}" rx="66"/></clipPath>
        <clipPath id="t${k}"><rect x="${x + cell / 2 - 24}" y="372" width="48" height="48" rx="11"/></clipPath></defs>
  <g clip-path="url(#c${k})"><svg x="${x}" y="40" width="${cell}" height="${cell}" viewBox="0 0 512 512">${big}</svg></g>
  <g clip-path="url(#t${k})"><svg x="${x + cell / 2 - 24}" y="372" width="48" height="48" viewBox="0 0 512 512">${small}</svg></g>
  <text x="${x + cell / 2}" y="455" font-family="Arial" font-size="26" font-weight="bold" text-anchor="middle" fill="#0f172a">${k}</text>`
})
sheet += '</svg>'
fs.writeFileSync('preview2.png', new Resvg(sheet, { font: { loadSystemFonts: true } }).render().asPng())
console.log('done')
