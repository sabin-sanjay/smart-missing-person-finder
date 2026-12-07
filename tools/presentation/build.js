// Builds Seen-Presentation.pptx: a clear, neat deck about the Seen app,
// in the app's own colours, with real app screenshots as reference images.
const pptxgen = require('pptxgenjs')
const path = require('path')
const { applyTheme } = require('C:/Users/sabin sanjay/.claude/skills/synced/202abd6c-f987-4fb3-ab0f-7de2db177bfe_936f8854-e277-41f2-b909-703601f28d0e/pptx/scripts/apply_theme.js')

const A = (f) => path.join(__dirname, f)
const OUT = A('Seen-Presentation.pptx')

const THEME = {
  name: 'Seen',
  headFontFace: 'Arial',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '170807', lt1: 'FFFFFF', dk2: '5F0502', lt2: 'F7F3F1',
    accent1: 'B72E0D', accent2: 'DB9163', accent3: 'D7B29C', accent4: '2E6FE0', accent5: 'F5A623', accent6: '767676',
    hlink: 'B72E0D', folHlink: '5F0502',
  },
}

const pres = new pptxgen()
pres.layout = 'LAYOUT_WIDE' // 13.33 x 7.5 in
pres.title = 'Seen: Smart Missing Person Finder'
pres.subject = 'Project presentation'
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace }
const C = pres.SchemeColor

// ---------- layouts ----------
pres.defineSlideMaster({
  title: 'SEEN_DARK',
  background: { path: A('bg-title.png') },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.35, w: 7.6, h: 1.3, fontSize: 60, bold: true, color: C.background1, valign: 'bottom', align: 'left', margin: 0 }, text: 'Title' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.8, y: 3.8, w: 7.6, h: 1.5, fontSize: 24, color: C.background1, valign: 'top', align: 'left', margin: 0 }, text: 'Subtitle' } },
  ],
})
pres.defineSlideMaster({
  title: 'SEEN_CONTENT',
  background: { color: 'FFFFFF' },
  margin: [0.4, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.4, w: 12.1, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: 'middle', align: 'left', margin: 0 }, text: 'Title' } },
    { text: { text: 'Seen  |  Smart Missing Person Finder', options: { x: 0.6, y: 6.95, w: 6, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: 'right' },
})

// ---------- helpers ----------
const icon = (n, v = 'w') => A(`icons/${n}-${v}.png`)
function iconCircle(s, x, y, d, name, fill = C.text2, v = 'w', id = name) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: 'none' }, objectName: `circle-${id}` })
  const pad = d * 0.22
  s.addImage({ path: icon(name, v), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: name + ' icon', objectName: `icon-${id}` })
}
function card(s, x, y, w, h, fill = C.background2, id = 'card') {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.18, fill: { color: fill }, line: { type: 'none' }, objectName: id })
}
function txt(s, text, o) { s.addText(text, { isTextBox: true, margin: 0, valign: 'top', ...o }) }
function phone(s, file, x, y, h, alt) { s.addImage({ path: A('phones/' + file), x, y, w: h / 2, h, altText: alt, objectName: 'phone-' + file }) }

// =====================================================================
// 1. Title
pres.addSection({ title: 'Introduction' })
let s = pres.addSlide({ masterName: 'SEEN_DARK', sectionTitle: 'Introduction' })
s.addImage({ path: A('logo.png'), x: 0.8, y: 0.85, w: 1.25, h: 1.25, altText: 'Seen logo: a person made of dots inside a scan frame', objectName: 'logo' })
s.addText('Seen', { placeholder: 'title' })
s.addText([
  { text: 'Smart Missing Person Finder', options: { bold: true, breakLine: true } },
  { text: 'Find missing people faster, together.', options: { fontSize: 18, color: 'FFE1CF' } },
], { placeholder: 'body' })
txt(s, 'Final-year project  ·  seen.sabin-sanjay.workers.dev', { x: 0.8, y: 6.55, w: 7, h: 0.35, fontSize: 14, color: 'FFE1CF', objectName: 'footer-note' })
phone(s, 'browse.png', 9.2, 0.6, 6.3, 'Seen app Browse screen showing missing people')
s.addNotes('Introduce yourself. "Seen" is an app that helps find missing people faster by alerting people nearby, collecting sightings and using AI face matching. It is live at seen.sabin-sanjay.workers.dev.')

