import os, sys, json
os.chdir(sys.argv[1])  # frontend/src

def edit(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- public / family case page ----------
edit('pages/CaseView.jsx', [
("import CaseTimeline from '../components/CaseTimeline'\n",
 "import CaseTimeline from '../components/CaseTimeline'\nimport SearchParty from '../components/SearchParty'\nimport CasePhotos from '../components/CasePhotos'\nimport CaseMessages from '../components/CaseMessages'\nimport { useAuth } from '../context/AuthContext'\n"),
("  const { id } = useParams()\n", "  const { id } = useParams()\n  const { user, role } = useAuth()\n"),
("photo_path, status, last_seen_at, last_seen_address, last_seen_lat, last_seen_lng, created_at, found_at')",
 "photo_path, status, last_seen_at, last_seen_address, last_seen_lat, last_seen_lng, created_at, found_at, reported_by')"),
("""  // Dates written the local way""", """  // The family who reported it and the police can add photos and use the private chat
  const isFamily = Boolean(user && c.reported_by === user.id)
  const isStaff = role === 'police' || role === 'admin'

  // Dates written the local way"""),
("""      <CaseTimeline caseId={c.id} />
""", """      <CasePhotos caseId={c.id} canEdit={isFamily || isStaff} userId={user?.id} />
      {c.status === 'active' && <SearchParty caseId={c.id} lastSeen={{ lat: c.last_seen_lat, lng: c.last_seen_lng }} />}
      {(isFamily || isStaff) && <CaseMessages caseId={c.id} myId={user.id} />}

      <CaseTimeline caseId={c.id} />
"""),
])

# ---------- police case page ----------
edit('pages/PoliceCaseDetail.jsx', [
("import CaseTimeline from '../components/CaseTimeline'\n",
 "import CaseTimeline from '../components/CaseTimeline'\nimport CasePhotos from '../components/CasePhotos'\nimport CaseMessages from '../components/CaseMessages'\nimport { useAuth } from '../context/AuthContext'\n"),
("""      <CaseTimeline caseId={c.id} />
      {c.status === 'active' && (
        <SharePosterButton c={c} />
      )}""", """      <CasePhotos caseId={c.id} canEdit userId={me?.id} />
      {me && <CaseMessages caseId={c.id} myId={me.id} />}
      <CaseTimeline caseId={c.id} />
      {c.status === 'active' && (
        <SharePosterButton c={c} />
      )}"""),
])
s = open('pages/PoliceCaseDetail.jsx', encoding='utf-8').read()
i = s.index('export default function PoliceCaseDetail')
j = s.index('{', i) + 1
s = s[:j] + "\n  const { user: me } = useAuth() // for the private chat with the family" + s[j:]
open('pages/PoliceCaseDetail.jsx', 'w', encoding='utf-8').write(s)

# ---------- translations ----------
T = {
 'en': {
  'party': dict(title='Join the search', intro='Searching nearby? Tap the button where you looked. Green circles show areas already checked, so others can search somewhere new.',
     volunteers_one='{{count}} volunteer today', volunteers_other='{{count}} volunteers today', legend_one='{{count}} area checked in the last 3 days',
     legend_other='{{count}} areas checked in the last 3 days', mark='📍 I searched here', marking='Getting your location…',
     thanks='Thank you! This area is now marked as checked.', wait='Please wait 2 minutes before marking another area.',
     failed='Could not save. Please try again.', noLocation='Please allow location access to mark where you searched.',
     login='Log in to join the search', lastSeen='Last seen here'),
  'photos': dict(title='More photos', hint='Add clear photos (front, side, recent). The AI uses all of them to recognise the person.',
     uploading='Uploading…', failed='Could not add the photo: {{detail}}', remove='Remove photo'),
  'chat': dict(title='Messages with police', private='Private', empty='No messages yet. Ask a question or share an update.',
     police='Police', family='Family', placeholder='Write a message…', send='Send', failed='Could not send. Please try again.')},
 'hi': {
  'party': dict(title='खोज में शामिल हों', intro='आसपास खोज रहे हैं? जहाँ देखा वहाँ बटन दबाएँ। हरे घेरे दिखाते हैं कि कौन से इलाके पहले ही देखे जा चुके हैं, ताकि दूसरे नई जगह खोजें।',
     volunteers_one='आज {{count}} स्वयंसेवक', volunteers_other='आज {{count}} स्वयंसेवक', legend_one='पिछले 3 दिनों में {{count}} इलाका देखा गया',
     legend_other='पिछले 3 दिनों में {{count}} इलाके देखे गए', mark='📍 मैंने यहाँ खोजा', marking='आपकी लोकेशन ली जा रही है…',
     thanks='धन्यवाद! यह इलाका अब "देखा गया" के रूप में चिह्नित है।', wait='दूसरा इलाका चिह्नित करने से पहले 2 मिनट रुकें।',
     failed='सेव नहीं हो सका। फिर से कोशिश करें।', noLocation='कृपया लोकेशन की अनुमति दें।',
     login='खोज में शामिल होने के लिए लॉग इन करें', lastSeen='आख़िरी बार यहाँ देखा गया'),
  'photos': dict(title='और फ़ोटो', hint='साफ़ फ़ोटो जोड़ें (सामने, बगल, हाल की)। AI पहचानने के लिए सभी का उपयोग करता है।',
     uploading='अपलोड हो रहा है…', failed='फ़ोटो नहीं जुड़ सकी: {{detail}}', remove='फ़ोटो हटाएँ'),
  'chat': dict(title='पुलिस से संदेश', private='निजी', empty='अभी कोई संदेश नहीं। सवाल पूछें या जानकारी दें।',
     police='पुलिस', family='परिवार', placeholder='संदेश लिखें…', send='भेजें', failed='भेजा नहीं जा सका। फिर से कोशिश करें।')},
 'ta': {
  'party': dict(title='தேடலில் சேருங்கள்', intro='அருகில் தேடுகிறீர்களா? நீங்கள் பார்த்த இடத்தில் பொத்தானைத் தொடவும். பச்சை வட்டங்கள் ஏற்கனவே தேடிய பகுதிகளைக் காட்டும், மற்றவர்கள் புதிய இடத்தில் தேடலாம்.',
     volunteers_one='இன்று {{count}} தன்னார்வலர்', volunteers_other='இன்று {{count}} தன்னார்வலர்கள்', legend_one='கடந்த 3 நாட்களில் {{count}} பகுதி தேடப்பட்டது',
     legend_other='கடந்த 3 நாட்களில் {{count}} பகுதிகள் தேடப்பட்டன', mark='📍 நான் இங்கே தேடினேன்', marking='உங்கள் இருப்பிடத்தைப் பெறுகிறது…',
     thanks='நன்றி! இந்தப் பகுதி தேடப்பட்டதாகக் குறிக்கப்பட்டது.', wait='மற்றொரு பகுதியைக் குறிக்கும் முன் 2 நிமிடங்கள் காத்திருக்கவும்.',
     failed='சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.', noLocation='இருப்பிட அனுமதியை வழங்கவும்.',
     login='தேடலில் சேர உள்நுழையவும்', lastSeen='கடைசியாக இங்கே பார்க்கப்பட்டார்'),
  'photos': dict(title='மேலும் புகைப்படங்கள்', hint='தெளிவான புகைப்படங்களைச் சேர்க்கவும் (முன், பக்கம், சமீபத்தியது). அடையாளம் காண AI அனைத்தையும் பயன்படுத்தும்.',
     uploading='பதிவேற்றுகிறது…', failed='புகைப்படத்தைச் சேர்க்க முடியவில்லை: {{detail}}', remove='புகைப்படத்தை நீக்கு'),
  'chat': dict(title='காவல்துறையுடன் செய்திகள்', private='தனிப்பட்டது', empty='இதுவரை செய்திகள் இல்லை. கேள்வி கேளுங்கள் அல்லது தகவல் பகிருங்கள்.',
     police='காவல்துறை', family='குடும்பம்', placeholder='செய்தியை எழுதுங்கள்…', send='அனுப்பு', failed='அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')},
 'ml': {
  'party': dict(title='തിരച്ചിലിൽ ചേരൂ', intro='അടുത്ത് തിരയുകയാണോ? നിങ്ങൾ നോക്കിയ സ്ഥലത്ത് ബട്ടൺ അമർത്തൂ. പച്ച വൃത്തങ്ങൾ ഇതിനകം തിരഞ്ഞ ഇടങ്ങൾ കാണിക്കും, മറ്റുള്ളവർക്ക് പുതിയ ഇടം തിരയാം.',
     volunteers_one='ഇന്ന് {{count}} സന്നദ്ധപ്രവർത്തകൻ', volunteers_other='ഇന്ന് {{count}} സന്നദ്ധപ്രവർത്തകർ', legend_one='കഴിഞ്ഞ 3 ദിവസത്തിൽ {{count}} ഇടം തിരഞ്ഞു',
     legend_other='കഴിഞ്ഞ 3 ദിവസത്തിൽ {{count}} ഇടങ്ങൾ തിരഞ്ഞു', mark='📍 ഞാൻ ഇവിടെ തിരഞ്ഞു', marking='നിങ്ങളുടെ സ്ഥലം കണ്ടെത്തുന്നു…',
     thanks='നന്ദി! ഈ ഇടം തിരഞ്ഞതായി അടയാളപ്പെടുത്തി.', wait='മറ്റൊരു ഇടം അടയാളപ്പെടുത്തുന്നതിന് മുമ്പ് 2 മിനിറ്റ് കാത്തിരിക്കുക.',
     failed='സേവ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.', noLocation='ലൊക്കേഷൻ അനുമതി നൽകുക.',
     login='തിരച്ചിലിൽ ചേരാൻ ലോഗിൻ ചെയ്യുക', lastSeen='അവസാനം ഇവിടെ കണ്ടു'),
  'photos': dict(title='കൂടുതൽ ഫോട്ടോകൾ', hint='വ്യക്തമായ ഫോട്ടോകൾ ചേർക്കുക (മുന്നിൽ, വശം, പുതിയത്). തിരിച്ചറിയാൻ AI എല്ലാം ഉപയോഗിക്കും.',
     uploading='അപ്‌ലോഡ് ചെയ്യുന്നു…', failed='ഫോട്ടോ ചേർക്കാനായില്ല: {{detail}}', remove='ഫോട്ടോ നീക്കുക'),
  'chat': dict(title='പോലീസുമായുള്ള സന്ദേശങ്ങൾ', private='സ്വകാര്യം', empty='ഇതുവരെ സന്ദേശങ്ങളില്ല. ചോദ്യം ചോദിക്കൂ അല്ലെങ്കിൽ വിവരം പങ്കിടൂ.',
     police='പോലീസ്', family='കുടുംബം', placeholder='സന്ദേശം എഴുതുക…', send='അയയ്ക്കുക', failed='അയയ്ക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.')},
 'te': {
  'party': dict(title='గాలింపులో చేరండి', intro='దగ్గరలో వెతుకుతున్నారా? మీరు చూసిన చోట బటన్ నొక్కండి. పచ్చ వృత్తాలు ఇప్పటికే వెతికిన ప్రాంతాలను చూపిస్తాయి, ఇతరులు కొత్త చోట వెతకవచ్చు.',
     volunteers_one='ఈరోజు {{count}} వాలంటీర్', volunteers_other='ఈరోజు {{count}} వాలంటీర్లు', legend_one='గత 3 రోజుల్లో {{count}} ప్రాంతం వెతికారు',
     legend_other='గత 3 రోజుల్లో {{count}} ప్రాంతాలు వెతికారు', mark='📍 నేను ఇక్కడ వెతికాను', marking='మీ స్థానాన్ని తీసుకుంటోంది…',
     thanks='ధన్యవాదాలు! ఈ ప్రాంతం వెతికినట్లు గుర్తించబడింది.', wait='మరో ప్రాంతాన్ని గుర్తించే ముందు 2 నిమిషాలు ఆగండి.',
     failed='సేవ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.', noLocation='దయచేసి లొకేషన్ అనుమతి ఇవ్వండి.',
     login='గాలింపులో చేరడానికి లాగిన్ అవ్వండి', lastSeen='చివరిగా ఇక్కడ కనిపించారు'),
  'photos': dict(title='మరిన్ని ఫోటోలు', hint='స్పష్టమైన ఫోటోలు జోడించండి (ముందు, పక్క, ఇటీవలి). గుర్తించడానికి AI అన్నింటినీ ఉపయోగిస్తుంది.',
     uploading='అప్‌లోడ్ అవుతోంది…', failed='ఫోటో జోడించలేకపోయాము: {{detail}}', remove='ఫోటో తొలగించండి'),
  'chat': dict(title='పోలీసులతో సందేశాలు', private='గోప్యం', empty='ఇంకా సందేశాలు లేవు. ప్రశ్న అడగండి లేదా సమాచారం పంచుకోండి.',
     police='పోలీసు', family='కుటుంబం', placeholder='సందేశం రాయండి…', send='పంపండి', failed='పంపలేకపోయాము. మళ్లీ ప్రయత్నించండి.')},
}
for lang, sections in T.items():
    f = f'locales/{lang}.json'
    d = json.load(open(f, encoding='utf-8'))
    for sec, words in sections.items():
        d.setdefault(sec, {}).update(words)
    open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
print('ok')
