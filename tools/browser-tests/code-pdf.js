// Builds one PDF holding every code file of the Lumen project (no secrets: only git-tracked files,
// and .env files are never tracked).
const { chromium } = require('playwright-core')
const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const ROOT = 'C:/Users/sabin sanjay/Documents/smart-missing-person-finder'
const OUT = 'C:/Users/sabin sanjay/Documents/Lumen-All-Code.pdf'

const files = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' })
  .split('\n').map(s => s.trim()).filter(Boolean)
  .filter(f => !/\.(png|jpe?g|webp|ico|gif|mp4|woff2?|ttf|pdf)$/i.test(f) && !/package-lock\.json$/.test(f))

const groups = [
  ['Project files', f => !f.includes('/')],
  ['Database (Supabase SQL)', f => f.startsWith('supabase/')],
  ['Backend (Python / FastAPI)', f => f.startsWith('backend/')],
  ['Frontend: setup and hosting', f => f.startsWith('frontend/') && !f.startsWith('frontend/src/')],
  ['Frontend: app code', f => f.startsWith('frontend/src/') && !f.includes('/locales/')],
  ['Frontend: translations', f => f.includes('/locales/')],
  ['Branding', f => f.startsWith('branding/')],
]
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

let toc = '', body = '', n = 0, totalLines = 0
const used = new Set()
for (const [title, test] of groups) {
  const list = files.filter(f => test(f) && !used.has(f))
  if (!list.length) continue
  toc += `<h3>${esc(title)}</h3><ol start="${n + 1}">`
  for (const f of list) {
    used.add(f); n++
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n').replace(/\t/g, '  ')
    const lines = text.replace(/\n$/, '').split('\n')
    totalLines += lines.length
    toc += `<li><a href="#f${n}">${esc(f)}</a> <span>${lines.length} lines</span></li>`
    const rows = lines.map((l, i) => `<tr><td class="ln">${i + 1}</td><td class="c">${esc(l) || ' '}</td></tr>`).join('')
    body += `<section id="f${n}"><h2><span>${n}.</span> ${esc(f)}</h2><p class="grp">${esc(title)} · ${lines.length} lines</p><table>${rows}</table></section>`
  }
  toc += '</ol>'
}

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: A4; margin: 14mm 12mm 16mm; }
body { font-family: Segoe UI, Arial, sans-serif; color: #111; margin: 0; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; border-left: 10px solid #c8102e; padding-left: 14mm; }
.cover h1 { font-size: 34pt; margin: 0 0 6px; } .cover .sub { font-size: 15pt; color: #c8102e; margin: 0 0 24px; }
.cover p { font-size: 11pt; color: #333; margin: 3px 0; }
.toc { page-break-after: always; font-size: 9.5pt; } .toc h1 { color: #c8102e; }
.toc h3 { margin: 12px 0 4px; font-size: 11pt; } .toc ol { margin: 0; padding-left: 26px; } .toc li { margin: 1px 0; }
.toc a { color: #111; text-decoration: none; } .toc span { color: #888; font-size: 8pt; }
section { page-break-before: always; }
h2 { font-size: 12pt; margin: 0; padding: 6px 8px; background: #111; color: #fff; border-left: 6px solid #c8102e; word-break: break-all; }
h2 span { color: #ff6b7d; } .grp { font-size: 8pt; color: #666; margin: 3px 0 6px; }
table { border-collapse: collapse; width: 100%; font-family: Consolas, 'Courier New', monospace; font-size: 7.3pt; line-height: 1.32; }
tr { page-break-inside: avoid; }
td.ln { width: 30px; text-align: right; color: #999; padding-right: 6px; border-right: 1px solid #ddd; vertical-align: top; user-select: none; }
td.c { padding-left: 6px; white-space: pre-wrap; word-break: break-all; }
</style></head><body>
<div class="cover"><h1>Lumen</h1><p class="sub">Smart Missing Person Finder: complete source code</p>
<p><b>${n}</b> files · <b>${totalLines.toLocaleString('en-IN')}</b> lines of code</p>
<p>Frontend: React + Vite (PWA) · Backend: Python FastAPI · Database: Supabase (PostgreSQL)</p>
<p>Live app: lumen.sabin-sanjay.workers.dev</p>
<p>Printed ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
<p style="margin-top:18px;color:#777;font-size:9pt">Secret keys are not included. They live only in .env files, which are never shared.</p></div>
<div class="toc"><h1>Contents</h1>${toc}</div>${body}</body></html>`

;(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage()
  await p.setContent(html, { waitUntil: 'load' })
  await p.pdf({
    path: OUT, format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: '<div style="font-size:7pt;color:#888;width:100%;text-align:center;font-family:Arial">Lumen source code · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
    margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' },
  })
  await b.close()
  console.log('files', n, 'lines', totalLines, 'size KB', Math.round(fs.statSync(OUT).size / 1024))
})()