// 2. Problem
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Introduction' })
s.addText('Why finding missing people is hard', { placeholder: 'title' })
;[
  ['clock', 'The first hours matter most', 'The sooner people nearby know, the better the chance of finding the person safe.'],
  ['share', 'Posters and forwards are slow', 'Paper posters and WhatsApp forwards spread slowly, go out of date and can be faked.'],
  ['pin', 'Alerts reach the wrong people', 'Messages go to people far away, not to those near the place the person was last seen.'],
].forEach(([ic, h, b], i) => {
  const x = 0.6 + i * 4.15
  card(s, x, 1.6, 3.8, 4.0, C.background2, 'problem-card-' + i)
  iconCircle(s, x + 0.4, 2.0, 0.95, ic, C.accent1, 'w', 'problem-' + i)
  txt(s, h, { x: x + 0.4, y: 3.2, w: 3.0, h: 0.8, fontSize: 20, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: x + 0.4, y: 4.05, w: 3.0, h: 1.4, fontSize: 15, color: C.text1 })
})
txt(s, 'Seen sends the right alert, to the right people, at the right time.', { x: 0.6, y: 5.95, w: 12.1, h: 0.5, fontSize: 18, italic: true, color: C.text2, objectName: 'problem-takeaway' })
s.addNotes('Explain the three problems. Time: the first hours are the most important. Speed: posters and forwards are slow and can be fake. Reach: alerts go to people far away instead of people nearby.')

// 3. Solution
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Introduction' })
s.addText('Our solution: Seen', { placeholder: 'title' })
txt(s, 'A free app that turns everyone nearby into a helper.', { x: 0.6, y: 1.45, w: 7.6, h: 0.5, fontSize: 20, color: C.text2, bold: true })
;[
  ['bell', 'Nearby alerts', 'Push alerts go to people within 2 km of the last-seen place, growing to 10 km.'],
  ['camera', 'Sighting reports', 'Anyone can send a photo, location and time in a few seconds.'],
  ['face', 'AI face matching', 'Sighting photos are compared with photos of missing people.'],
  ['smartphone', 'Made for every phone', 'Light, installable, works on slow internet and even offline.'],
].forEach(([ic, h, b], i) => {
  const y = 2.3 + i * 1.12
  iconCircle(s, 0.6, y, 0.75, ic, C.text2, 'w', 'sol-' + i)
  txt(s, h, { x: 1.6, y: y - 0.02, w: 6.6, h: 0.4, fontSize: 18, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: 1.6, y: y + 0.38, w: 6.6, h: 0.5, fontSize: 15, color: C.text1 })
})
phone(s, 'case.png', 9.5, 0.55, 6.2, 'Case page with an "I have seen this person" button')
s.addNotes('Seen does four things: it alerts people nearby, lets anyone report a sighting, uses AI to match faces, and works on cheap phones and slow internet. The screen on the right is a real case page.')

