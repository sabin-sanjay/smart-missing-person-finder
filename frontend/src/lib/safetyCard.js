// safetyCard.js: the QR safety card for a child or an elderly person.
//
// PRIVATE BY DESIGN: the details (name, family phone, note) are NOT saved on
// any server. They are packed into the QR code's own link, after the "#":
//   https://lumen.../sos#eyJuIjoiQXJ1bi...
// Browsers never send the part after "#" to a server, so only the person
// who scans the card sees it.

import { encode } from 'uqr'

// text -> safe link text (works with Tamil, Hindi... letters too)
function pack(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj))
  let bin = ''
  bytes.forEach((b) => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function unpack(text) {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

/** card = { name, age, guardian, phone, phone2, note } -> the link inside the QR code */
export function cardLink(card) {
  const short = { n: card.name, a: card.age, g: card.guardian, p: card.phone, q: card.phone2, m: card.note }
  Object.keys(short).forEach((k) => { if (!short[k]) delete short[k] })
  return `${window.location.origin}/sos#${pack(short)}`
}

/** The details from a scanned link's "#..." part, or null if it isn't a valid card */
export function readCard(hash) {
  try {
    const d = unpack(hash.replace(/^#/, ''))
    if (!d.n || !d.p) return null
    return { name: d.n, age: d.a, guardian: d.g, phone: d.p, phone2: d.q, note: d.m }
  } catch {
    return null
  }
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// load a picture (the Seen logo) so it can be drawn on the card
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null) // no logo? the card still works
    img.src = src
  })
}

/**
 * Draw the card (ID-card shape, 1012 x 638) as a PNG picture to print or save.
 * Same colours as the app: the maroon -> red -> peach gradient of the Browse
 * header, near-black buttons, white tiles, Space Grotesk headings.
 * words = translated texts { title, scan, call, emergency }
 */
export async function drawCard(card, words) {
  const W = 1012, H = 638
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const LANG = '"Noto Sans Tamil", "Noto Sans Devanagari", "Noto Sans Malayalam", "Noto Sans Telugu", system-ui, sans-serif'
  const HEAD = `"Space Grotesk Variable", "Instrument Sans Variable", ${LANG}`
  const SANS = `"Instrument Sans Variable", ${LANG}`
  const MONO = `"Space Mono", ui-monospace, monospace`
  await Promise.all([
    document.fonts.load(`700 40px ${HEAD}`), document.fonts.load(`500 26px ${SANS}`), document.fonts.load(`700 40px ${MONO}`),
  ]).catch(() => {})
  const logo = await loadImage('/seen-logo.svg')

  // ---- card background: the app's warm gradient (same as the Browse header) ----
  rounded(ctx, 0, 0, W, H, 44)
  ctx.save()
  ctx.clip()
  const bg = ctx.createLinearGradient(0, 0, W * 0.55, H * 1.25)
  bg.addColorStop(0, '#5f0502')
  bg.addColorStop(0.45, '#b72e0d')
  bg.addColorStop(0.8, '#db9163')
  bg.addColorStop(1, '#d7b29c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // soft light in the top-right corner (like the app's glossy panels)
  const shine = ctx.createRadialGradient(W, 0, 0, W, 0, W * 0.6)
  shine.addColorStop(0, 'rgba(255,225,207,0.35)')
  shine.addColorStop(1, 'rgba(255,225,207,0)')
  ctx.fillStyle = shine
  ctx.fillRect(0, 0, W, H)
  ctx.restore()

  // ---- top: Seen logo + card title ----
  if (logo) {
    ctx.save()
    rounded(ctx, 56, 44, 76, 76, 20)
    ctx.clip()
    ctx.drawImage(logo, 56, 44, 76, 76)
    ctx.restore()
  }
  const tx = logo ? 152 : 56
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 30px ${HEAD}`
  ctx.fillText(words.title.toUpperCase(), tx, 78, 420)
  ctx.font = `500 24px ${SANS}`
  ctx.fillStyle = '#ffe1cf'
  ctx.fillText('Seen', tx, 110)

  // ---- name ----
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 62px ${HEAD}`
  ctx.fillText(card.name + (card.age ? `, ${card.age}` : ''), 56, 222, 520)

  // ---- family phone (readable even without scanning) ----
  ctx.font = `500 26px ${SANS}`
  ctx.fillStyle = '#ffe1cf'
  ctx.fillText(words.call + (card.guardian ? ` (${card.guardian})` : ''), 56, 292, 520)
  ctx.font = `700 46px ${MONO}`
  ctx.fillStyle = '#ffffff'
  ctx.fillText(card.phone, 56, 352, 520)
  if (card.phone2) {
    ctx.font = `700 32px ${MONO}`
    ctx.fillText(card.phone2, 56, 402, 520)
  }

  // ---- emergency line: near-black pill, like the app's main buttons ----
  rounded(ctx, 56, 500, 300, 70, 35)
  ctx.fillStyle = '#170807'
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.font = `700 30px ${HEAD}`
  ctx.textAlign = 'center'
  ctx.fillText(words.emergency, 206, 546, 270)
  ctx.textAlign = 'left'

  // ---- QR code on a white tile (dark squares in the app's near-black) ----
  const qr = encode(cardLink(card), { ecc: 'M', border: 2 })
  const box = 340, x = W - box - 56, y = 140
  ctx.fillStyle = '#ffffff'
  rounded(ctx, x - 14, y - 14, box + 28, box + 28, 28)
  ctx.fill()
  const cell = box / qr.size
  ctx.fillStyle = '#170807'
  qr.data.forEach((row, r) => row.forEach((on, c) => {
    if (on) ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell))
  }))
  // "Scan me" label in a cream pill under the QR
  ctx.font = `600 24px ${SANS}`
  const label = words.scan
  const lw = Math.min(box + 28, ctx.measureText(label).width + 48)
  rounded(ctx, x + box / 2 - lw / 2, y + box + 30, lw, 50, 25)
  ctx.fillStyle = '#f3e4da'
  ctx.fill()
  ctx.fillStyle = '#5f0502'
  ctx.textAlign = 'center'
  ctx.fillText(label, x + box / 2, y + box + 64, lw - 24)
  ctx.textAlign = 'left'

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}
