import os, sys, json
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---- voice button next to the text boxes ----
edit('pages/ReportSighting.jsx', [
("import PhotoPicker from '../components/PhotoPicker'\n", "import PhotoPicker from '../components/PhotoPicker'\nimport VoiceButton from '../components/VoiceButton'\n"),
("""          <label className="block text-sm font-semibold mb-1">{t('report.details')}</label>""",
 """          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="block text-sm font-semibold">{t('report.details')}</label>
            <VoiceButton onText={(text) => setNotes((n) => (n ? `${n} ` : '') + text)} />
          </div>"""),
])
edit('pages/FoundSomeone.jsx', [
("import PhotoPicker from '../components/PhotoPicker'\n", "import PhotoPicker from '../components/PhotoPicker'\nimport VoiceButton from '../components/VoiceButton'\n"),
("""          <label className="block text-sm font-semibold mb-1">{t('found.details')}</label>""",
 """          <div className="flex items-center justify-between gap-2 mb-1">
            <label className="block text-sm font-semibold">{t('found.details')}</label>
            <VoiceButton onText={(text) => setNotes((n) => (n ? `${n} ` : '') + text)} />
          </div>"""),
])
edit('components/CaseMessages.jsx', [
("import { timeAgo } from '../lib/dates'\n", "import { timeAgo } from '../lib/dates'\nimport VoiceButton from './VoiceButton'\n"),
("""      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>""", """      <VoiceButton onText={(spoken) => setText((v) => (v ? `${v} ` : '') + spoken)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>"""),
])

# ---- start the text-size setting when the app opens ----
edit('main.jsx', [("import { setupHaptics } from './lib/haptics'\n",
                   "import { setupHaptics } from './lib/haptics'\nimport { applyA11yMode } from './lib/accessibility'\n\n// Large text / high contrast, if chosen before (see lib/accessibility.js)\napplyA11yMode()\n")])

# ---- "Aa" menu in the top bar, next to the language ----
edit('components/Layout.jsx', [
("import { LANGUAGES, LANGUAGE_NAMES } from '../i18n'\n",
 "import { LANGUAGES, LANGUAGE_NAMES } from '../i18n'\nimport { A11Y_MODES, getA11yMode, applyA11yMode } from '../lib/accessibility'\n"),
("""          {/* Language menu: the phone's own list pops up""",
 """          {/* Text size / high contrast ("Aa") */}
          <label className="relative glass-pill text-xs font-bold px-3 py-2 ml-auto" title={t('a11y.label')}>
            <span aria-hidden="true">Aa</span>
            <select
              defaultValue={getA11yMode()}
              onChange={(e) => applyA11yMode(e.target.value)}
              aria-label={t('a11y.label')}
              className="lang-select absolute inset-0 opacity-0 cursor-pointer"
            >
              {A11Y_MODES.map((m) => <option key={m} value={m}>{t(`a11y.${m}`)}</option>)}
            </select>
          </label>
          {/* Language menu: the phone's own list pops up"""),
])