// 4. Flow
pres.addSection({ title: 'How it works' })
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'How it works' })
s.addText('How a case moves through Seen', { placeholder: 'title' })
const steps = [
  ['user', 'Family reports', 'Photo, details and the place they were last seen.'],
  ['shield', 'Police verify', 'Police approve the case, so fake alerts are stopped.'],
  ['bell', 'Alerts go out', 'People nearby get a push alert, or an SMS.'],
  ['camera', 'Sightings come in', 'Photo + GPS location; AI checks the face.'],
  ['heart', 'Person found', 'Case is marked found and the family is reunited.'],
]
steps.forEach(([ic, h, b], i) => {
  const cx = 1.75 + i * 2.45
  if (i < steps.length - 1) s.addShape(pres.shapes.LINE, { x: cx + 0.7, y: 2.45, w: 1.05, h: 0, line: { color: C.accent3, width: 2, endArrowType: 'triangle' }, objectName: 'flow-arrow-' + i })
  iconCircle(s, cx - 0.6, 1.85, 1.2, ic, i === 4 ? C.accent1 : C.text2, 'w', 'flow-' + i)
  txt(s, String(i + 1).padStart(2, '0'), { x: cx - 1.1, y: 3.25, w: 2.2, h: 0.35, fontSize: 13, bold: true, color: C.accent1, align: 'center' })
  txt(s, h, { x: cx - 1.1, y: 3.6, w: 2.2, h: 0.45, fontSize: 18, bold: true, color: C.text1, align: 'center', fontFace: 'Arial' })
  txt(s, b, { x: cx - 1.1, y: 4.1, w: 2.2, h: 1.1, fontSize: 14, color: C.text1, align: 'center' })
})
card(s, 0.6, 5.6, 12.1, 0.95, C.background2, 'pet-note')
iconCircle(s, 0.85, 5.75, 0.65, 'paw', C.accent1, 'w', 'pet')
txt(s, [{ text: 'Lost pets too: ', options: { bold: true } }, { text: 'pet cases skip police approval, so their alerts go out at once.' }], { x: 1.75, y: 5.85, w: 10.7, h: 0.45, fontSize: 16, color: C.text1, valign: 'middle' })
s.addNotes('Walk through the five steps. Mention that police approval stops fake cases. Lost pets are also supported and do not need police approval.')

// 5. Alert rings
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'How it works' })
s.addText('Smart alerts that grow over time', { placeholder: 'title' })
const cx5 = 3.5, cy5 = 4.15
;[[5.3, C.accent3, 45], [3.7, C.accent2, 25], [2.1, C.accent1, 0]].forEach(([d, col, t], i) => {
  s.addShape(pres.shapes.OVAL, { x: cx5 - d / 2, y: cy5 - d / 2, w: d, h: d, fill: { color: col, transparency: t }, line: { color: C.background1, width: 2 }, objectName: 'ring-' + i })
})
s.addImage({ path: icon('pin', 'w'), x: cx5 - 0.4, y: cy5 - 0.45, w: 0.8, h: 0.8, altText: 'Last seen place', objectName: 'ring-pin' })
txt(s, '10 km', { x: cx5 - 0.6, y: cy5 - 2.5, w: 1.2, h: 0.35, fontSize: 14, bold: true, color: C.text2, align: 'center' })
txt(s, '5 km', { x: cx5 - 0.6, y: cy5 - 1.72, w: 1.2, h: 0.35, fontSize: 14, bold: true, color: C.text1, align: 'center' })
txt(s, 'Last seen here', { x: cx5 - 1.0, y: cy5 + 0.4, w: 2.0, h: 0.35, fontSize: 12, bold: true, color: C.background1, align: 'center' })
;[
  ['2 km', 'Right away', 'People closest to the last-seen place are alerted first.'],
  ['5 km', 'After 30 minutes', 'If the person is not found, the circle grows.'],
  ['10 km', 'After 1 hour', 'A wider area is alerted, but only once per person.'],
].forEach(([n, when, b], i) => {
  const y = 1.65 + i * 1.5
  txt(s, n, { x: 7.0, y, w: 1.9, h: 0.8, fontSize: 36, bold: true, color: C.accent1, fontFace: 'Arial', valign: 'middle' })
  txt(s, when, { x: 9.0, y: y + 0.02, w: 3.7, h: 0.4, fontSize: 18, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: 9.0, y: y + 0.42, w: 3.7, h: 0.7, fontSize: 14, color: C.text1 })
})
txt(s, 'Alerts arrive as push notifications; an SMS is sent if push fails.', { x: 7.0, y: 6.15, w: 5.7, h: 0.4, fontSize: 14, italic: true, color: C.text2 })
s.addNotes('Alerts start small and grow: 2 km straight away, 5 km after 30 minutes and 10 km after an hour. This avoids disturbing people far away, but widens the search if needed. If a push notification fails, the backend sends an SMS.')

