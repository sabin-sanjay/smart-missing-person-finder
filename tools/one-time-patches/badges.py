import os, sys, json
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

edit('pages/Home.jsx', [
    (".select('id, full_name, age, gender, photo_path, last_seen_at, last_seen_address')",
     ".select('id, full_name, age, gender, photo_path, last_seen_at, last_seen_address, alert_radius_km')"),
    # hero: LIVE badge + ring shape
    ("""        <section className="bk-panel !pt-6">
          <h2 className="text-[2.15rem] leading-[1.08] tracking-[-0.02em] text-sky-ink">""",
     """        <section className="bk-panel !pt-6 overflow-hidden">
          {/* decorative shapes: two glass rings in the corner */}
          <span className="shape-ring w-40 h-40 -right-12 -top-14" aria-hidden="true" />
          <span className="shape-ring shape-ring-red w-20 h-20 right-8 top-10" aria-hidden="true" />
          <span className="badge badge-live mb-3"><span className="live-dot" />{t('badges.live')}</span>
          <h2 className="text-[2.15rem] leading-[1.08] tracking-[-0.02em] text-sky-ink max-w-[85%]">"""),
    # case card: NEW / CHILD / radius badges under the name
    ("""                {c.age != null && <span className="text-white/60 text-sm">{c.age}</span>}
              </p>""",
     """                {c.age != null && <span className="text-white/60 text-sm">{c.age}</span>}
                <span className="flex flex-wrap gap-1.5 mt-1.5">
                  {FILTERS.recent(c) && <span className="badge badge-white">{t('badges.new')}</span>}
                  {FILTERS.children(c) && <span className="badge badge-red">{t('badges.child')}</span>}
                  {c.alert_radius_km && (
                    <span className="badge"><Icon name="pin" className="w-3 h-3" strokeWidth={2} />{t('badges.km', { km: c.alert_radius_km })}</span>
                  )}
                </span>
              </p>"""),
    # together card: trust badges
    ("""      <section className="bk-panel mt-3">
        <div>""",
     """      <section className="bk-panel mt-3 overflow-hidden">
        <span className="shape-ring w-32 h-32 -right-10 -bottom-12" aria-hidden="true" />
        <span className="shape-dot w-3 h-3 right-24 top-5" aria-hidden="true" />
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="badge badge-white">{t('badges.free')}</span>
          <span className="badge"><Icon name="globe" className="w-3 h-3" strokeWidth={2} />{t('badges.languages')}</span>
          <span className="badge"><Icon name="lock" className="w-3 h-3" strokeWidth={2} />{t('badges.private')}</span>
        </div>
        <div>"""),
])

edit('components/Icons.jsx', [
    ("  chevron: 'M9 6l6 6-6 6',", "  chevron: 'M9 6l6 6-6 6',\n  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v10H6z',"),
])

# translations
T = {
    'en': dict(live='Live', new='New', child='Child', km='{{km}} km zone', free='Free', languages='5 languages', private='Private'),
    'hi': dict(live='लाइव', new='नया', child='बच्चा', km='{{km}} कि.मी. क्षेत्र', free='मुफ़्त', languages='5 भाषाएँ', private='निजी'),
    'ta': dict(live='நேரலை', new='புதியது', child='குழந்தை', km='{{km}} கி.மீ. பகுதி', free='இலவசம்', languages='5 மொழிகள்', private='தனிப்பட்டது'),
    'ml': dict(live='തത്സമയം', new='പുതിയത്', child='കുട്ടി', km='{{km}} കി.മീ. മേഖല', free='സൗജന്യം', languages='5 ഭാഷകൾ', private='സ്വകാര്യം'),
    'te': dict(live='లైవ్', new='కొత్తది', child='పిల్లవాడు', km='{{km}} కి.మీ. జోన్', free='ఉచితం', languages='5 భాషలు', private='గోప్యం'),
}
for lang, words in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    d['badges'] = words
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')

