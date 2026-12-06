import sys, os
SRC = sys.argv[1]  # frontend/src
os.chdir(SRC)

p = 'components/Icons.jsx'; s = open(p, encoding='utf-8').read()
if 'globe:' not in s:
    s = s.replace("  users: 'M9 11", "  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z',\n  chevron: 'M9 6l6 6-6 6',\n  users: 'M9 11")
open(p, 'w', encoding='utf-8').write(s)

p = 'pages/Home.jsx'; s = open(p, encoding='utf-8').read()
old = """      <label className="bk-row !py-3.5">
        <Icon name="search" className="w-5 h-5 text-muted shrink-0" />"""
new = """      <label className="search-pill">
        <span className="icon-circle icon-circle-white"><Icon name="search" className="w-5 h-5" /></span>"""
assert old in s; s = s.replace(old, new)
s = s.replace('          <Icon name="scan" className="w-5 h-5 text-brand-600" />', '          <span className="icon-circle"><Icon name="scan" className="w-5 h-5" /></span>')
s = s.replace('          <Icon name="map" className="w-5 h-5 text-brand-600" />', '          <span className="icon-circle"><Icon name="map" className="w-5 h-5" /></span>')
s = s.replace('        <span aria-hidden="true" className="text-muted">›</span>', '        <Icon name="chevron" className="w-5 h-5 text-white/70" />')
s = s.replace('className="w-full bg-transparent outline-none text-[15px] placeholder:text-muted"', 'className="w-full bg-transparent outline-none text-[15px] text-white placeholder:text-white/60"')
open(p, 'w', encoding='utf-8').write(s)

# --- street-map pattern tile (drawn in code) ---
W = "#ffffff"
major = ["M-10 70 C80 60 150 110 230 90 S330 60 340 80",
         "M60 -10 C70 80 40 160 90 230 S110 320 100 330",
         "M-10 250 C70 230 120 260 200 240 S300 210 340 230",
         "M250 -10 C240 70 270 150 230 220 S220 300 240 330"]
minor = [f"M{x} -10 L{x+14} 330" for x in range(20, 320, 40)] + [f"M-10 {y} L330 {y-12}" for y in range(30, 320, 40)]
river = "M-10 170 C60 150 110 200 170 180 S260 140 330 160"
svg = ("<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320' viewBox='0 0 320 320'>"
       f"<g fill='none' stroke='{W}' stroke-opacity='0.05' stroke-width='1'>" + "".join(f"<path d='{d}'/>" for d in minor) + "</g>"
       f"<path d='{river}' fill='none' stroke='#ff3b40' stroke-opacity='0.16' stroke-width='9' stroke-linecap='round'/>"
       f"<g fill='none' stroke='{W}' stroke-opacity='0.13' stroke-width='3' stroke-linecap='round'>" + "".join(f"<path d='{d}'/>" for d in major) + "</g>"
       f"<circle cx='150' cy='118' r='14' fill='none' stroke='{W}' stroke-opacity='0.14' stroke-width='3'/>"
       "<g fill='#ff3b40' fill-opacity='0.5'><circle cx='230' cy='90' r='3.5'/><circle cx='90' cy='230' r='3'/></g></svg>").replace('#', '%23')