// 6. Screens
pres.addSection({ title: 'Features' })
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Features' })
s.addText('A quick look at the app', { placeholder: 'title' })
;[
  ['browse.png', 'Browse', 'Missing people shown first'],
  ['map.png', 'Live map', 'Where each person was last seen'],
  ['case.png', 'Case page', 'Details and "I have seen this person"'],
  ['pets.png', 'Lost pets', 'Dogs, cats and birds too'],
].forEach(([f, h, b], i) => {
  const x = 0.95 + i * 3.1
  phone(s, f, x, 1.35, 4.8, h + ' screen')
  txt(s, h, { x: x - 0.3, y: 6.2, w: 3.0, h: 0.35, fontSize: 16, bold: true, color: C.text1, align: 'center', fontFace: 'Arial' })
  txt(s, b, { x: x - 0.3, y: 6.55, w: 3.0, h: 0.3, fontSize: 12, color: C.accent6, align: 'center' })
})
s.addNotes('These are real screenshots from the live app. Browse lists missing people first, the map shows where they were last seen, each case has a page with a big "I have seen this person" button, and lost pets have their own page.')

// 7. Sightings + AI
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Features' })
s.addText('Sightings and AI face matching', { placeholder: 'title' })
;[
  ['Spot someone', 'Tap "I have seen this person" on their case.'],
  ['Send a photo + place', 'GPS location and time are added for you.'],
  ['AI compares faces', 'DeepFace (Facenet512) scores how alike the faces are.'],
  ['Police check the match', 'Best matches are shown to police, who decide.'],
].forEach(([h, b], i) => {
  const y = 1.6 + i * 1.22
  s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.7, h: 0.7, fill: { color: C.text2 }, line: { type: 'none' }, objectName: 'num-' + i })
  txt(s, String(i + 1), { x: 0.6, y, w: 0.7, h: 0.7, fontSize: 20, bold: true, color: C.background1, align: 'center', valign: 'middle', fontFace: 'Arial' })
  txt(s, h, { x: 1.55, y: y - 0.02, w: 5.2, h: 0.4, fontSize: 18, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: 1.55, y: y + 0.38, w: 5.2, h: 0.5, fontSize: 15, color: C.text1 })
})
;[
  ['users', 'Found someone unknown?', 'Register a lost child or confused elder you found. AI checks their face against every missing person.'],
  ['video', 'CCTV video search', 'Police upload a short video. AI checks up to 40 moments and shows the best matches.'],
].forEach(([ic, h, b], i) => {
  const y = 1.6 + i * 2.55
  card(s, 7.2, y, 5.5, 2.3, C.text1, 'ai-card-' + i)
  iconCircle(s, 7.55, y + 0.35, 0.8, ic, C.accent1, 'w', 'ai-' + i)
  txt(s, h, { x: 8.6, y: y + 0.35, w: 3.8, h: 0.8, fontSize: 19, bold: true, color: C.background1, fontFace: 'Arial', valign: 'middle' })
  txt(s, b, { x: 7.55, y: y + 1.25, w: 4.85, h: 0.9, fontSize: 14, color: 'FFE1CF' })
})
s.addNotes('Anyone can report a sighting with a photo. The backend uses DeepFace to compare faces and give a similarity score. Police always make the final decision. There are two extra tools: registering an unknown person you found, and searching CCTV video.')

