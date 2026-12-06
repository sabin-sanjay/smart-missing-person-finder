import os, sys, json, re
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- Home: "Found someone" row + Emergency card ----------
home = open('pages/Home.jsx', encoding='utf-8').read()
anchor = '''      <Link to="/map" className="bk-row">'''
assert anchor in home
found_row = '''      <Link to="/found-someone" className="bk-row">
        <span className="flex items-center gap-3">
          <span className="icon-circle"><Icon name="users" className="w-5 h-5" /></span>
          <span>{t('found.rowTitle')} <span className="text-muted text-sm">· {t('found.rowText')}</span></span>
        </span>
        <Icon name="chevron" className="w-5 h-5 text-white/70" />
      </Link>
'''
home = home.replace(anchor, found_row + anchor, 1)

emergency = '''
      {/* Emergency help: one tap to call, or find the nearest police / hospital */}
      <section className="bk-panel">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg">{t('emergency.title')}</h3>
          <span className="badge badge-red">24×7</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['112', 'emergency.call112'],
            ['1098', 'emergency.child'],
            ['100', 'emergency.police'],
            ['108', 'emergency.ambulance'],
          ].map(([num, key]) => (
            <a key={num} href={`tel:${num}`} data-haptic="strong" className="call-tile">
              <span className="call-num">{num}</span>
              <span className="call-label">{t(key)}</span>
            </a>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <a className="bk-btn bk-btn-ghost !text-[0.8rem]" target="_blank" rel="noreferrer"
            href="https://www.google.com/maps/search/?api=1&query=police+station+near+me">🚓 {t('emergency.nearPolice')}</a>
          <a className="bk-btn bk-btn-ghost !text-[0.8rem]" target="_blank" rel="noreferrer"
            href="https://www.google.com/maps/search/?api=1&query=hospital+near+me">🏥 {t('emergency.nearHospital')}</a>
        </div>
      </section>
'''
marker = '''      {/* 3. Heading + filter chips */}'''
assert marker in home
home = home.replace(marker, emergency + '\n' + marker, 1)
open('pages/Home.jsx', 'w', encoding='utf-8').write(home)

# ---------- Routes ----------
m = open('main.jsx', encoding='utf-8').read()
# lazy page imports: copy the style used for FaceSearch
line = next(l for l in m.split('\n') if 'FaceSearch' in l and ('lazy' in l or 'lazyPage' in l))
m = m.replace(line, line + '\n' + line.replace('FaceSearch', 'FoundSomeone') + '\n' + line.replace('FaceSearch', 'PoliceFound'), 1)
m = m.replace("      { path: 'who-is-this', element: loggedIn(<FaceSearch />) },",
              "      { path: 'who-is-this', element: loggedIn(<FaceSearch />) },\n      { path: 'found-someone', element: loggedIn(<FoundSomeone />) },", 1)
m = m.replace("      { path: 'police/analytics', element: loggedIn(<PoliceAnalytics />, ['police', 'admin']) },",
              "      { path: 'police/analytics', element: loggedIn(<PoliceAnalytics />, ['police', 'admin']) },\n      { path: 'police/found', element: loggedIn(<PoliceFound />, ['police', 'admin']) },", 1)
assert "found-someone" in m and "police/found" in m
open('main.jsx', 'w', encoding='utf-8').write(m)

# ---------- Police dashboard link ----------
pd = open('pages/PoliceDashboard.jsx', encoding='utf-8').read()
i = pd.index('📊 Analytics')
start = pd.rfind('<Link', 0, i)
end = pd.index('</Link>', i) + len('</Link>')
link_block = pd[start:end]
found_link = link_block.replace('/police/analytics', '/police/found').replace(
    '📊 Analytics <span className="text-muted text-sm">· charts, hotspots, alerts</span>',
    '🧍 Found persons <span className="text-muted text-sm">· registered by the public, AI-matched</span>')
assert found_link != link_block
pd = pd[:end] + '\n      ' + found_link + pd[end:]
open('pages/PoliceDashboard.jsx', 'w', encoding='utf-8').write(pd)

