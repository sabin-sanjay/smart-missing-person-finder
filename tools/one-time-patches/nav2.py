import os, sys
os.chdir(sys.argv[1])  # frontend/src

p = 'components/Layout.jsx'
s = open(p, encoding='utf-8').read()

# header: wider on big screens, with the top menu in the middle
old = """        <div className="bk-panel !py-3.5 flex items-center justify-between gap-2 max-w-xl mx-auto">"""
new = """        <div className="bk-panel !py-3.5 flex items-center justify-between gap-3 max-w-xl md:max-w-4xl mx-auto">"""
assert old in s; s = s.replace(old, new, 1)

old = """          {/* Language menu: the phone's own list pops up"""
new = """          {/* Tablets and computers: the menu sits here, in the top bar */}
          <nav className="hidden md:block flex-1 max-w-md" aria-label="Main menu">
            <TabNav items={menuItems} active={activeTab} variant="top" />
          </nav>
          {/* Language menu: the phone's own list pops up"""
assert old in s; s = s.replace(old, new, 1)

# main: wider on big screens, less bottom space when there's no bottom bar
old = """      <main className="relative z-[1] flex-1 w-full max-w-xl mx-auto px-3 pt-1 pb-28">"""
new = """      <main className="relative z-[1] flex-1 w-full max-w-xl md:max-w-2xl mx-auto px-3 md:px-5 pt-1 md:pt-4 pb-28 md:pb-12">"""
assert old in s; s = s.replace(old, new, 1)

# bottom bar: phones only, using TabNav
start = s.index("      {/* Bottom menu: a frosted-glass bar")
end = s.index("      </nav>", start) + len("      </nav>")
s = s[:start] + """      {/* Phones: the menu is a glass tab bar at the bottom (hidden on bigger screens) */}
      <nav
        className="md:hidden fixed inset-x-0 bottom-0 px-4 z-10"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
        aria-label="Main menu"
      >
        <TabNav items={menuItems} active={activeTab} variant="bottom" className="max-w-md mx-auto" />
      </nav>""" + s[end:]

s = s.replace("import Icon from './Icons'", "import Icon from './Icons'\nimport TabNav from './TabNav'")
open(p, 'w', encoding='utf-8').write(s)

css = '''

/* ===================================================================
   MODERN, RESPONSIVE, SMOOTH
   - top menu style (tablets/computers)
   - smooth hover effects (only on devices with a mouse, so phones don't
     get "stuck" highlights)
   - calmer glow, consistent soft transitions
   =================================================================== */
@layer components {
  /* one easing curve for every movement in the app */
  .tab, .seg-tab, .bk-btn, .bk-row, .search-pill, .glass-pill, .icon-circle {
    transition:
      color 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      background-color 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      border-color 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
      filter 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* ---- top menu (tablets/computers) ---- */
  .tabbar-top { padding: 4px; border-radius: 9999px; }
  .tabbar-top .tab-indicator { top: 4px; bottom: 4px; left: 4px; border-radius: 9999px; }
  .tab-top {
    flex-direction: row;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.55rem 0.5rem;
    border-radius: 9999px;
    font-size: 0.8rem;
  }
  .tab-top.tab-active::after { display: none; }

  /* calmer, more minimal glow */
  @keyframes red-breathe {
    0%, 100% {
      box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.7), inset 0 -5px 12px rgb(255 30 40 / 0.3),
                  0 0 12px rgb(255 40 50 / 0.45), 0 0 26px rgb(255 30 40 / 0.25), 0 8px 18px -8px rgb(0 0 0 / 0.55);
    }
    50% {
      box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.75), inset 0 -5px 14px rgb(255 30 40 / 0.38),
                  0 0 16px rgb(255 40 50 / 0.6), 0 0 34px rgb(255 30 40 / 0.35), 0 8px 18px -8px rgb(0 0 0 / 0.55);
    }
  }
}

/* ---- smooth hover (mouse / trackpad only) ---- */
@media (hover: hover) and (pointer: fine) {
  .tab:not(.tab-active):hover,
  .seg-tab:not(.seg-tab-on):hover {
    color: #fff;
    background-color: rgb(255 255 255 / 0.08);
  }
  .tab:not(.tab-active):hover svg { transform: translateY(-2px); }

  .bk-btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
  .bk-btn:active { transform: translateY(0) scale(0.98); }

  a.bk-row:hover, .search-pill:focus-within {
    border-color: rgb(255 255 255 / 0.5);
    background-color: rgb(255 255 255 / 0.06);
    transform: translateY(-1px);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4), 0 14px 30px -14px rgb(255 30 40 / 0.35);
  }
  a.bk-row:hover .icon-circle { border-color: rgb(255 120 125 / 0.8); box-shadow: 0 0 12px rgb(255 40 50 / 0.45); }
  .glass-pill:hover { border-color: rgb(255 255 255 / 0.6); background-color: rgb(255 255 255 / 0.2); }
}
'''
open('index.css', 'a', encoding='utf-8').write(css)
print('ok')
