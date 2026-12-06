import os, sys, json
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---- Home: the 4 rows become QuickLinks (frequency of use + Hick's law) ----
h = open('pages/Home.jsx', encoding='utf-8').read()
start = h.index('      <Link to="/who-is-this" className="bk-row">')
end_marker = '      <Link to="/map" className="bk-row">'
end = h.index('</Link>', h.index(end_marker)) + len('</Link>\n')
h = h[:start] + '      <QuickLinks />\n' + h[end:]
h = h.replace("import useFadeEdges from '../lib/useFadeEdges'\n", "import useFadeEdges from '../lib/useFadeEdges'\nimport QuickLinks from '../components/QuickLinks'\n", 1)
open('pages/Home.jsx', 'w', encoding='utf-8').write(h)

# ---- Layout: every page enters with a stagger (replays when the page changes) ----
edit('components/Layout.jsx', [
("import { NavLink, Outlet } from 'react-router'", "import { NavLink, Outlet, useLocation } from 'react-router'"),
("        <Outlet />", "        <div key={pathname} className=\"page-enter\">\n          <Outlet />\n        </div>"),
])
s = open('components/Layout.jsx', encoding='utf-8').read()
i = s.index('export default function Layout'); j = s.index('{', i) + 1
s = s[:j] + "\n  const { pathname } = useLocation() // a new page = the entrance animation plays again" + s[j:]
open('components/Layout.jsx', 'w', encoding='utf-8').write(s)

# ---- loading: instant feedback (Doherty threshold): a moving bar + skeleton cards ----
edit('main.jsx', [("const loading = <p className=\"text-muted text-sm\">…</p>",
 """// Shown the moment a page starts loading, so you always get feedback in
// under 0.4 s (Doherty threshold): a moving bar at the top + grey placeholders.
const loading = (
  <div aria-busy="true" aria-label="Loading">
    <div className="load-bar" />
    <div className="skeleton h-28 mb-3" />
    <div className="skeleton h-16 mb-3" />
    <div className="skeleton h-16" />
  </div>
)""")])

# ---- Von Restorff: the one action that matters most stands out ----
edit('components/AlertsCard.jsx', [('<button onClick={turnOn} disabled={busy} className="bk-btn bk-btn-orange">',
                                     '<button onClick={turnOn} disabled={busy} className="bk-btn bk-btn-orange standout">')])

# ---- Peak-end: celebrations at the important "done" moments ----
edit('pages/ReportSighting.jsx', [
("import VoiceButton from '../components/VoiceButton'\n", "import VoiceButton from '../components/VoiceButton'\nimport Celebrate from '../components/Celebrate'\n"),
('        <p className="text-5xl">🙏</p>', '        <div className="flex justify-center py-2"><Celebrate /></div>'),
])
edit('pages/FoundSomeone.jsx', [
("import VoiceButton from '../components/VoiceButton'\n", "import VoiceButton from '../components/VoiceButton'\nimport Celebrate from '../components/Celebrate'\n"),
("      {sent && <p className=\"bk-sheet text-sm\">{t('found.thanks')}</p>}",
 "      {sent && (\n        <div className=\"bk-sheet text-sm flex items-center gap-4\">\n          <Celebrate size={56} />\n          <p>{t('found.thanks')}</p>\n        </div>\n      )}"),
])
edit('pages/CaseView.jsx', [
("import CaseMessages from '../components/CaseMessages'\n", "import CaseMessages from '../components/CaseMessages'\nimport Celebrate from '../components/Celebrate'\n"),
("          <span className=\"bk-chip bk-chip-blue\">🎉 {t('reunited.chip')}</span>",
 "          <div className=\"float-right\"><Celebrate size={64} /></div>\n          <span className=\"bk-chip bk-chip-blue\">🎉 {t('reunited.chip')}</span>"),
])

# ---- translations for "More" / "Show less" ----
T = {'en': ('More ({{count}})', 'Show less'), 'hi': ('और ({{count}})', 'कम दिखाएँ'), 'ta': ('மேலும் ({{count}})', 'குறைவாகக் காட்டு'),
     'ml': ('കൂടുതൽ ({{count}})', 'കുറച്ച് കാണിക്കുക'), 'te': ('మరిన్ని ({{count}})', 'తక్కువ చూపించు')}
for lang, (more, less) in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    d['home']['more'] = more; d['home']['less'] = less
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')

# ---- the motion system ----
open('index.css', 'a', encoding='utf-8').write(r'''

/* =====================================================================
   MOTION SYSTEM: 19 animation and UX principles, each written out below.
   Everything is short (under 0.4 s), uses transform/opacity/filter only
   (smooth on cheap phones) and is switched off for people who turned off
   animations on their phone.
   ===================================================================== */
:root {
  /* 14. TIMING: one scale of durations - small things move fast, big things slower */
  --t-fast: 120ms;   /* press, tiny icons */
  --t-base: 240ms;   /* buttons, chips, rows */
  --t-slow: 380ms;   /* cards, pages, celebrations */
  /* 9. SLOW IN, SLOW OUT: movements ease in and ease out, never start/stop abruptly */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  /* 11. FOLLOW-THROUGH: a spring that overshoots a little and settles */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 3. STAGGERING + 12. ARCS + 11. FOLLOW-THROUGH
   Each page's blocks arrive one after another, travelling on a gentle curve
   (up and slightly sideways) and settling with a tiny overshoot. */
@keyframes enter-arc {
  0%   { opacity: 0; transform: translate(-10px, 22px) scale(0.97); }
  60%  { opacity: 1; transform: translate(2px, -3px) scale(1.005); }
  100% { opacity: 1; transform: translate(0, 0) scale(1); }
}
.page-enter > * > * { animation: enter-arc var(--t-slow) var(--ease-out) both; }
.page-enter > * > *:nth-child(1) { animation-delay: 0ms; }
.page-enter > * > *:nth-child(2) { animation-delay: 45ms; }
.page-enter > * > *:nth-child(3) { animation-delay: 90ms; }
.page-enter > * > *:nth-child(4) { animation-delay: 135ms; }
.page-enter > * > *:nth-child(5) { animation-delay: 180ms; }
.page-enter > * > *:nth-child(6) { animation-delay: 225ms; }
.page-enter > * > *:nth-child(n+7) { animation-delay: 260ms; }
.stagger > * { animation: enter-arc var(--t-slow) var(--ease-out) both; animation-delay: calc(var(--i, 0) * 50ms); }

/* 7. ANTICIPATION + 4. SQUASH AND STRETCH + 1. EXAGGERATION + 11. FOLLOW-THROUGH
   Pressing a button first squashes it (wider, shorter) as if winding up;
   letting go springs it back past its size and settles. Main buttons do it
   a little more strongly (exaggeration), because they matter most. */
.bk-btn, .bk-row, .call-tile, .glass-pill, .lq-pill, .nav-circle, .nav-active, .icon-circle, .tab, .seg-tab {
  transition:
    transform var(--t-slow) var(--ease-spring),
    background-color var(--t-base) var(--ease-in-out),
    border-color var(--t-base) var(--ease-in-out),
    box-shadow var(--t-base) var(--ease-in-out),
    color var(--t-base) var(--ease-in-out),
    filter var(--t-base) var(--ease-in-out);
}
.bk-btn:active, .call-tile:active, .glass-pill:active, .lq-pill:active, .nav-circle:active, .nav-active:active {
  transform: scale(1.04, 0.92);      /* squash */
  transition-duration: var(--t-fast); /* anticipation is quick */
  transition-timing-function: var(--ease-out);
}
.bk-btn-orange:active, .bk-btn-ink:active { transform: scale(1.07, 0.88); } /* exaggerated for the main action */
.bk-row:active { transform: scale(0.98); transition-duration: var(--t-fast); }

/* 16. SECONDARY ACTION: while a main button is pressed, a soft glow ring
   spreads behind it, supporting the main squash movement. */
.bk-btn-orange, .bk-btn-ink { position: relative; }
.bk-btn-orange::after, .bk-btn-ink::after {
  content: ""; position: absolute; inset: -4px; border-radius: inherit;
  box-shadow: 0 0 0 0 rgb(255 59 64 / 0.55);
  opacity: 0; transition: opacity var(--t-base) var(--ease-out), box-shadow var(--t-slow) var(--ease-out);
  pointer-events: none;
}
.bk-btn-orange:active::after, .bk-btn-ink:active::after { opacity: 1; box-shadow: 0 0 0 8px rgb(255 59 64 / 0); transition-duration: 0s, var(--t-slow); }

/* 2. ORIGIN AWARENESS: things grow out of where they come from. The menu
   pill opens from its icon side; badges and chips pop from their left;
   celebrations burst from their centre; dropdown-style rows from the top. */
@keyframes grow-from-origin { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
.nav-active { transform-origin: left center; animation: grow-from-origin var(--t-base) var(--ease-spring) both; }
.badge, .bk-chip { transform-origin: left center; animation: grow-from-origin var(--t-base) var(--ease-spring) both; animation-delay: 120ms; }
.celebrate { transform-origin: center; }

/* 8. FITTS'S LAW: things you tap are big enough (at least 44 px tall) and
   small chips get an invisible larger tap area around them. */
.bk-btn, .lq-pill, .glass-pill { min-height: 44px; }
.badge, .bk-chip { position: relative; }
.lq-pill::before, .glass-pill::before {
  content: ""; position: absolute; inset: -6px; /* bigger invisible tap target */
}
.lq-pill, .glass-pill { position: relative; }

/* 13. VON RESTORFF EFFECT: the one action that matters most on a screen
   looks different from everything else - a slow pulsing ring
   ("Turn on alerts" and the 112 emergency tile). */
@keyframes standout-ring {
  0%, 100% { box-shadow: 0 0 0 0 rgb(255 59 64 / 0.0), 0 10px 24px -10px rgb(225 20 28 / 0.7); }
  50%      { box-shadow: 0 0 0 7px rgb(255 59 64 / 0.18), 0 10px 24px -10px rgb(225 20 28 / 0.7); }
}
.standout, .call-tile:first-child { animation: standout-ring 2.4s var(--ease-in-out) infinite; }

/* 17. SOLID DRAWING: one light source for everything - light from above
   (bright top edge), shadow below - so every surface feels solid and
   consistent in depth. */
.bk-btn, .badge, .bk-chip, .call-tile, .icon-circle, .nav-circle {
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 -1px 0 rgb(0 0 0 / 0.18), 0 2px 6px rgb(20 2 4 / 0.3);
}

/* 15. INTERRUPTIBLE MOTION: everything you can touch uses transitions (not
   one-way animations), so if you tap again halfway, it simply turns around
   from where it is instead of finishing first. (See the transition list above.) */

/* 6. DOHERTY THRESHOLD: feedback in under 0.4 s - presses respond at once
   (above) and loading pages show a moving bar + grey placeholders at once. */
@keyframes load-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(250%); } }
.load-bar {
  position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 50; overflow: hidden;
}
.load-bar::after {
  content: ""; position: absolute; inset: 0; width: 40%;
  background: linear-gradient(90deg, transparent, #ff3b40, transparent);
  animation: load-bar 0.9s var(--ease-in-out) infinite;
}
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
.skeleton {
  border-radius: var(--r-card, 28px);
  background: linear-gradient(90deg, rgb(255 255 255 / 0.05) 25%, rgb(255 255 255 / 0.12) 50%, rgb(255 255 255 / 0.05) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.2s linear infinite;
}

/* 19. PEAK-END RULE (with 12. ARCS and 11. FOLLOW-THROUGH): the best moments
   (sighting sent, found person registered, reunited) end with a celebration:
   a check mark that draws itself and confetti flying out on curved paths. */
.celebrate { position: relative; display: inline-block; }
.celebrate-check { width: 100%; height: 100%; overflow: visible; }
.celebrate-check circle {
  stroke: #ff3b40; stroke-width: 3; stroke-dasharray: 151; stroke-dashoffset: 151;
  animation: draw 0.5s var(--ease-out) 0.05s forwards;
  filter: drop-shadow(0 0 6px rgb(255 59 64 / 0.6));
}
.celebrate-check path {
  stroke: #fff; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 40; stroke-dashoffset: 40;
  animation: draw 0.35s var(--ease-out) 0.45s forwards;
}
@keyframes draw { to { stroke-dashoffset: 0; } }
.celebrate { animation: pop-in var(--t-slow) var(--ease-spring) both; }
@keyframes pop-in { 0% { transform: scale(0.4); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.confetti {
  position: absolute; left: 50%; top: 50%; width: 7px; height: 11px; border-radius: 2px;
  background: var(--c); opacity: 0;
  animation: confetti-arc 0.9s var(--ease-out) forwards;
  animation-delay: calc(0.35s + var(--i) * 12ms);
}
/* the piece flies out along its angle, rises, then falls on a curve */
@keyframes confetti-arc {
  0%   { opacity: 1; transform: rotate(var(--a)) translateY(0) rotate(0deg); }
  55%  { opacity: 1; transform: rotate(var(--a)) translateY(calc(var(--d) * -1)) rotate(200deg); }
  100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(var(--d) * -0.75)) translateX(10px) rotate(360deg); }
}

/* 18. FREQUENCY OF USE and 10. HICK'S LAW live in components/QuickLinks.jsx:
   the shortcuts you use most move to the top, and only 3 are shown at once. */

/* 5. RUBBER BANDING lives in lib/useFadeEdges.js: pulling a carousel past
   its end stretches it with resistance and springs back. */

@media (prefers-reduced-motion: reduce) {
  .page-enter > * > *, .stagger > *, .nav-active, .badge, .bk-chip, .standout, .call-tile:first-child,
  .celebrate, .confetti, .celebrate-check circle, .celebrate-check path, .load-bar::after, .skeleton {
    animation: none !important;
  }
  .celebrate-check circle, .celebrate-check path { stroke-dashoffset: 0; }
}
''')
print('ok')
