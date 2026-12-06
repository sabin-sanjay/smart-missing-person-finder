import os, sys, json
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# routes (public pages: no login needed)
m = open('main.jsx', encoding='utf-8').read()
line = next(l for l in m.split('\n') if 'FoundSomeone' in l and 'lazyPage' in l)
m = m.replace(line, line + '\n' + line.replace('FoundSomeone', 'SafetyCard') + '\n' + line.replace('FoundSomeone', 'Sos'), 1)
m = m.replace("      { path: 'map', element: page(<MapPage />) },",
              "      { path: 'map', element: page(<MapPage />) },\n      { path: 'safety-card', element: page(<SafetyCard />) },\n      { path: 'sos', element: page(<Sos />) },", 1)
assert "path: 'sos'" in m
open('main.jsx', 'w', encoding='utf-8').write(m)

# Home: Safety card row (after "Found someone")
edit('pages/Home.jsx', [(
'''      <Link to="/map" className="bk-row">''',
'''      <Link to="/safety-card" className="bk-row">
        <span className="flex items-center gap-3">
          <span className="icon-circle"><Icon name="scan" className="w-5 h-5" /></span>
          <span>{t('safety.rowTitle')} <span className="text-muted text-sm">· {t('safety.rowText')}</span></span>
        </span>
        <Icon name="chevron" className="w-5 h-5 text-white/70" />
      </Link>
      <Link to="/map" className="bk-row">''')])

edit('pages/Sos.jsx', [('className="call-tile !items-center !py-5"', 'className="call-tile call-tile-red !items-center !py-5"')])
open('index.css', 'a', encoding='utf-8').write('''
@layer components {
  .call-tile-red {
    background: linear-gradient(180deg, #f0262e 0%, #c50e16 100%);
    box-shadow: 0 8px 20px -10px rgb(225 20 28 / 0.9);
  }
  .call-tile-red .call-label { color: rgb(255 255 255 / 0.9); }
}
''')

