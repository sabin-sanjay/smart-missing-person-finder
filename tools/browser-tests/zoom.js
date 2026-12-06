const { chromium } = require('playwright-core'); const fs = require('fs')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  const p = await b.newPage({ viewport: { width: 700, height: 700 } })
  const img = fs.readFileSync('../crystal/seen-logo-crystal-4k.png').toString('base64')
  await p.setContent(`<body style="margin:0;overflow:hidden"><img src="data:image/png;base64,${img}" style="position:absolute;left:-1000px;top:-600px"></body>`)
  await p.screenshot({ path: '../crystal/zoom.png' }); await b.close()
})()