css = '''

/* ===================================================================
   FROSTED GLASS (red / black / white), from the user's latest reference:
   see-through glass cards with soft white edges, round glass icon
   buttons, a white search pill, a bottom menu of round buttons where the
   open page is a white pill, and a street-map pattern behind everything.
   These rules come last, so they win over the older looks above.
   =================================================================== */
@layer components {
  /* Page: deep red into charcoal, with the street-map pattern on top */
  .lq-backdrop {
    background:
      radial-gradient(90% 55% at 0% 0%, #8e1014 0%, transparent 65%),
      radial-gradient(70% 45% at 100% 100%, rgb(150 14 20 / 0.55) 0%, transparent 70%),
      linear-gradient(165deg, #3a0b0e 0%, #1d1416 45%, #2b2729 100%);
  }
  .lq-backdrop::after {
    content: "";
    position: absolute;
    inset: 0;
    background: url("data:image/svg+xml,SVG") 0 0 / 320px 320px repeat;
    opacity: 1;
    mix-blend-mode: normal;
    -webkit-mask-image: none;
    mask-image: none;
  }

  /* Frosted glass cards with a soft white edge */
  .bk-panel,
  .bk-liquid,
  .bk-stack > .bk-panel:not(:first-child),
  .bk-row,
  .bk-sheet {
    color: #fff;
    border: 1.5px solid rgb(255 255 255 / 0.28);
    background: linear-gradient(160deg, rgb(255 255 255 / 0.2) 0%, rgb(255 255 255 / 0.07) 45%, rgb(255 255 255 / 0.04) 100%);
    -webkit-backdrop-filter: blur(18px) saturate(1.3);
    backdrop-filter: blur(18px) saturate(1.3);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35), 0 12px 30px -14px rgb(0 0 0 / 0.55);
  }
  .bk-panel, .bk-stack > .bk-panel { border-radius: 1.9rem; }
  .bk-row { border-radius: 9999px; padding: 0.55rem 1rem 0.55rem 0.55rem; }
  .bk-panel::before, .bk-liquid::before { background: linear-gradient(180deg, rgb(255 255 255 / 0.1), transparent); }

  /* Round glass icon (left of a row) and a white one (search) */
  .icon-circle {
    display: inline-flex; align-items: center; justify-content: center;
    width: 2.5rem; height: 2.5rem; border-radius: 9999px; flex-shrink: 0;
    border: 1.5px solid rgb(255 255 255 / 0.35);
    background: rgb(255 255 255 / 0.12);
    color: #fff;
  }
  .icon-circle-white { background: #fff; color: #161214; border-color: #fff; }

  /* White-edged search pill */
  .search-pill {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.4rem 1rem 0.4rem 0.4rem;
    border-radius: 9999px;
    border: 1.5px solid rgb(255 255 255 / 0.3);
    background: rgb(255 255 255 / 0.16);
    -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px);
  }

  /* Small glass pill (language button) */
  .glass-pill {
    border-radius: 9999px; color: #fff;
    border: 1.5px solid rgb(255 255 255 / 0.35);
    background: rgb(255 255 255 / 0.14);
  }

  /* Filter chips: glass; the chosen one is a white pill with black text */
  .lq-pill { background: rgb(255 255 255 / 0.1); border: 1.5px solid rgb(255 255 255 / 0.3); color: #fff; }
  .lq-pill[aria-pressed="true"] { background: #fff; border-color: #fff; color: #161214; box-shadow: none; }

  /* Secondary buttons: glass outline. Main buttons stay glossy red. */
  .bk-btn-ghost, .bk-btn-line { background: rgb(255 255 255 / 0.1); border: 1.5px solid rgb(255 255 255 / 0.45); color: #fff; }
  .bk-chip-blue { background: #fff; color: #161214; }
  .bk-input { background: rgb(255 255 255 / 0.1); border: 1.5px solid rgb(255 255 255 / 0.25); color: #fff; border-radius: 1.1rem; }

  /* Bottom menu */
  .nav-bar {
    background: rgb(12 10 11 / 0.82);
    border: 1.5px solid rgb(255 255 255 / 0.18);
    -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
    box-shadow: 0 14px 30px -12px rgb(0 0 0 / 0.7);
  }
  .nav-circle { border: 1.5px solid rgb(255 255 255 / 0.3); background: rgb(255 255 255 / 0.1); color: #fff; }
  .nav-active { background: #fff; color: #161214; box-shadow: 0 6px 18px -8px rgb(255 255 255 / 0.5); }

  /* Language list: dark background, white text, so every language is readable */
  .lang-select, .lang-select option { background: #1c1a1b; color: #ffffff; }
}
'''.replace('SVG', svg)
p = 'index.css'; s = open(p, encoding='utf-8').read()
s += css
open(p, 'w', encoding='utf-8').write(s)
print('ok')
