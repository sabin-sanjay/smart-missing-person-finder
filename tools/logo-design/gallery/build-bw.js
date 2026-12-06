const fs = require('fs'), path = require('path')
const B = path.resolve(__dirname, '../bw')
const items = [
  ['b3-A.svg', 'Night Owl', 'An owl that never sleeps, watching over the town at night. Its two eyes are map pins: it sees exactly where people are. NEW.', true],
  ['b3-D.svg', 'Footsteps L', 'Footprints walk down and turn the corner, drawing the letter L for Lumen. The last step is a map pin: the journey ends where they are found. NEW.', true],
  ['b3-B.svg', 'In Our Hands', 'An open hand with a map pin in the palm: the place where they are is safe in the community hands. NEW.'],
  ['b3-F.svg', 'Embrace', 'Two people hugging; the space between their arms is a heart: the moment of reunion. NEW.'],
  ['b3-C.svg', 'Homing Pigeon', 'A homing pigeon always finds its way home. Its wing is a map pin: Lumen brings people home. NEW.'],
  ['moon/logo.svg', 'Moon Face', 'Hidden image: a crescent moon and a star. Look again: the inner edge of the moon is a face gazing at the star: someone searching the night for the one they love. Lumen (light) is the star. Live in the app now.'],
  ['hidden-2.svg', 'Lighthouse L', 'Hidden image: a lighthouse sending out light. Its tower and base secretly form the letter L for Lumen.'],
  ['logo.svg', 'Found in the Light', 'Hidden image: a beam of light shines into the dark. A person is hidden in the dark and only shows where the light touches them. Lumen = light: the app brings hidden people into view.'],
  ['more-4.svg', 'Half Found', 'One person: the left half is solid (found), the right half is dotted (still missing). The app\'s job: turn dotted people solid.'],
  ['more-6.svg', 'Watchful Pin', 'A map pin whose round head is an eye: the whole neighbourhood keeping watch over one place.'],
  ['more-7.svg', 'L Marks the Spot', 'The letter L for Lumen, with a map pin dropped into its corner: "this is where they are".'],
  ['more-5.svg', 'Shadow Pin', 'A person standing in the light; their shadow is a map pin. Everyone leaves a place behind them.'],
  ['fresh-2.svg', 'The Missing Piece', 'A person made of puzzle pieces, one piece being put back: finding them makes the family whole again.'],
  ['fresh-3.svg', 'Ripple', 'A person at the centre of rings spreading outward: the alert travelling through the neighbourhood.'],
  ['more-8.svg', 'Safe Hands', 'Two cupped hands hold a person safely: the community protecting its own.'],
]
const uri = (f) => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(B, f)).toString('base64')
const cards = items.map(([f, name, why, pick], i) => `<article class="card">
  <div class="big"><img src="${uri(f)}" alt="Logo option ${i + 1}: ${name}"></div>
  <div class="row"><span class="n">${i + 1}</span><h2>${name}</h2>${pick ? '<span class="tag">Top pick</span>' : ''}</div>
  <p>${why}</p>
  <div class="sizes"><img src="${uri(f)}" width="48" alt=""><img src="${uri(f)}" width="28" alt=""><img src="${uri(f)}" width="18" alt=""><span>small sizes</span></div>
</article>`).join('')
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Lumen logo options</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE: a design review of black-and-white logo marks, plain words
   IDEA: a studio's mark sheet: numbered marks on clean board
   PICTURE: the marks themselves, large, black on light grey cards
   COLOUR and TYPE: pure black and white (as asked), grey cards; Space Grotesk + Instrument Sans
   LAYOUT: black header with the question, then a grid of numbered cards */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#0c0c0c);--card:light-dark(#f2f2f2,#1c1c1c);--ink:light-dark(#000,#fff);--soft:light-dark(#666,#aaa)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,sans-serif;overflow-x:clip}
header{background:#000;color:#fff;padding:clamp(28px,5vw,56px) max(5vw,16px) 36px}
h1{font:700 clamp(30px,5vw,46px)/1.05 "Space Grotesk",sans-serif;margin:0 0 10px;text-wrap:balance}
header p{margin:0;max-width:62ch;font-size:17px;color:#ddd}
main{max-width:1240px;margin:0 auto;padding:28px max(5vw,16px) 48px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:18px}
.card{background:var(--card);border-radius:24px;padding:18px}
.big{display:grid;place-items:center;padding:6px 0 12px}.big img{width:min(180px,62%);height:auto}
.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:var(--bg);font:700 16px "Space Grotesk",sans-serif}
h2{font:700 20px/1.2 "Space Grotesk",sans-serif;margin:0}
.tag{font-size:13px;font-weight:600;border:1.5px solid var(--ink);border-radius:999px;padding:1px 10px}
.card p{margin:8px 0 12px;color:var(--soft);font-size:15px}
.sizes{display:flex;align-items:center;gap:12px}.sizes span{font-size:13px;color:var(--soft)}
.note{margin-top:28px;background:var(--card);border-radius:24px;padding:20px}
.note b{font-family:"Space Grotesk",sans-serif}
</style></head><body>
<header><h1>New logos for Lumen</h1><p>${items.length} black-and-white designs. The 5 marked NEW are the latest batch. Reply in chat with the number you like, and I will put it in the app.</p></header>
<main><div class="grid">${cards}</div>
<div class="note"><b>Want even more?</b> Say "more" again, or tell me which one is closest and what to change (for example "number 2 but simpler").</div></main>
</body></html>`
fs.writeFileSync(path.join(__dirname, 'index.html'), html)
console.log('ok', html.length)