T = {
 'en': {
  'report': dict(savedOffline="No internet right now. Your report is saved on this phone and will be sent by itself as soon as you're back online.",
                 queued_one='{{count}} report waiting for internet', queued_other='{{count}} reports waiting for internet', sendNow='Send now'),
  'safety': dict(rowTitle='Safety card', rowText='QR card for a child or elder', title='QR safety card',
     intro='Make a card for a child or an elderly person. If they get lost, anyone who scans the QR code can call you straight away, with no app needed.',
     name="Their name *", age='Age', guardian='Your name (parent / carer)', phone='Your phone number *', phone2='Second phone (optional)',
     note='Note: language they speak, medical needs…', make='Create card', download='Save card', print='Print',
     privacy='Nothing is saved on our servers. The details live only inside the QR code.',
     errRequired='Please enter their name and a valid phone number.',
     cardTitle='Safety card', cardScan='If I am lost, please scan', cardCall='Please call my family', cardEmergency='Emergency 112'),
  'sos': dict(title='I may be lost. Please help me.', callFamily='Call my family', call112='Call 112 (emergency)',
     registerFound='Register me as found', stay='Please stay with me in a safe, public place until my family or the police arrive.',
     invalid='This safety card link is not valid.')},
 'hi': {
  'report': dict(savedOffline='अभी इंटरनेट नहीं है। आपकी रिपोर्ट इस फ़ोन पर सेव है और इंटरनेट आते ही अपने आप भेज दी जाएगी।',
                 queued_one='{{count}} रिपोर्ट इंटरनेट का इंतज़ार कर रही है', queued_other='{{count}} रिपोर्ट इंटरनेट का इंतज़ार कर रही हैं', sendNow='अभी भेजें'),
  'safety': dict(rowTitle='सुरक्षा कार्ड', rowText='बच्चे या बुज़ुर्ग के लिए QR कार्ड', title='QR सुरक्षा कार्ड',
     intro='बच्चे या बुज़ुर्ग के लिए कार्ड बनाएँ। अगर वे खो जाएँ, तो QR कोड स्कैन करने वाला कोई भी तुरंत आपको कॉल कर सकता है, बिना ऐप के।',
     name='उनका नाम *', age='उम्र', guardian='आपका नाम (माता-पिता / देखभालकर्ता)', phone='आपका फ़ोन नंबर *', phone2='दूसरा फ़ोन (वैकल्पिक)',
     note='नोट: वे कौन सी भाषा बोलते हैं, दवा की ज़रूरतें…', make='कार्ड बनाएँ', download='कार्ड सेव करें', print='प्रिंट करें',
     privacy='हमारे सर्वर पर कुछ भी सेव नहीं होता। विवरण केवल QR कोड के अंदर रहते हैं।',
     errRequired='कृपया उनका नाम और सही फ़ोन नंबर डालें।',
     cardTitle='सुरक्षा कार्ड', cardScan='अगर मैं खो जाऊँ, कृपया स्कैन करें', cardCall='कृपया मेरे परिवार को कॉल करें', cardEmergency='आपातकाल 112'),
  'sos': dict(title='मैं शायद खो गया/गई हूँ। कृपया मेरी मदद करें।', callFamily='मेरे परिवार को कॉल करें', call112='112 पर कॉल करें (आपातकाल)',
     registerFound='मुझे "मिला" के रूप में दर्ज करें', stay='कृपया मेरे परिवार या पुलिस के आने तक किसी सुरक्षित, सार्वजनिक जगह पर मेरे साथ रहें।',
     invalid='यह सुरक्षा कार्ड लिंक सही नहीं है।')},
 'ta': {
  'report': dict(savedOffline='இப்போது இணையம் இல்லை. உங்கள் பதிவு இந்த கைபேசியில் சேமிக்கப்பட்டது; இணையம் வந்தவுடன் தானாக அனுப்பப்படும்.',
                 queued_one='{{count}} பதிவு இணையத்திற்காகக் காத்திருக்கிறது', queued_other='{{count}} பதிவுகள் இணையத்திற்காகக் காத்திருக்கின்றன', sendNow='இப்போது அனுப்பு'),
  'safety': dict(rowTitle='பாதுகாப்பு அட்டை', rowText='குழந்தை அல்லது முதியவருக்கான QR அட்டை', title='QR பாதுகாப்பு அட்டை',
     intro='குழந்தை அல்லது முதியவருக்கு ஒரு அட்டை உருவாக்குங்கள். அவர் வழி தவறினால், QR குறியீட்டை ஸ்கேன் செய்யும் எவரும் உடனே உங்களை அழைக்கலாம், செயலி தேவையில்லை.',
     name='அவரது பெயர் *', age='வயது', guardian='உங்கள் பெயர் (பெற்றோர் / பராமரிப்பாளர்)', phone='உங்கள் கைபேசி எண் *', phone2='இரண்டாவது எண் (விருப்பம்)',
     note='குறிப்பு: அவர் பேசும் மொழி, மருத்துவத் தேவைகள்…', make='அட்டையை உருவாக்கு', download='அட்டையைச் சேமி', print='அச்சிடு',
     privacy='எங்கள் சர்வரில் எதுவும் சேமிக்கப்படுவதில்லை. விவரங்கள் QR குறியீட்டிற்குள் மட்டுமே இருக்கும்.',
     errRequired='அவரது பெயரையும் சரியான கைபேசி எண்ணையும் உள்ளிடவும்.',
     cardTitle='பாதுகாப்பு அட்டை', cardScan='நான் வழி தவறினால், ஸ்கேன் செய்யவும்', cardCall='என் குடும்பத்தை அழைக்கவும்', cardEmergency='அவசரம் 112'),
  'sos': dict(title='நான் வழி தவறியிருக்கலாம். எனக்கு உதவுங்கள்.', callFamily='என் குடும்பத்தை அழைக்கவும்', call112='112 ஐ அழைக்கவும் (அவசரம்)',
     registerFound='என்னைக் "கண்டெடுக்கப்பட்டவர்" எனப் பதிவு செய்யவும்', stay='என் குடும்பம் அல்லது காவல்துறை வரும்வரை பாதுகாப்பான, பொது இடத்தில் என்னுடன் இருங்கள்.',
     invalid='இந்தப் பாதுகாப்பு அட்டை இணைப்பு செல்லாது.')},
 'ml': {
  'report': dict(savedOffline='ഇപ്പോൾ ഇന്റർനെറ്റ് ഇല്ല. നിങ്ങളുടെ റിപ്പോർട്ട് ഈ ഫോണിൽ സേവ് ചെയ്തു; ഇന്റർനെറ്റ് വന്നാലുടൻ തനിയെ അയയ്ക്കും.',
                 queued_one='{{count}} റിപ്പോർട്ട് ഇന്റർനെറ്റിനായി കാത്തിരിക്കുന്നു', queued_other='{{count}} റിപ്പോർട്ടുകൾ ഇന്റർനെറ്റിനായി കാത്തിരിക്കുന്നു', sendNow='ഇപ്പോൾ അയയ്ക്കുക'),
  'safety': dict(rowTitle='സുരക്ഷാ കാർഡ്', rowText='കുട്ടിക്കോ മുതിർന്നവർക്കോ QR കാർഡ്', title='QR സുരക്ഷാ കാർഡ്',
     intro='ഒരു കുട്ടിക്കോ പ്രായമായ ആൾക്കോ കാർഡ് ഉണ്ടാക്കൂ. അവർ വഴിതെറ്റിയാൽ, QR കോഡ് സ്കാൻ ചെയ്യുന്ന ആർക്കും ഉടൻ നിങ്ങളെ വിളിക്കാം, ആപ്പ് വേണ്ട.',
     name='അവരുടെ പേര് *', age='പ്രായം', guardian='നിങ്ങളുടെ പേര് (രക്ഷിതാവ് / പരിചാരകൻ)', phone='നിങ്ങളുടെ ഫോൺ നമ്പർ *', phone2='രണ്ടാമത്തെ ഫോൺ (ഐച്ഛികം)',
     note='കുറിപ്പ്: അവർ സംസാരിക്കുന്ന ഭാഷ, മരുന്ന് ആവശ്യങ്ങൾ…', make='കാർഡ് ഉണ്ടാക്കുക', download='കാർഡ് സേവ് ചെയ്യുക', print='പ്രിന്റ് ചെയ്യുക',
     privacy='ഞങ്ങളുടെ സെർവറിൽ ഒന്നും സേവ് ചെയ്യില്ല. വിവരങ്ങൾ QR കോഡിനുള്ളിൽ മാത്രം.',
     errRequired='അവരുടെ പേരും ശരിയായ ഫോൺ നമ്പറും നൽകുക.',
     cardTitle='സുരക്ഷാ കാർഡ്', cardScan='ഞാൻ വഴിതെറ്റിയാൽ, സ്കാൻ ചെയ്യുക', cardCall='എന്റെ കുടുംബത്തെ വിളിക്കുക', cardEmergency='അടിയന്തരം 112'),
  'sos': dict(title='ഞാൻ വഴിതെറ്റിയതാകാം. എന്നെ സഹായിക്കൂ.', callFamily='എന്റെ കുടുംബത്തെ വിളിക്കുക', call112='112 വിളിക്കുക (അടിയന്തരം)',
     registerFound='എന്നെ "കണ്ടെത്തി" എന്ന് രജിസ്റ്റർ ചെയ്യുക', stay='എന്റെ കുടുംബമോ പോലീസോ എത്തുന്നതുവരെ സുരക്ഷിതമായ പൊതുസ്ഥലത്ത് എന്റെ കൂടെ നിൽക്കൂ.',
     invalid='ഈ സുരക്ഷാ കാർഡ് ലിങ്ക് സാധുവല്ല.')},
 'te': {
  'report': dict(savedOffline='ఇప్పుడు ఇంటర్నెట్ లేదు. మీ నివేదిక ఈ ఫోన్‌లో సేవ్ అయింది; ఇంటర్నెట్ రాగానే దానంతట అదే పంపబడుతుంది.',
                 queued_one='{{count}} నివేదిక ఇంటర్నెట్ కోసం వేచి ఉంది', queued_other='{{count}} నివేదికలు ఇంటర్నెట్ కోసం వేచి ఉన్నాయి', sendNow='ఇప్పుడే పంపండి'),
  'safety': dict(rowTitle='భద్రతా కార్డు', rowText='పిల్లలు లేదా పెద్దల కోసం QR కార్డు', title='QR భద్రతా కార్డు',
     intro='పిల్లవాడికి లేదా వృద్ధులకు ఒక కార్డు తయారు చేయండి. వారు దారి తప్పితే, QR కోడ్ స్కాన్ చేసిన ఎవరైనా వెంటనే మీకు కాల్ చేయవచ్చు, యాప్ అవసరం లేదు.',
     name='వారి పేరు *', age='వయస్సు', guardian='మీ పేరు (తల్లిదండ్రులు / సంరక్షకులు)', phone='మీ ఫోన్ నంబర్ *', phone2='రెండో ఫోన్ (ఐచ్ఛికం)',
     note='గమనిక: వారు మాట్లాడే భాష, వైద్య అవసరాలు…', make='కార్డు తయారు చేయండి', download='కార్డు సేవ్ చేయండి', print='ప్రింట్ చేయండి',
     privacy='మా సర్వర్‌లో ఏమీ సేవ్ కాదు. వివరాలు QR కోడ్ లోపల మాత్రమే ఉంటాయి.',
     errRequired='దయచేసి వారి పేరు మరియు సరైన ఫోన్ నంబర్ నమోదు చేయండి.',
     cardTitle='భద్రతా కార్డు', cardScan='నేను దారి తప్పితే, స్కాన్ చేయండి', cardCall='దయచేసి నా కుటుంబానికి కాల్ చేయండి', cardEmergency='అత్యవసరం 112'),
  'sos': dict(title='నేను దారి తప్పి ఉండవచ్చు. దయచేసి సహాయం చేయండి.', callFamily='నా కుటుంబానికి కాల్ చేయండి', call112='112 కు కాల్ చేయండి (అత్యవసరం)',
     registerFound='నన్ను "దొరికినవారు"గా నమోదు చేయండి', stay='నా కుటుంబం లేదా పోలీసులు వచ్చే వరకు సురక్షితమైన, బహిరంగ ప్రదేశంలో నాతో ఉండండి.',
     invalid='ఈ భద్రతా కార్డు లింక్ చెల్లదు.')},
}
for lang, sections in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    for sec, words in sections.items():
        d.setdefault(sec, {}).update(words)
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
print('ok')