# ---------- styles for the call tiles ----------
open('index.css', 'a', encoding='utf-8').write('''

/* Emergency call tiles: big number, small label */
@layer components {
  .call-tile {
    display: flex; flex-direction: column; align-items: flex-start; gap: 0.1rem;
    padding: 0.7rem 0.9rem;
    border-radius: 1.2rem;
    border: 1.5px solid rgb(255 255 255 / 0.25);
    background: rgb(255 255 255 / 0.08);
    color: #fff;
  }
  .call-tile:first-child {
    border-color: rgb(255 255 255 / 0.25);
    background: linear-gradient(180deg, #f0262e 0%, #c50e16 100%);
    box-shadow: 0 8px 20px -10px rgb(225 20 28 / 0.9);
  }
  .call-num { font-size: 1.45rem; font-weight: 600; line-height: 1.1; letter-spacing: -0.02em; }
  .call-label { font-size: 0.72rem; color: rgb(255 255 255 / 0.75); }
  .call-tile:first-child .call-label { color: rgb(255 255 255 / 0.9); }
}
''')

# ---------- translations ----------
T = {
 'en': {
  'emergency': dict(title='Emergency help', call112='Emergency', child='Child helpline', police='Police', ambulance='Ambulance',
                    nearPolice='Police near me', nearHospital='Hospital near me'),
  'found': dict(rowTitle='Found someone lost?', rowText='Register them', title='Found someone who seems lost?',
     intro='Register a lost child or adult you have found. Our AI compares their photo with every missing person, and police are told if it may be them. Only you and the police can see the photo.',
     emergencyTip='If they are in danger, call 112 first.', photo='Their photo *', where='Where are they now?',
     details='Details', detailsPlaceholder='What are they wearing? What did they say? Anything that could help identify them.',
     send='Register and check with AI', sending='Sending…', thanks='Thank you. The AI is checking the photo now (1–2 minutes). The police can see your report.',
     errPhoto='Please add a photo of their face.', errUpload='Photo upload failed: {{detail}}', errSend='Could not register: {{detail}}',
     myReports='My reports', checking='🤖 AI is checking the photo…', noFace='No clear face in the photo. Police can still see your report.',
     possible='Possible match: {{name}} ({{pct}}%)', noMatch='No match yet. We keep checking as new cases are added.', viewCase='View case')},
 'hi': {
  'emergency': dict(title='आपातकालीन मदद', call112='आपातकाल', child='चाइल्ड हेल्पलाइन', police='पुलिस', ambulance='एम्बुलेंस',
                    nearPolice='पास का पुलिस स्टेशन', nearHospital='पास का अस्पताल'),
  'found': dict(rowTitle='कोई खोया हुआ मिला?', rowText='उन्हें दर्ज करें', title='कोई खोया हुआ व्यक्ति मिला?',
     intro='आपको मिले खोए हुए बच्चे या वयस्क को दर्ज करें। हमारा AI उनकी फ़ोटो की तुलना हर लापता व्यक्ति से करता है, और अगर वे हो सकते हैं तो पुलिस को बताया जाता है। फ़ोटो केवल आप और पुलिस देख सकते हैं।',
     emergencyTip='अगर वे खतरे में हैं, तो पहले 112 पर कॉल करें।', photo='उनकी फ़ोटो *', where='वे अभी कहाँ हैं?',
     details='विवरण', detailsPlaceholder='उन्होंने क्या पहना है? उन्होंने क्या कहा? पहचान में मदद करने वाली कोई भी बात।',
     send='दर्ज करें और AI से जाँचें', sending='भेजा जा रहा है…', thanks='धन्यवाद। AI अभी फ़ोटो जाँच रहा है (1–2 मिनट)। पुलिस आपकी रिपोर्ट देख सकती है।',
     errPhoto='कृपया उनके चेहरे की फ़ोटो जोड़ें।', errUpload='फ़ोटो अपलोड विफल: {{detail}}', errSend='दर्ज नहीं हो सका: {{detail}}',
     myReports='मेरी रिपोर्ट', checking='🤖 AI फ़ोटो जाँच रहा है…', noFace='फ़ोटो में चेहरा साफ़ नहीं है। पुलिस फिर भी आपकी रिपोर्ट देख सकती है।',
     possible='संभावित मिलान: {{name}} ({{pct}}%)', noMatch='अभी कोई मिलान नहीं। नए मामले जुड़ने पर हम जाँचते रहेंगे।', viewCase='मामला देखें')},
 'ta': {
  'emergency': dict(title='அவசர உதவி', call112='அவசரம்', child='குழந்தைகள் உதவி எண்', police='காவல்துறை', ambulance='ஆம்புலன்ஸ்',
                    nearPolice='அருகிலுள்ள காவல் நிலையம்', nearHospital='அருகிலுள்ள மருத்துவமனை'),
  'found': dict(rowTitle='வழி தவறியவரைக் கண்டீர்களா?', rowText='பதிவு செய்யுங்கள்', title='வழி தவறியவர் போல் யாரையாவது கண்டீர்களா?',
     intro='நீங்கள் கண்ட வழி தவறிய குழந்தை அல்லது பெரியவரைப் பதிவு செய்யுங்கள். எங்கள் AI அவரது புகைப்படத்தை ஒவ்வொரு காணாமல் போனவருடனும் ஒப்பிடுகிறது; அவராக இருக்கலாம் என்றால் காவல்துறைக்குத் தெரிவிக்கப்படும். புகைப்படத்தை நீங்களும் காவல்துறையும் மட்டுமே பார்க்க முடியும்.',
     emergencyTip='அவர் ஆபத்தில் இருந்தால், முதலில் 112 ஐ அழைக்கவும்.', photo='அவரது புகைப்படம் *', where='அவர் இப்போது எங்கே இருக்கிறார்?',
     details='விவரங்கள்', detailsPlaceholder='அவர் என்ன அணிந்திருக்கிறார்? என்ன சொன்னார்? அடையாளம் காண உதவும் எதுவும்.',
     send='பதிவு செய்து AI மூலம் சரிபார்', sending='அனுப்புகிறது…', thanks='நன்றி. AI இப்போது புகைப்படத்தைச் சரிபார்க்கிறது (1–2 நிமிடங்கள்). காவல்துறை உங்கள் பதிவைப் பார்க்க முடியும்.',
     errPhoto='அவரது முகத்தின் புகைப்படத்தைச் சேர்க்கவும்.', errUpload='புகைப்படப் பதிவேற்றம் தோல்வியடைந்தது: {{detail}}', errSend='பதிவு செய்ய முடியவில்லை: {{detail}}',
     myReports='எனது பதிவுகள்', checking='🤖 AI புகைப்படத்தைச் சரிபார்க்கிறது…', noFace='புகைப்படத்தில் முகம் தெளிவாக இல்லை. காவல்துறை உங்கள் பதிவைப் பார்க்க முடியும்.',
     possible='பொருந்தக்கூடியவர்: {{name}} ({{pct}}%)', noMatch='இதுவரை பொருத்தம் இல்லை. புதிய வழக்குகள் சேர்க்கப்படும்போது சரிபார்த்துக்கொண்டே இருப்போம்.', viewCase='வழக்கைப் பார்')},
 'ml': {
  'emergency': dict(title='അടിയന്തര സഹായം', call112='അടിയന്തരം', child='ചൈൽഡ് ഹെൽപ്‌ലൈൻ', police='പോലീസ്', ambulance='ആംബുലൻസ്',
                    nearPolice='അടുത്തുള്ള പോലീസ് സ്റ്റേഷൻ', nearHospital='അടുത്തുള്ള ആശുപത്രി'),
  'found': dict(rowTitle='വഴിതെറ്റിയ ആരെയെങ്കിലും കണ്ടോ?', rowText='രജിസ്റ്റർ ചെയ്യൂ', title='വഴിതെറ്റിയതായി തോന്നുന്ന ആരെയെങ്കിലും കണ്ടോ?',
     intro='നിങ്ങൾ കണ്ടെത്തിയ വഴിതെറ്റിയ കുട്ടിയെയോ മുതിർന്നയാളെയോ രജിസ്റ്റർ ചെയ്യൂ. ഞങ്ങളുടെ AI അവരുടെ ഫോട്ടോ ഓരോ കാണാതായ വ്യക്തിയുമായും താരതമ്യം ചെയ്യും; അവരാകാം എന്നു തോന്നിയാൽ പോലീസിനെ അറിയിക്കും. ഫോട്ടോ നിങ്ങൾക്കും പോലീസിനും മാത്രമേ കാണാനാകൂ.',
     emergencyTip='അവർ അപകടത്തിലാണെങ്കിൽ, ആദ്യം 112 വിളിക്കുക.', photo='അവരുടെ ഫോട്ടോ *', where='അവർ ഇപ്പോൾ എവിടെയാണ്?',
     details='വിശദാംശങ്ങൾ', detailsPlaceholder='അവർ എന്താണ് ധരിച്ചിരിക്കുന്നത്? എന്താണ് പറഞ്ഞത്? തിരിച്ചറിയാൻ സഹായിക്കുന്ന എന്തും.',
     send='രജിസ്റ്റർ ചെയ്ത് AI ഉപയോഗിച്ച് പരിശോധിക്കുക', sending='അയയ്ക്കുന്നു…', thanks='നന്ദി. AI ഇപ്പോൾ ഫോട്ടോ പരിശോധിക്കുന്നു (1–2 മിനിറ്റ്). പോലീസിന് നിങ്ങളുടെ റിപ്പോർട്ട് കാണാം.',
     errPhoto='അവരുടെ മുഖത്തിന്റെ ഫോട്ടോ ചേർക്കുക.', errUpload='ഫോട്ടോ അപ്‌ലോഡ് പരാജയപ്പെട്ടു: {{detail}}', errSend='രജിസ്റ്റർ ചെയ്യാനായില്ല: {{detail}}',
     myReports='എന്റെ റിപ്പോർട്ടുകൾ', checking='🤖 AI ഫോട്ടോ പരിശോധിക്കുന്നു…', noFace='ഫോട്ടോയിൽ മുഖം വ്യക്തമല്ല. പോലീസിന് എന്നിട്ടും നിങ്ങളുടെ റിപ്പോർട്ട് കാണാം.',
     possible='സാധ്യമായ പൊരുത്തം: {{name}} ({{pct}}%)', noMatch='ഇതുവരെ പൊരുത്തമില്ല. പുതിയ കേസുകൾ ചേർക്കുമ്പോൾ ഞങ്ങൾ പരിശോധിച്ചുകൊണ്ടിരിക്കും.', viewCase='കേസ് കാണുക')},
 'te': {
  'emergency': dict(title='అత్యవసర సహాయం', call112='అత్యవసరం', child='చైల్డ్ హెల్ప్‌లైన్', police='పోలీసు', ambulance='అంబులెన్స్',
                    nearPolice='దగ్గరి పోలీస్ స్టేషన్', nearHospital='దగ్గరి ఆసుపత్రి'),
  'found': dict(rowTitle='దారి తప్పిన వారు కనిపించారా?', rowText='నమోదు చేయండి', title='దారి తప్పినట్లు కనిపించే ఎవరైనా దొరికారా?',
     intro='మీకు దొరికిన దారి తప్పిన పిల్లవాడిని లేదా పెద్దవారిని నమోదు చేయండి. మా AI వారి ఫోటోను ప్రతి తప్పిపోయిన వ్యక్తితో పోలుస్తుంది; వారే కావచ్చు అనిపిస్తే పోలీసులకు తెలియజేస్తుంది. ఫోటోను మీరు మరియు పోలీసులు మాత్రమే చూడగలరు.',
     emergencyTip='వారు ప్రమాదంలో ఉంటే, ముందుగా 112 కు కాల్ చేయండి.', photo='వారి ఫోటో *', where='వారు ఇప్పుడు ఎక్కడ ఉన్నారు?',
     details='వివరాలు', detailsPlaceholder='వారు ఏమి ధరించారు? ఏమి చెప్పారు? గుర్తించడంలో సహాయపడే ఏదైనా.',
     send='నమోదు చేసి AI తో తనిఖీ చేయండి', sending='పంపుతోంది…', thanks='ధన్యవాదాలు. AI ఇప్పుడు ఫోటోను తనిఖీ చేస్తోంది (1–2 నిమిషాలు). పోలీసులు మీ నివేదికను చూడగలరు.',
     errPhoto='దయచేసి వారి ముఖం ఫోటోను జోడించండి.', errUpload='ఫోటో అప్‌లోడ్ విఫలమైంది: {{detail}}', errSend='నమోదు చేయలేకపోయాము: {{detail}}',
     myReports='నా నివేదికలు', checking='🤖 AI ఫోటోను తనిఖీ చేస్తోంది…', noFace='ఫోటోలో ముఖం స్పష్టంగా లేదు. పోలీసులు అయినా మీ నివేదికను చూడగలరు.',
     possible='సరిపోలే అవకాశం: {{name}} ({{pct}}%)', noMatch='ఇంకా సరిపోలిక లేదు. కొత్త కేసులు చేరినప్పుడు తనిఖీ చేస్తూనే ఉంటాం.', viewCase='కేసు చూడండి')},
}
for lang, sections in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    d.update(sections)
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
print('ok')
