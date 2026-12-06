import os, sys
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- bottom menu ----------
s = open('components/Layout.jsx', encoding='utf-8').read()
start = s.index("      {/* Bottom menu (like the reference)")
end = s.index("      </nav>") + len("      </nav>")
s = s[:start] + """      {/* Bottom menu: a frosted-glass bar of equal tabs (icon + name).
          A white pill glides under the open page's tab. */}
      <nav
        className="fixed inset-x-0 bottom-0 px-4 z-10"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
      >
        <ul className="tabbar max-w-md mx-auto" style={{ gridTemplateColumns: `repeat(${menuItems.length}, 1fr)` }}>
          {activeTab >= 0 && (
            <li
              className="tab-indicator"
              aria-hidden="true"
              style={{ width: `calc((100% - 12px) / ${menuItems.length})`, transform: `translateX(${activeTab * 100}%)` }}
            />
          )}
          {menuItems.map((item) => (
            <li key={item.to}>
              {/* NavLink knows which page is open. "end" = Home only on exactly "/". */}
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => 'tab' + (isActive ? ' tab-active' : '')}
              >
                <Icon name={item.icon} className="w-[21px] h-[21px]" strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>""" + s[end:]
s = s.replace("import { NavLink, Outlet } from 'react-router'", "import { NavLink, Outlet, useLocation } from 'react-router'")
s = s.replace("""      : { to: '/login', label: t('nav.login'), icon: 'user' },
  ]
""", """      : { to: '/login', label: t('nav.login'), icon: 'user' },
  ]

  // Which menu tab is open (-1 = a page that isn't in the menu, e.g. a case page)
  const { pathname } = useLocation()
  const activeTab = menuItems.findIndex((m) => (m.to === '/' ? pathname === '/' : pathname.startsWith(m.to)))
""")
open('components/Layout.jsx', 'w', encoding='utf-8').write(s)

# ---------- Home filters ----------
s = open('pages/Home.jsx', encoding='utf-8').read()
start = s.index("      {/* 3. Heading + filter chips */}")
end = s.index("      </div>\n", s.index("{t(`home.filter${key[0].toUpperCase()}"))
end = s.index("      </div>\n", end + 1) + len("      </div>\n")
s = s[:start] + """      {/* 3. Heading + sliding filter tabs */}
      <h3 className="text-xl tracking-tight mt-3 px-1">{t('home.casesTitle')}</h3>
      <SlidingTabs
        label={t('home.casesTitle')}
        value={filter}
        onChange={setFilter}
        options={Object.keys(FILTERS).map((key) => ({
          value: key,
          label: t(`home.filter${key[0].toUpperCase()}${key.slice(1)}`),
        }))}
      />
""" + s[end:]
s = s.replace("import Icon from '../components/Icons'", "import Icon from '../components/Icons'\nimport SlidingTabs from '../components/SlidingTabs'")
open('pages/Home.jsx', 'w', encoding='utf-8').write(s)

# ---------- Police tabs ----------
s = open('pages/PoliceDashboard.jsx', encoding='utf-8').read()
start = s.index("      {/* Tabs. \"overflow-x-auto\"")
end = s.index("      </div>\n", start) + len("      </div>\n")
s = s[:start] + """      {/* Tabs: a white pill slides under the chosen one */}
      <SlidingTabs
        label="Case status"
        value={tab}
        onChange={setTab}
        options={TABS.map((t) => ({ value: t.status, label: t.label, count: countOf(t.status) }))}
      />
""" + s[end:]
# add import after the last import line
lines = s.split('\n')
last = max(i for i, l in enumerate(lines) if l.startswith('import '))
lines.insert(last + 1, "import SlidingTabs from '../components/SlidingTabs'")
s = '\n'.join(lines)
open('pages/PoliceDashboard.jsx', 'w', encoding='utf-8').write(s)

# ---------- haptics: menu tabs + sliding tabs ----------
edit('lib/haptics.js', [("const IMPORTANT = '.bk-btn, .bk-liquid-orange, .nav-circle, .nav-active, [data-haptic]'",
                         "const IMPORTANT = '.bk-btn, .bk-liquid-orange, .tab, .seg-tab, [data-haptic]'")])

# ---------- styles ----------
css = '''

/* ===================================================================
   CLASSY TABS
   Bottom menu (.tabbar) and in-page tabs (.seg) share one idea: a frosted
   glass capsule, equal tabs, and a white pill that glides to the chosen tab.
   =================================================================== */
@layer components {
  .tabbar, .seg {
    position: relative;
    display: grid;
    background: rgb(16 13 14 / 0.72);
    border: 1px solid rgb(255 255 255 / 0.16);
    -webkit-backdrop-filter: blur(20px) saturate(1.4);
    backdrop-filter: blur(20px) saturate(1.4);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12), 0 18px 40px -16px rgb(0 0 0 / 0.8);
  }

  /* ---- bottom menu ---- */
  .tabbar { padding: 6px; border-radius: 1.6rem; }
  .tab-indicator {
    position: absolute;
    top: 6px; bottom: 6px; left: 6px;
    border-radius: 1.2rem;
    background: linear-gradient(180deg, #ffffff 0%, #efe9ea 100%);
    box-shadow: 0 8px 20px -8px rgb(255 255 255 / 0.45), inset 0 -2px 5px rgb(0 0 0 / 0.08);
    transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .tab {
    position: relative;
    z-index: 1;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 9px 0 10px;
    border-radius: 1.2rem;
    font-size: 0.68rem; font-weight: 600; letter-spacing: 0.02em;
    color: rgb(255 255 255 / 0.6);
    transition: color 0.3s ease;
  }
  .tab svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
  .tab:active svg { transform: scale(0.88); }
  .tab-active { color: #161214; }
  .tab-active svg { transform: translateY(-1px) scale(1.06); }
  /* a tiny red dot under the open tab's name */
  .tab-active::after {
    content: "";
    position: absolute;
    bottom: 4px;
    width: 4px; height: 4px; border-radius: 9999px;
    background: #e5161d;
  }

  /* ---- in-page tabs (filters, police status) ---- */
  .seg { padding: 4px; border-radius: 9999px; }
  .seg-pill {
    position: absolute;
    top: 4px; bottom: 4px; left: 4px;
    border-radius: 9999px;
    background: linear-gradient(180deg, #ffffff 0%, #efe9ea 100%);
    box-shadow: 0 6px 16px -8px rgb(255 255 255 / 0.4);
    transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .seg-tab {
    position: relative;
    z-index: 1;
    display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;
    padding: 0.6rem 0.4rem;
    border-radius: 9999px;
    font-size: 0.8rem; font-weight: 600;
    white-space: nowrap;
    color: rgb(255 255 255 / 0.7);
    transition: color 0.3s ease;
  }
  .seg-tab-on { color: #161214; }
  .seg-count {
    min-width: 1.15rem; padding: 0 0.3rem;
    border-radius: 9999px;
    font-size: 0.65rem; line-height: 1.15rem;
    background: rgb(255 255 255 / 0.15);
  }
  .seg-tab-on .seg-count { background: #e5161d; color: #fff; }

  @media (prefers-reduced-motion: reduce) {
    .tab-indicator, .seg-pill, .tab svg { transition: none; }
  }
}
'''
open('index.css', 'a', encoding='utf-8').write(css)
print('ok')
