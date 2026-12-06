const fs = require('fs'), path = require('path')
const S = path.resolve(__dirname, '..')
const items = [
  ['logo5/logo.svg', 'Diya', 'An Indian oil lamp. Its flame is a map pin: light plus location. Live in the app now.'],
  ['logo4/logo.svg', 'Constellation pin', 'A map pin made of connected dots (the community) with a bright star (the person found).'],
  ['logo5/idea-2.svg', 'Lotus', 'India\'s flower of hope, holding a person in its centre petal.'],
  ['logo5/idea-3.svg', 'Compass', 'A compass whose north needle points to a person: pointing the way to them.'],
  ['logo3/idea-2.svg', 'Watchful eye', 'The community keeps an eye out; the pupil is a person.'],
  ['logo3/idea-3.svg', 'Heart pin', 'A heart (family) ending in a map-pin point, with a person inside: bring them home.'],
  ['logo4/idea-B.svg', 'Journey home', 'One line: a person walks down into the letter L for Lumen and ends in a heart.'],
  ['logo3/idea-1.svg', 'Flame of hope', 'A flame of light with a person cut out of it.'],
  ['logo2/logo.svg', 'Magnifier', 'A magnifying glass with a person inside: searching.'],
  ['logo2/logo-C.svg', 'L with a dot', 'The letter L whose foot ends in a glowing location dot.'],
  ['logo/logo.svg', 'Signal pin', 'A pin with a person and signal waves: alerts going out nearby.'],
]
const uri = (f) => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(S, f)).toString('base64')
const cards = items.map(([f, name, why], i) => `<article class="card">
  <div class="big"><img src="${uri(f)}" alt="Logo option ${i + 1}: ${name}"></div>
  <div class="row"><span class="n">${i + 1}</span><h2>${name}</h2></div>
  <p>${why}</p>
  <div class="sizes"><img src="${uri(f)}" width="48" alt=""><img src="${uri(f)}" width="28" alt=""><img src="${uri(f)}" width="18" alt=""><span>small sizes</span></div>
</article>`).join('')
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lumen logo options</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE: a friendly design review, plain words for a beginner choosing a logo
   IDEA: a designer's pin-board of numbered logo cards
   PICTURE: the logos themselves, large, on the app's warm gradient header
   COLOUR and TYPE: maroon #5F0502 to orange #DB9163 (the app's own), white cards; Space Grotesk + Instrument Sans
   LAYOUT: gradient header with the question, then a grid of numbered cards */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#140706);--card:light-dark(#f8f8f8,#24100e);--ink:light-dark(#170807,#f6ece8);--soft:light-dark(#767676,#c9b5ae)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,sans-serif;overflow-x:clip}
header{background:linear-gradient(180deg,#5F0502,#B72E0D 55%,#DB9163);color:#fff;padding:clamp(28px,5vw,56px) max(5vw,16px) 40px;border-radius:0 0 36px 36px}
h1{font:700 clamp(30px,5vw,46px)/1.05 "Space Grotesk",sans-serif;margin:0 0 10px;text-wrap:balance}
header p{margin:0;max-width:60ch;font-size:17px;opacity:.95}
main{max-width:1240px;margin:0 auto;padding:28px max(5vw,16px) 48px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:18px}
.card{background:var(--card);border-radius:24px;padding:18px}
.big{display:grid;place-items:center;padding:6px 0 12px}.big img{width:min(170px,60%);height:auto;filter:drop-shadow(0 8px 18px rgb(95 5 2 / .25))}
.row{display:flex;align-items:center;gap:10px}
.n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#170807;color:#fff;font:700 16px "Space Grotesk",sans-serif}
:root[data-theme=dark] .n{background:#f6ece8;color:#170807}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .n{background:#f6ece8;color:#170807}}
h2{font:700 20px/1.2 "Space Grotesk",sans-serif;margin:0}
.card p{margin:8px 0 12px;color:var(--soft);font-size:15px}
.sizes{display:flex;align-items:center;gap:12px}.sizes span{font-size:13px;color:var(--soft)}
.note{margin-top:28px;background:var(--card);border-radius:24px;padding:20px;font-size:16px}
.note b{font-family:"Space Grotesk",sans-serif}
</style></head><body>
<header><h1>Which Lumen logo do you like?</h1><p>Here are all ${items.length} designs so far. Reply in chat with the number you like, or tell me what you want that none of these have.</p></header>
<main><div class="grid">${cards}</div>
<div class="note"><b>Not quite right?</b> Tell me the feeling you want, for example: "modern and simple", "a letter L", "hands", "an animal", "Indian style", or "like the logo of an app you love". I will design a new one around it.</div></main>
</body></html>`
fs.writeFileSync(path.join(__dirname, 'index.html'), html)
console.log('ok', html.length)