// 8. Safety card
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Features' })
s.addText('QR safety card for children and elders', { placeholder: 'title' })
s.addImage({ path: A('shots/safety-card.png'), x: 0.6, y: 1.55, w: 6.5, h: 6.5 * 638 / 1012, altText: 'Sample QR safety card made in the app', objectName: 'safety-card', rounding: false })
txt(s, 'Sample card made in the app', { x: 0.6, y: 5.75, w: 6.5, h: 0.3, fontSize: 12, italic: true, color: C.accent6 })
;[
  ['Make the card', 'Name, family phone number and a short note.'],
  ['Print or save it', 'Keep it in a school bag, wallet or on a lanyard.'],
  ['Anyone scans it', 'Their camera opens a page to call the family. No app needed.'],
].forEach(([h, b], i) => {
  const y = 1.6 + i * 1.2
  s.addShape(pres.shapes.OVAL, { x: 7.7, y, w: 0.65, h: 0.65, fill: { color: C.accent1 }, line: { type: 'none' }, objectName: 'safety-num-' + i })
  txt(s, String(i + 1), { x: 7.7, y, w: 0.65, h: 0.65, fontSize: 18, bold: true, color: C.background1, align: 'center', valign: 'middle', fontFace: 'Arial' })
  txt(s, h, { x: 8.6, y: y - 0.02, w: 4.1, h: 0.4, fontSize: 18, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: 8.6, y: y + 0.38, w: 4.1, h: 0.6, fontSize: 14, color: C.text1 })
})
card(s, 7.7, 5.3, 5.0, 1.2, C.background2, 'safety-privacy')
iconCircle(s, 7.95, 5.55, 0.7, 'lock', C.text2, 'w', 'safety-lock')
txt(s, 'The details live only inside the QR code. Nothing is saved on a server.', { x: 8.85, y: 5.45, w: 3.7, h: 0.9, fontSize: 14, color: C.text1, valign: 'middle' })
s.addNotes('Parents can make a QR safety card for a child or an elderly person. If they get lost, anyone who scans the card can call the family right away. The details are stored only inside the QR code, so nothing private is kept on a server.')

// 9. Built for everyone
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Features' })
s.addText('Built for every Indian phone user', { placeholder: 'title' })
;[
  ['5', 'Languages', 'English, Hindi, Tamil, Malayalam and Telugu.'],
  ['Offline', 'Works without internet', 'Sightings are saved and sent when the signal returns.'],
  ['PWA', 'No app store needed', 'Install from the browser. Small and quick to download.'],
  ['Aa', 'Easy to read', 'Bigger text and a simpler view for elders.'],
].forEach(([big, h, b], i) => {
  const x = 0.6 + (i % 2) * 4.05, y = 1.55 + Math.floor(i / 2) * 2.6
  card(s, x, y, 3.75, 2.35, C.background2, 'stat-' + i)
  txt(s, big, { x: x + 0.35, y: y + 0.25, w: 3.1, h: 0.8, fontSize: 40, bold: true, color: C.accent1, fontFace: 'Arial', valign: 'middle' })
  txt(s, h, { x: x + 0.35, y: y + 1.1, w: 3.1, h: 0.4, fontSize: 17, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: x + 0.35, y: y + 1.5, w: 3.1, h: 0.75, fontSize: 14, color: C.text1 })
})
phone(s, 'browse-ta.png', 9.6, 0.55, 5.8, 'Seen Browse screen in Tamil')
txt(s, 'The same app in Tamil', { x: 9.25, y: 6.45, w: 3.6, h: 0.35, fontSize: 12, italic: true, color: C.accent6, align: 'center' })
s.addNotes('Seen is made for India: five languages, it works offline, it installs straight from the browser with no app store, and there is a bigger-text mode for elders. The phone shows the same Browse screen in Tamil.')

