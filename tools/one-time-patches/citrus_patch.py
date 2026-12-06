import os, sys, re
os.chdir(sys.argv[1])  # frontend

p = 'src/index.css'; s = open(p, encoding='utf-8').read()
# theme colours: links/icons and accent text become citrus on the red background
for k, v in {'brand-600': '#ffd23f', 'brand-700': '#ffe066', 'flame-600': '#ffd23f', 'tangerine': '#ffe066',
             'red-600': '#ffe066', 'red-700': '#fff0a3', 'red-50': '#6e1a10'}.items():
    s, n = re.subn(r'(--color-%s:\s*)#[0-9a-fA-F]{6}' % re.escape(k), r'\g<1>' + v, s, count=1)
    assert n, k
# map pattern + background shapes: red lines/dots become citrus
s = s.replace('%23ff3b40', '%23ffd23f')

s += '''

/* ===================================================================
   VERMILION RED + SNOWY WHITE + CITRUS YELLOW, as liquid crystal
   - deep vermilion page (map pattern in white and citrus on top)
   - snowy-white frosted glass cards with bright glass edges
   - glossy "liquid citrus" buttons, chips and badges with dark text
   These rules come last, so they win over the older looks above.
   =================================================================== */
@layer components {
  .lq-backdrop {
    background:
      radial-gradient(70% 45% at 100% 0%, rgb(255 210 63 / 0.28) 0%, transparent 65%),
      radial-gradient(80% 50% at 0% 100%, rgb(255 250 250 / 0.12) 0%, transparent 70%),
      linear-gradient(160deg, #e34234 0%, #c7321f 45%, #96200f 100%);
  }

  /* snowy-white liquid glass */
  .bk-panel,
  .bk-liquid,
  .bk-stack > .bk-panel:not(:first-child),
  .bk-row,
  .bk-sheet,
  .search-pill,
  .tabbar, .seg {
    color: #fffafa;
    border: 1.5px solid rgb(255 250 250 / 0.45);
    background:
      linear-gradient(155deg, rgb(255 250 250 / 0.26) 0%, rgb(255 250 250 / 0.1) 45%, rgb(255 250 250 / 0.06) 100%);
    -webkit-backdrop-filter: blur(18px) saturate(1.4);
    backdrop-filter: blur(18px) saturate(1.4);
    box-shadow:
      inset 0 1.5px 0 rgb(255 255 255 / 0.65),
      inset 0 -1px 0 rgb(255 255 255 / 0.12),
      inset 0 0 26px rgb(255 255 255 / 0.06),
      0 14px 34px -16px rgb(90 15 5 / 0.65);
  }
  .bk-panel::before, .bk-liquid::before {
    background: radial-gradient(120% 90% at 30% -20%, rgb(255 255 255 / 0.28), transparent 60%);
  }
  .nav-bar {
    background: rgb(120 25 12 / 0.55);
    border: 1.5px solid rgb(255 250 250 / 0.4);
  }
  .nav-circle, .icon-circle, .glass-pill, .lq-pill,
  .bk-btn-ghost, .bk-btn-line {
    background: rgb(255 250 250 / 0.16);
    border: 1.5px solid rgb(255 250 250 / 0.55);
    color: #fffafa;
  }
  .nav-active, .icon-circle-white, .bk-chip-blue, .badge-white,
  .lq-pill[aria-pressed="true"] { background: #fffafa; color: #7a1a0e; border-color: #fffafa; }
  .bk-input { background: rgb(255 250 250 / 0.14); border: 1.5px solid rgb(255 250 250 / 0.45); color: #fffafa; }
  .bk-input::placeholder { color: rgb(255 250 250 / 0.7); }
  .bk-input:focus { border-color: #ffd23f; box-shadow: 0 0 0 3px rgb(255 210 63 / 0.35); }

  /* glossy liquid citrus */
  .bk-btn-orange, .bk-btn-ink, .bk-liquid-orange,
  .bk-chip:not(.bk-chip-blue), .badge-red, .call-tile-red,
  .call-tile:first-child {
    color: #3d1d00 !important;
    background:
      radial-gradient(90% 70% at 30% 0%, rgb(255 255 255 / 0.65), transparent 60%),
      linear-gradient(180deg, #ffe45c 0%, #f9c80e 55%, #e0a400 100%) !important;
    border-color: rgb(255 255 255 / 0.6) !important;
    box-shadow:
      inset 0 1.5px 0 rgb(255 255 255 / 0.8),
      inset 0 -3px 8px rgb(170 110 0 / 0.35),
      0 10px 24px -10px rgb(255 200 20 / 0.75) !important;
    text-shadow: 0 1px 0 rgb(255 255 255 / 0.35);
  }
  .call-tile:first-child .call-label, .call-tile-red .call-label { color: #5a2c00 !important; }
  .badge-live { border-color: rgb(255 210 63 / 0.8); background: rgb(255 210 63 / 0.18); color: #fff3b0; }
  .live-dot { background: #ffd23f; }
  @keyframes live-pulse {
    0%   { box-shadow: 0 0 0 0 rgb(255 210 63 / 0.8); }
    70%  { box-shadow: 0 0 0 7px rgb(255 210 63 / 0); }
    100% { box-shadow: 0 0 0 0 rgb(255 210 63 / 0); }
  }
  .shape-ring-red { border-color: rgb(255 210 63 / 0.6); }
  .shape-dot { background: #ffd23f; box-shadow: 0 0 12px rgb(255 210 63 / 0.9); }
  .tab-active::after { background: #ffd23f; }
  .seg-tab-on .seg-count { background: #ffd23f; color: #3d1d00; }

  /* emergency tiles and leaflet popups readable on red */
  .call-tile { background: rgb(255 250 250 / 0.14); border-color: rgb(255 250 250 / 0.5); color: #fffafa; }
  .leaflet-popup-content-wrapper, .leaflet-popup-tip { background: #fffafa; color: #3a0e08; }
}
'''
open(p, 'w', encoding='utf-8').write(s)

for f in ('index.html', 'vite.config.js'):
    t = open(f, encoding='utf-8').read().replace('#0b0a0b', '#c7321f')
    open(f, 'w', encoding='utf-8').write(t)
print('ok')