# ---- styles ----
open('index.css', 'a', encoding='utf-8').write('''

/* ===================================================================
   ACCESSIBILITY: bigger text and high contrast (lib/accessibility.js)
   Every size in the app is based on the page text size, so making it
   bigger grows the whole app evenly.
   =================================================================== */
html.text-large { font-size: 112.5%; }
html.text-xl { font-size: 125%; }

/* High contrast: plain black, pure white text, strong white borders,
   no see-through glass, glows or background pattern. */
html.high-contrast .lq-backdrop { background: #000; }
html.high-contrast .lq-backdrop::before,
html.high-contrast .lq-backdrop::after { display: none; }
html.high-contrast .bk-panel,
html.high-contrast .bk-liquid,
html.high-contrast .bk-row,
html.high-contrast .bk-sheet,
html.high-contrast .search-pill,
html.high-contrast .nav-bar,
html.high-contrast .bk-stack > .bk-panel:not(:first-child) {
  background: #000 !important;
  border: 2px solid #fff !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html.high-contrast .bk-panel::before, html.high-contrast .bk-liquid::before { display: none; }
html.high-contrast body,
html.high-contrast .text-muted,
html.high-contrast [class*="text-white/"],
html.high-contrast .bk-label,
html.high-contrast .call-label { color: #fff !important; }
html.high-contrast .bk-input { background: #000; border: 2px solid #fff; color: #fff; }
html.high-contrast .bk-btn-ghost, html.high-contrast .bk-btn-line,
html.high-contrast .nav-circle, html.high-contrast .glass-pill,
html.high-contrast .lq-pill, html.high-contrast .icon-circle { background: #000 !important; border: 2px solid #fff !important; color: #fff !important; }
html.high-contrast .bk-btn-orange, html.high-contrast .bk-btn-ink,
html.high-contrast .bk-liquid-orange, html.high-contrast .bk-chip:not(.bk-chip-blue) {
  background: #ff1a24 !important; color: #fff !important; box-shadow: none !important; text-shadow: none !important;
}
html.high-contrast .shape-ring, html.high-contrast .shape-dot { display: none; }
''')

# ---- translations ----
T = {
 'en': {'voice': dict(speak='Speak', listening='Listening… tap to stop', denied='Please allow the microphone to speak.', failed="Couldn't hear that. Please try again."),
        'a11y': dict(label='Text size and contrast', normal='Normal text', large='Large text', xl='Extra-large text', contrast='High contrast')},
 'hi': {'voice': dict(speak='बोलें', listening='सुन रहा है… रोकने के लिए टैप करें', denied='बोलने के लिए माइक्रोफ़ोन की अनुमति दें।', failed='सुनाई नहीं दिया। फिर से कोशिश करें।'),
        'a11y': dict(label='अक्षर का आकार और कंट्रास्ट', normal='सामान्य अक्षर', large='बड़े अक्षर', xl='बहुत बड़े अक्षर', contrast='हाई कंट्रास्ट')},
 'ta': {'voice': dict(speak='பேசுங்கள்', listening='கேட்கிறது… நிறுத்தத் தொடவும்', denied='பேச மைக்ரோஃபோன் அனுமதியை வழங்கவும்.', failed='சரியாகக் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.'),
        'a11y': dict(label='எழுத்து அளவு மற்றும் மாறுபாடு', normal='சாதாரண எழுத்து', large='பெரிய எழுத்து', xl='மிகப் பெரிய எழுத்து', contrast='அதிக மாறுபாடு')},
 'ml': {'voice': dict(speak='സംസാരിക്കുക', listening='കേൾക്കുന്നു… നിർത്താൻ ടാപ്പ് ചെയ്യുക', denied='സംസാരിക്കാൻ മൈക്രോഫോൺ അനുമതി നൽകുക.', failed='കേൾക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.'),
        'a11y': dict(label='അക്ഷര വലുപ്പവും കോൺട്രാസ്റ്റും', normal='സാധാരണ അക്ഷരം', large='വലിയ അക്ഷരം', xl='വളരെ വലിയ അക്ഷരം', contrast='ഹൈ കോൺട്രാസ്റ്റ്')},
 'te': {'voice': dict(speak='మాట్లాడండి', listening='వింటోంది… ఆపడానికి నొక్కండి', denied='మాట్లాడటానికి మైక్రోఫోన్ అనుమతి ఇవ్వండి.', failed='వినబడలేదు. మళ్లీ ప్రయత్నించండి.'),
        'a11y': dict(label='అక్షర పరిమాణం మరియు కాంట్రాస్ట్', normal='సాధారణ అక్షరాలు', large='పెద్ద అక్షరాలు', xl='చాలా పెద్ద అక్షరాలు', contrast='హై కాంట్రాస్ట్')},
}
for lang, sections in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    for sec, words in sections.items():
        d.setdefault(sec, {}).update(words)
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
print('ok')