// 10. Architecture
pres.addSection({ title: 'Technology' })
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Technology' })
s.addText('How the system is built', { placeholder: 'title' })
function box(x, y, w, h, ic, title, desc, id, dark = false) {
  card(s, x, y, w, h, dark ? C.text1 : C.background2, 'box-' + id)
  iconCircle(s, x + 0.3, y + (h - 0.7) / 2, 0.7, ic, dark ? C.accent1 : C.text2, 'w', 'box-' + id)
  txt(s, title, { x: x + 1.2, y: y + 0.22, w: w - 1.4, h: 0.4, fontSize: 17, bold: true, color: dark ? C.background1 : C.text1, fontFace: 'Arial' })
  txt(s, desc, { x: x + 1.2, y: y + 0.62, w: w - 1.4, h: h - 0.8, fontSize: 13, color: dark ? 'FFE1CF' : C.text1 })
}
box(0.6, 2.85, 3.4, 1.9, 'smartphone', 'Phone app', 'React website that installs like an app (PWA).', 'app', true)
box(5.3, 1.45, 4.3, 1.45, 'cloud', 'Cloudflare', 'Puts the app online for free, fast everywhere.', 'cf')
box(5.3, 3.08, 4.3, 1.45, 'database', 'Supabase', 'Database, login and photo storage, with safety rules.', 'sb')
box(5.3, 4.71, 4.3, 1.45, 'server', 'Backend (Python)', 'FastAPI server: sends alerts and runs face matching.', 'be')
box(10.1, 4.71, 2.6, 1.45, 'bell', 'Firebase', 'Push alerts, with SMS as backup.', 'fb')
const L = (x, y, w, h, flipV, id) => s.addShape(pres.shapes.LINE, { x, y, w, h, flipV, line: { color: C.accent2, width: 2, endArrowType: 'triangle', beginArrowType: 'triangle' }, objectName: 'link-' + id })
L(4.0, 2.18, 1.3, 1.62, true, 'cf')
L(4.0, 3.8, 1.3, 0.0, false, 'sb')
L(4.0, 3.8, 1.3, 1.63, false, 'be')
L(9.6, 5.43, 0.5, 0, false, 'fb')
L(7.45, 4.53, 0, 0.18, false, 'sb-be')
s.addNotes('The phone app is a React website that can be installed like an app. Cloudflare hosts it for free. Supabase stores cases, sightings, users and photos, with rules on who can see what. The Python backend sends alerts and runs face matching. Firebase delivers push alerts, with SMS as a backup.')

// 11. Security
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Technology' })
s.addText('Safe and private by design', { placeholder: 'title' })
;[
  ['shield', 'Police approval', 'Every missing-person case is checked before it goes public.'],
  ['lock', 'Secret keys hidden', 'Keys stay in .env files on the server, never in the app or on GitHub.'],
  ['users', 'Strict data rules', 'The public sees only approved and found cases.'],
  ['qr', 'Private safety cards', 'Card details live inside the QR code, not on a server.'],
  ['camera', 'Protected photos', 'Photos of found people are seen only by the finder and police.'],
  ['trash', 'Your data, your choice', 'Users can delete their account at any time.'],
].forEach(([ic, h, b], i) => {
  const x = 0.6 + (i % 3) * 4.15, y = 1.55 + Math.floor(i / 3) * 2.6
  card(s, x, y, 3.8, 2.3, C.background2, 'sec-card-' + i)
  iconCircle(s, x + 0.35, y + 0.35, 0.75, ic, C.text2, 'w', 'sec-' + i)
  txt(s, h, { x: x + 1.3, y: y + 0.4, w: 2.3, h: 0.7, fontSize: 17, bold: true, color: C.text1, fontFace: 'Arial', valign: 'middle' })
  txt(s, b, { x: x + 0.35, y: y + 1.3, w: 3.15, h: 0.85, fontSize: 14, color: C.text1 })
})
s.addNotes('Privacy and safety matter for an app like this. Police approve cases, secret keys are never in the app, database rules limit what the public can see, safety cards keep data inside the QR code, found-person photos are private, and users can delete their accounts.')

// 12. Tech stack
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Technology' })
s.addText('Technology used', { placeholder: 'title' })
const rows = [
  ['App', ['React 19', 'Vite', 'Tailwind CSS', 'PWA (installable)']],
  ['Maps', ['Leaflet', 'OpenStreetMap']],
  ['Database + login', ['Supabase', 'PostgreSQL + PostGIS', 'Google login']],
  ['Backend', ['Python', 'FastAPI']],
  ['AI', ['DeepFace (Facenet512)', 'TensorFlow']],
  ['Alerts', ['Firebase Cloud Messaging', 'SMS']],
  ['Hosting', ['Cloudflare Workers', 'Cloudflare Tunnel']],
  ['Languages', ['i18next', '5 Indian languages']],
]
rows.forEach(([label, chips], r) => {
  const y = 1.5 + r * 0.66
  txt(s, label, { x: 0.6, y, w: 2.8, h: 0.48, fontSize: 16, bold: true, color: C.text2, valign: 'middle', fontFace: 'Arial' })
  let x = 3.5
  chips.forEach((c, k) => {
    const w = c.length * 0.105 + 0.6
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.48, rectRadius: 0.24, fill: { color: r % 2 ? C.background2 : 'FBEFE9' }, line: { type: 'none' }, objectName: `chip-${r}-${k}` })
    txt(s, c, { x, y, w, h: 0.48, fontSize: 14, color: C.text1, align: 'center', valign: 'middle' })
    x += w + 0.2
  })
})
s.addNotes('Read through the technologies by group. Key words to know: React for the screens, Supabase for the database and login, FastAPI for the backend, DeepFace for face matching, Firebase for push alerts, and Cloudflare for hosting.')