# shapes floating behind the page (fixed layer), drawn as one SVG
shapes = ("<svg xmlns='http://www.w3.org/2000/svg' width='600' height='1200' viewBox='0 0 600 1200'>"
          "<circle cx='540' cy='140' r='110' fill='none' stroke='#ffffff' stroke-opacity='0.12' stroke-width='2'/>"
          "<circle cx='540' cy='140' r='70' fill='none' stroke='#ff3b40' stroke-opacity='0.35' stroke-width='2' stroke-dasharray='6 10'/>"
          "<circle cx='60' cy='520' r='54' fill='#ffffff' fill-opacity='0.05' stroke='#ffffff' stroke-opacity='0.14' stroke-width='1.5'/>"
          "<rect x='470' y='700' width='90' height='90' rx='24' transform='rotate(18 515 745)' fill='#ff3b40' fill-opacity='0.12' stroke='#ff3b40' stroke-opacity='0.35' stroke-width='1.5'/>"
          "<circle cx='120' cy='960' r='130' fill='none' stroke='#ffffff' stroke-opacity='0.08' stroke-width='2'/>"
          "<g stroke='#ffffff' stroke-opacity='0.3' stroke-width='2' stroke-linecap='round'>"
          "<path d='M300 60v16M292 68h16'/><path d='M80 300v12M74 306h12'/><path d='M560 460v12M554 466h12'/><path d='M330 1100v14M323 1107h14'/></g>"
          "<g fill='#ff3b40' fill-opacity='0.6'><circle cx='200' cy='180' r='4'/><circle cx='430' cy='600' r='3'/><circle cx='260' cy='860' r='4'/></g>"
          "</svg>").replace('#', '%23')

css = '''

/* ===================================================================
   SHAPES + BADGES
   =================================================================== */
@layer components {
  /* Glass shapes floating behind the page (rings, a glass circle, a
     rounded red square, plus marks and red dots) */
  .lq-backdrop::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background: url("data:image/svg+xml,SHAPES") center top / 100% auto no-repeat;
  }

  /* Ring shapes inside cards (decoration, behind the text) */
  .shape-ring {
    position: absolute;
    z-index: -1;
    border-radius: 9999px;
    border: 1.5px solid rgb(255 255 255 / 0.18);
    background: radial-gradient(circle at 30% 30%, rgb(255 255 255 / 0.08), transparent 60%);
    pointer-events: none;
  }
  .shape-ring-red { border: 2px dashed rgb(255 59 64 / 0.5); background: none; }
  .shape-dot {
    position: absolute; z-index: -1; border-radius: 9999px;
    background: #ff3b40; box-shadow: 0 0 12px rgb(255 59 64 / 0.8); pointer-events: none;
  }

  /* Badges: small glass pills */
  .badge {
    display: inline-flex; align-items: center; gap: 0.3rem;
    padding: 0.18rem 0.55rem;
    border-radius: 9999px;
    font-size: 0.68rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase;
    line-height: 1.3;
    color: #fff;
    border: 1px solid rgb(255 255 255 / 0.35);
    background: rgb(255 255 255 / 0.12);
    white-space: nowrap;
  }
  .badge-white { background: #fff; color: #161214; border-color: #fff; }
  .badge-red {
    background: linear-gradient(180deg, #f0262e 0%, #c50e16 100%);
    border-color: rgb(255 255 255 / 0.25);
    box-shadow: 0 4px 12px -6px rgb(225 20 28 / 0.9);
  }
  .badge-live { border-color: rgb(255 59 64 / 0.6); background: rgb(255 59 64 / 0.15); }

  /* The pulsing red dot in the LIVE badge */
  .live-dot {
    width: 0.45rem; height: 0.45rem; border-radius: 9999px;
    background: #ff3b40;
    box-shadow: 0 0 0 0 rgb(255 59 64 / 0.7);
    animation: live-pulse 1.6s ease-out infinite;
  }
  @keyframes live-pulse {
    0%   { box-shadow: 0 0 0 0 rgb(255 59 64 / 0.7); }
    70%  { box-shadow: 0 0 0 7px rgb(255 59 64 / 0); }
    100% { box-shadow: 0 0 0 0 rgb(255 59 64 / 0); }
  }
  @media (prefers-reduced-motion: reduce) { .live-dot { animation: none; } }
}
'''.replace('SHAPES', shapes)
p = 'index.css'
s = open(p, encoding='utf-8').read()
open(p, 'w', encoding='utf-8').write(s + css)
print('ok')
