// Makes the pictures for the Seen presentation:
//   phones/*.png  screenshots inside a neat phone frame
//   icons/*.png   line icons (white and maroon)
//   bg-title.png  the app's maroon -> peach gradient
//   qr.png        QR code to the app
const { chromium } = require('playwright-core')
const fs = require('fs')
const path = require('path')
const { renderSVG } = require('C:/Users/sabin sanjay/Documents/smart-missing-person-finder/frontend/node_modules/uqr')
const D = '../ppt/'
for (const d of ['phones', 'icons']) fs.mkdirSync(D + d, { recursive: true })

const P = {
  map: 'M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zm0 0v13m6-10.5v13',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7.5 9a7.5 7.5 0 0 1 15 0',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 3-4-4',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zm4 3a2 2 0 0 0 4 0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 2',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z',
  radar: 'M12 12 18.5 5.5M12 21a9 9 0 1 1 9-9M12 17a5 5 0 1 1 5-5M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  alert: 'M12 3 2 20h20zm0 6v5m0 3v.5',
  paw: 'M12 13c-2.8 0-5 2.6-5 5 0 1.4 1.1 2 2.3 2 1 0 1.8-.5 2.7-.5s1.7.5 2.7.5c1.2 0 2.3-.6 2.3-2 0-2.4-2.2-5-5-5zM5.5 12a1.8 2.2 0 1 0 0-4.4 1.8 2.2 0 0 0 0 4.4zM18.5 12a1.8 2.2 0 1 0 0-4.4 1.8 2.2 0 0 0 0 4.4zM9 8a1.8 2.2 0 1 0 0-4.4A1.8 2.2 0 0 0 9 8zM15 8a1.8 2.2 0 1 0 0-4.4A1.8 2.2 0 0 0 15 8z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v10H6z',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9a6 6 0 0 1 12 0m1-9a3 3 0 1 0 0-6m2.5 15a5.5 5.5 0 0 0-3-4.9',
  shield: 'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6zM8.5 12l2.5 2.5 4.5-5',
  wifiOff: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2.2-1.7M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2M18 14h2',
  camera: 'M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm9 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  database: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  server: 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
  cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18z',
  smartphone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm4 17h2',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  rocket: 'M12 15l-3-3c1-4 4-8 10-9-1 6-5 9-9 10zM9 12l-4 1-2 3 4 1M12 15l-1 4 3 2 1-4',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  check: 'M5 12.5 10 17 19 7',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  face: 'M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3M9 10h.01M15 10h.01M9 15c1.7 1.3 4.3 1.3 6 0',
  message: 'M4 5h16v11H9l-5 4z',
  textSize: 'M4 18 9 6l5 12M5.7 14h6.6M15 18l3-7 3 7M15.8 16h4.4',
}

;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage()

  // ---- icons ----
  for (const [name, d] of Object.entries(P)) {
    for (const [tag, col] of [['w', '#ffffff'], ['m', '#5F0502'], ['r', '#B72E0D']]) {
      await p.setViewportSize({ width: 256, height: 256 })
      await p.setContent(`<style>*{margin:0}</style><svg width="256" height="256" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`)
      await p.screenshot({ path: `${D}icons/${name}-${tag}.png`, omitBackground: true })
    }
  }

  // ---- phone frames around screenshots ----
  for (const f of fs.readdirSync(D + 'shots').filter((f) => f.endsWith('.png') && !['montage.png', 'safety-card.png'].includes(f))) {
    const img = fs.readFileSync(D + 'shots/' + f).toString('base64')
    await p.setViewportSize({ width: 860, height: 1720 })
    await p.setContent(`<style>*{margin:0}</style><div style="position:absolute;left:30px;top:30px;width:800px;height:1660px;border-radius:110px;background:#170807">
      <img src="data:image/png;base64,${img}" style="position:absolute;left:20px;top:20px;width:760px;height:1620px;object-fit:cover;object-position:top;border-radius:92px">
      <div style="position:absolute;left:330px;top:34px;width:140px;height:34px;border-radius:20px;background:#170807"></div></div>`)
    await p.screenshot({ path: D + 'phones/' + f, omitBackground: true })
  }

  // ---- gradient background (same as the app header) ----
  await p.setViewportSize({ width: 1920, height: 1080 })
  await p.setContent(`<style>*{margin:0}</style><div style="width:1920px;height:1080px;background:
    radial-gradient(circle at 92% 8%, rgba(255,225,207,.35), transparent 45%),
    linear-gradient(125deg,#3a0301 0%,#5f0502 30%,#b72e0d 68%,#db9163 92%,#d7b29c 100%)"></div>`)
  await p.screenshot({ path: D + 'bg-title.png' })

  // ---- QR code to the app ----
  const qr = renderSVG('https://seen.sabin-sanjay.workers.dev', { border: 2, blackColor: '#170807', whiteColor: '#ffffff' })
  await p.setViewportSize({ width: 600, height: 600 })
  await p.setContent(`<style>*{margin:0}svg{width:600px;height:600px}</style>${qr}`)
  await p.screenshot({ path: D + 'qr.png' })

  await b.close()
  console.log('assets done')
})()