// 13. Future
pres.addSection({ title: 'Closing' })
s = pres.addSlide({ masterName: 'SEEN_CONTENT', sectionTitle: 'Closing' })
s.addText('What comes next', { placeholder: 'title' })
;[
  ['cloud', 'Backend in the cloud', 'Run alerts and AI 24/7 instead of on a laptop.'],
  ['shield', 'Link with police systems', 'Share cases with official police databases.'],
  ['phone', 'Voice alerts', 'Local-language voice calls for basic phones.'],
  ['globe', 'More languages', 'Add Kannada, Bengali, Marathi and more.'],
].forEach(([ic, h, b], i) => {
  const x = 0.6 + i * 3.1
  card(s, x, 1.55, 2.8, 3.55, C.background2, 'future-' + i)
  iconCircle(s, x + 0.35, 1.9, 0.85, ic, C.accent1, 'w', 'future-' + i)
  txt(s, h, { x: x + 0.35, y: 3.0, w: 2.2, h: 0.75, fontSize: 18, bold: true, color: C.text1, fontFace: 'Arial' })
  txt(s, b, { x: x + 0.35, y: 3.8, w: 2.2, h: 1.1, fontSize: 14, color: C.text1 })
})
card(s, 0.6, 5.4, 12.1, 1.15, C.text1, 'limits')
txt(s, [{ text: 'Limits today:  ', options: { bold: true, color: C.background1 } }, { text: 'the backend runs on a laptop, and face matching works best with clear, front-facing photos.', options: { color: 'FFE1CF' } }], { x: 0.95, y: 5.5, w: 11.4, h: 0.95, fontSize: 16, valign: 'middle' })
s.addNotes('Be honest about limits: the backend runs on a laptop for now, and face matching needs clear photos. Next steps: move the backend to the cloud, connect with police systems, add voice alerts and more languages.')

// 14. Thank you
s = pres.addSlide({ masterName: 'SEEN_DARK', sectionTitle: 'Closing' })
s.addImage({ path: A('logo.png'), x: 0.8, y: 0.85, w: 1.25, h: 1.25, altText: 'Seen logo', objectName: 'logo-end' })
s.addText('Thank you', { placeholder: 'title' })
s.addText([
  { text: 'Questions?', options: { bold: true, breakLine: true } },
  { text: 'Try the app: seen.sabin-sanjay.workers.dev', options: { fontSize: 18, color: 'FFE1CF' } },
], { placeholder: 'body' })
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.05, y: 1.45, w: 3.5, h: 3.5, rectRadius: 0.3, fill: { color: C.background1 }, line: { type: 'none' }, objectName: 'qr-tile' })
s.addImage({ path: A('qr.png'), x: 9.25, y: 1.65, w: 3.1, h: 3.1, altText: 'QR code that opens the Seen app', objectName: 'qr' })
txt(s, 'Scan to open Seen', { x: 9.05, y: 5.15, w: 3.5, h: 0.4, fontSize: 16, bold: true, color: C.background1, align: 'center' })
s.addNotes('Thank the audience and invite questions. The QR code opens the live app, so people can try it on their phones.')

;(async () => {
  await pres.writeFile({ fileName: OUT })
  await applyTheme(OUT, THEME)
  console.log('written', OUT)
})()
