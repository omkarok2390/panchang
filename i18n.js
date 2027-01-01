/* Translations: Marathi (mr), Hindi (hi), English (en).
 * t('key', {x: 1}) for interface text; L().tithi[...] etc. for panchang names.
 * To add a language: copy the `en` block, translate the values, add it to LANGS. */
(function () {
  'use strict';
  const SAMVAT_DEVA = ['प्रभव', 'विभव', 'शुक्ल', 'प्रमोद', 'प्रजापती', 'अंगिरा', 'श्रीमुख', 'भाव',
    'युवा', 'धाता', 'ईश्वर', 'बहुधान्य', 'प्रमाथी', 'विक्रम', 'वृष', 'चित्रभानू', 'सुभानू', 'तारण',
    'पार्थिव', 'व्यय', 'सर्वजित', 'सर्वधारी', 'विरोधी', 'विकृती', 'खर', 'नंदन', 'विजय', 'जय',
    'मन्मथ', 'दुर्मुख', 'हेमलंबी', 'विलंबी', 'विकारी', 'शार्वरी', 'प्लव', 'शुभकृत', 'शोभकृत',
    'क्रोधी', 'विश्वावसू', 'पराभव', 'प्लवंग', 'कीलक', 'सौम्य', 'साधारण', 'विरोधकृत', 'परिधावी',
    'प्रमादी', 'आनंद', 'राक्षस', 'नल', 'पिंगल', 'कालयुक्त', 'सिद्धार्थी', 'रौद्र', 'दुर्मती',
    'दुंदुभी', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधन', 'अक्षय'];

  const mr = {
    name: 'मराठी', digits: 'deva',
    dayparts: [[0, 'रात्री'], [3, 'पहाटे'], [6, 'सकाळी'], [12, 'दुपारी'], [16, 'सायंकाळी'], [20, 'रात्री']],
    tithi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
      'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पौर्णिमा', 'अमावास्या'],
    nak: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसू', 'पुष्य', 'आश्लेषा',
      'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
      'मूळ', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शततारका', 'पूर्वा भाद्रपदा', 'उत्तरा भाद्रपदा', 'रेवती'],
    yoga: ['विष्कंभ', 'प्रीती', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगंड', 'सुकर्मा', 'धृती', 'शूल', 'गंड',
      'वृद्धी', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धी', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध',
      'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐंद्र', 'वैधृती'],
    karana: ['किंस्तुघ्न', 'बव', 'बालव', 'कौलव', 'तैतिल', 'गरज', 'वणिज', 'विष्टी (भद्रा)', 'शकुनी', 'चतुष्पाद', 'नाग'],
    rashi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
    month: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
    vaar: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    vaarShort: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    greg: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
    gregShort: ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टें', 'ऑक्टो', 'नोव्हें', 'डिसें'],
    samvatsar: SAMVAT_DEVA,
    ritu: ['वसंत', 'ग्रीष्म', 'वर्षा', 'शरद', 'हेमंत', 'शिशिर'],
    ayana: { uttar: 'उत्तरायण', dakshin: 'दक्षिणायन' },
    paksha: { shukla: 'शुक्ल', krishna: 'कृष्ण' },
    pakshaShort: { shukla: 'शु.', krishna: 'कृ.' },
    planets: { Su: 'रवि', Mo: 'चंद्र', Ma: 'मंगळ', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहू', Ke: 'केतू' },
    planetsShort: { Su: 'र', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के' },
    fest: {
      gudi: 'गुढीपाडवा', ramnavami: 'श्रीराम नवमी', hanuman: 'हनुमान जयंती', akshaya: 'अक्षय्य तृतीया',
      vatpurnima: 'वटपौर्णिमा', ashadhi: 'आषाढी एकादशी', gurupurnima: 'गुरुपौर्णिमा', nagpanchami: 'नागपंचमी',
      rakhi: 'नारळी पौर्णिमा / रक्षाबंधन', janmashtami: 'गोकुळाष्टमी', hartalika: 'हरितालिका',
      ganesh: 'श्री गणेश चतुर्थी', anant: 'अनंत चतुर्दशी', ghatasthapana: 'घटस्थापना (नवरात्र)',
      dasara: 'विजयादशमी (दसरा)', kojagiri: 'कोजागरी पौर्णिमा', dhanteras: 'धनत्रयोदशी', narak: 'नरक चतुर्दशी',
      lakshmi: 'लक्ष्मीपूजन', balipratipada: 'बलिप्रतिपदा (पाडवा)', bhaubeej: 'भाऊबीज', kartiki: 'कार्तिकी एकादशी',
      tripurari: 'त्रिपुरारी पौर्णिमा', datta: 'दत्त जयंती', vasant: 'वसंत पंचमी', mahashivratri: 'महाशिवरात्री',
      holi: 'होळी', gopalkala: 'गोपाळकाला (दहीहंडी)', ganeshjayanti: 'गणेश जयंती', rathasaptami: 'रथसप्तमी', bhishmashtami: 'भीष्माष्टमी', dhulivandan: 'धुलिवंदन', rangapanchami: 'रंगपंचमी', chaitragaur: 'चैत्रगौरी', parashuram: 'परशुराम जयंती', narasimha: 'नृसिंह जयंती', buddhapurnima: 'बुद्ध पौर्णिमा', shanijayanti: 'शनि जयंती', rishipanchami: 'ऋषिपंचमी', gauriavahan: 'गौरी आवाहन', gauripuja: 'गौरी पूजन', gaurivisarjan: 'गौरी विसर्जन', tulsivivah: 'तुळशी विवाह प्रारंभ', champashashthi: 'चंपाषष्ठी', gitajayanti: 'गीता जयंती', somavati: 'सोमवती अमावास्या',  vasubaras: 'वसुबारस', ekadashi: 'एकादशी', purnima: 'पौर्णिमा', amavasya: 'अमावास्या', sankashti: 'संकष्टी चतुर्थी',
      angaraki: 'अंगारकी संकष्टी चतुर्थी', vinayaki: 'विनायकी चतुर्थी', pradosh: 'प्रदोष', som_pradosh: 'सोम प्रदोष',
      shani_pradosh: 'शनि प्रदोष', shivratri: 'मासिक शिवरात्री', makar: 'मकर संक्रांत', sankranti: '{r} संक्रांत',
    },
    ui: {
      appTitle: 'पंचांग', adhik: 'अधिक', tabMonth: 'पंचांग', tabVrat: 'माझे व्रत', tabKundali: 'कुंडली', tabInfo: 'माहिती',
      method: 'पद्धत', mLahiri: 'पारंपरिक (चित्रपक्ष / लाहिरी)', mKP: 'कृष्णमूर्ती (KP)', mKPNew: 'कृष्णमूर्ती — KP-नवीन',
      mShortLahiri: 'पारंपरिक (लाहिरी)', mShortKP: 'KP', mShortKPNew: 'KP-नवीन',
      place: 'गाव', otherPlace: 'इतर (अक्षांश/रेखांश)', lat: 'अक्षांश', lon: 'रेखांश', tz: 'टाइम झोन (तास)', lang: 'भाषा',
      prevMonth: 'मागचा महिना', nextMonth: 'पुढचा महिना', today: 'आज', computing: 'हिशोब चालू आहे…',
      badPlace: 'अक्षांश, रेखांश, टाइम झोन बरोबर भरा.', calcError: 'हिशोबात चूक: {e}',
      shaka: 'शके {y}', samvatsarName: '{n} नाम संवत्सर', dateTa: '{d} ता.', upto: '{t} पर्यंत', then: ', नंतर ',
      rVaar: 'वार', rLunarMonth: 'चांद्र महिना', rShaka: 'शक', rTithi: 'तिथी', rNak: 'नक्षत्र', rYoga: 'योग',
      rKarana: 'करण', rMoonRashi: 'चंद्र राशी', rSunRashi: 'सूर्य राशी', rSun: 'सूर्योदय / सूर्यास्त',
      rMoon: 'चंद्रोदय / चंद्रास्त', rRahu: 'राहुकाळ', rYama: 'यमगंड', rGulika: 'गुलिक काळ',
      paksha: '{p} पक्ष', rituName: '{r} ऋतू', sankrantiAt: '{r} संक्रांत {t}',
      dayNote: 'वेळा {p} साठी. तिथी इ. सूर्योदयापासून पुढच्या सूर्योदयापर्यंत. पद्धत: {m}.',
      grahaTitle: 'स्पष्ट ग्रह', grahaWhen: 'कोणत्या वेळचे', wSunrise: 'सूर्योदय', w0530: 'सकाळी ५:३०',
      w1200: 'दुपारी १२:००', w0000: 'रात्री १२:०० (दिवसाची सुरुवात)', wCustom: 'इतर वेळ…', time: 'वेळ',
      ayanamsa: 'अयनांश ({m})', atTime: '{t} वाजता ({p})', planet: 'ग्रह', rashi: 'राशी', nakshatra: 'नक्षत्र',
      starSub: 'न.स्वा. / उप', speed: 'गती', signLords: 'रा. / न. / उप', house: 'भाव',
      changesToday: 'आज राशी बदल: {x}', entersAt: '{p} {r} राशीत {t}',
      retroNote: '(व) = वक्री. राहू-केतू नेहमी उलट चालतात. राहू: पारंपरिकमध्ये खरा (true), KP मध्ये मध्यम (mean). गती = एका दिवसात किती अंश.',
      retro: 'व', festMonth: 'या महिन्यातले सण / व्रत',
      kName: 'नाव', kDate: 'जन्म तारीख', kTime: 'जन्म वेळ', kNote: 'गाव आणि पद्धत वरच्या निवडीतून घेतली जाते.',
      kMake: 'कुंडली बनवा', kDefault: 'कुंडली', kKP: '{m} (प्लॅसिडस भाव)', kTrad: 'पारंपरिक (लाहिरी, राशी कुंडली)',
      yearRange: 'वर्ष १८०० ते २२०० मधलं हवं.', lagna: 'लग्न', janmaRashi: 'जन्म राशी', janmaNak: 'जन्म नक्षत्र',
      charan: 'चरण {n}', yogaKarana: 'योग / करण', fromSunrise: '(सूर्योदयापासून)', planetsTitle: 'ग्रह',
      cuspsTitle: 'भाव (कस्प)', dashaTitle: 'विंशोत्तरी महादशा',
      dashaBalance: 'जन्मावेळी शिल्लक: {p} दशा {y} वर्षे {m} महिने {d} दिवस. ओळीवर टॅप करा — अंतर्दशा दिसतील.',
      start: 'सुरुवात', end: 'शेवट', chartLabel: 'कुंडली',
      // vrat tab
      vChoose: 'मी कोणती व्रतं करतो', vRemind: 'आठवण (सूचना)', vEve: 'आदल्या दिवशी संध्याकाळी',
      vMorn: 'त्या दिवशी सकाळी उठल्यावर', vBreak: 'उपवास सोडायच्या वेळी (एकादशी पारणे, संकष्टी चंद्रोदय)',
      vRepeat: '"लक्षात आलं" दाबलं नाही तर रात्री ९ ला पुन्हा सांगा', vComing: 'पुढची व्रतं',
      vFestivals: 'मोठे सण', vNone: 'वर किमान एक व्रत निवडा.', vNoneAhead: 'पुढच्या ९० दिवसांत निवडलेलं व्रत नाही.',
      vListNote: '{p} च्या वेळा, {m} पद्धत. एकादशी स्मार्त नियमाने (सूर्योदयाची तिथी); पारणे = हरिवासर संपल्यानंतर, प्रातःकाळात.',
      parana: 'पारणे: {d}, {a}–{b}', moonrise: 'चंद्रोदय: {t}', choosePlace: 'गाव निवडा.',
      nWebOnly: 'सूचना आणि होम-स्क्रीन विजेट फक्त Android ॲपमध्ये चालतात. iPhone साठी खालचं "Calendar मध्ये टाका" वापरा.',
      nOff: 'सूचना बंद आहेत.', nAllow: 'सूचना चालू करा', nOn: '✓ सूचना चालू. {n} सूचना लावून ठेवल्या आहेत (पुढचे ९० दिवस).',
      nExactWarn: 'अचूक वेळेसाठी "Alarms & reminders" परवानगी द्या, नाहीतर सूचना तासभर किंवा जास्त उशिरा येऊ शकते.',
      nTest: 'चाचणी सूचना (५ सेकंदांत)', uTitle: 'पंचांग ॲपची नवीन आवृत्ती {v} आली आहे', uGo: 'नवीन ॲप डाउनलोड करा', uLater: 'नंतर', appVer: 'ॲपची आवृत्ती: {v} ({c})', webVer: 'आवृत्ती: {v} (वेबसाइट)', uHow: 'डाउनलोड झाल्यावर फाइल उघडा → "Update / Install" दाबा. तुमची व्रतं आणि सेटिंग तशीच राहतील.', nBatt: 'बॅटरी सेटिंग उघडा', nBattWarn: 'हा फोन बॅटरी वाचवण्यासाठी ॲपच्या सूचना अडवू शकतो. "बॅटरी सेटिंग उघडा" → Battery (App battery usage) → "Unrestricted / No restrictions" निवडा.', nExact: 'अचूक वेळ परवानगी',
      nBattery: 'काही फोनमध्ये (Xiaomi, Vivo, Oppo, Realme) Settings → Apps → पंचांग → Battery → "No restrictions" करा, नाहीतर सूचना उशिरा येतात. ॲप महिन्यातून एकदा तरी उघडा, म्हणजे पुढच्या सूचना लागत राहतील.',
      nChannel: 'व्रत आठवण', nChannelDesc: 'उपवास आणि सणांच्या आठवणी', nAck: 'हो, लक्षात आलं',
      nTestTitle: 'चाचणी: उद्या एकादशी 🙏', nTestBody: 'सूचना बरोबर येत आहेत.',
      nEveTitle: 'उद्या {v} 🙏', nEveBody: 'उद्या {d}. {x} तयारी करून ठेवा.',
      nRepTitle: 'आठवण: उद्या {v}', nRepBody: 'संध्याकाळची सूचना पाहिली नाही म्हणून पुन्हा सांगतोय. {x}',
      nMornTitle: 'आज {v} 🙏', nMornBody: 'आज उपवास आहे — चहा-नाश्त्याआधी लक्षात ठेवा. {x}',
      nParTitle: 'पारण्याची वेळ झाली', nParBody: '{v}: आता {a} ते {b} मध्ये उपवास सोडा.',
      nMoonTitle: 'चंद्रोदय झाला ({t})', nMoonBody: '{v}: चंद्रदर्शन करून उपवास सोडू शकता.',
      wToday: 'आज', wTomorrow: 'उद्या', wStale: 'माहिती जुनी झाली — ॲप एकदा उघडा',
      // calendar
      calTitle: 'iPhone / Calendar', calBtn: '📅 Calendar मध्ये टाका (वर्षभर)', calWorking: 'हिशोब चालू आहे… ({i}/१४)',
      calNative: 'Android मध्ये सूचना हे ॲपच देतं. iPhone साठी हेच ॲप Safari मध्ये उघडून "Calendar मध्ये टाका" वापरा.',
      calExplain: 'iPhone: पुढच्या १२ महिन्यांची निवडलेली व्रतं आणि वरच्या वेळांच्या आठवणी फोनच्या Calendar मध्ये जातात. ॲप बंद असलं तरी Calendar आठवण देतं. फाइल उघडल्यावर "Add All" दाबा.',
      calRedo: 'व्रत, वेळ, भाषा किंवा गाव बदललं तर पुन्हा टाका.',
      calDone: '✓ {n} व्रतांची फाइल तयार. उघडून "Add All" दाबा.', calUntil: '✓ Calendar मध्ये {d} पर्यंतची व्रतं टाकली आहेत.',
      calEnding: 'तुमची Calendar मधली व्रतं {d} ला संपतात — पुढच्या वर्षाची टाका.', calError: 'फाइल बनवताना चूक: {e}',
      calName: 'पंचांग व्रत', calDesc: '{p} च्या वेळा, {m} पद्धत.', calEve: '🔔 उद्या {v} 🙏', calEveDesc: 'उद्या उपवास. {x} तयारी करून ठेवा.',
      calMorn: '🔔 आज {v} — उपवास 🙏', calMornDesc: 'चहा-नाश्त्याआधी लक्षात ठेवा. {x}', calPar: '{v} — पारणे',
      calParDesc: 'या वेळेत उपवास सोडा (हरिवासर संपल्यानंतर, प्रातःकाळात).', calParAlert: 'पारण्याची वेळ झाली: {v}',
      calMoon: 'चंद्रोदय — {v}', calMoonDesc: 'चंद्रदर्शन करून उपवास सोडू शकता.', calMoonAlert: 'चंद्रोदय झाला: {v}',
      calRenew: '🔔 पंचांग: पुढच्या वर्षाची व्रतं टाका', calRenewAlert: 'पंचांग: पुढच्या वर्षाची व्रतं Calendar मध्ये टाका 🙏',
      calRenewDesc: 'ही व्रतं {d} पर्यंतच आहेत. पंचांग ॲप उघडा → माझे व्रत → "Calendar मध्ये टाका" दाबा.',
    },
    info: `<h2>हे ॲप काय करतं</h2>
      <p>कोणत्याही वर्षाचं (इ.स. १८०० ते २२००) कोणत्याही महिन्याचं पंचांग आणि कोणाचीही कुंडली, तुमच्या गावाच्या सूर्योदयानुसार. सगळा हिशोब फोनमध्येच होतो; पहिल्या वापरानंतर इंटरनेट लागत नाही.</p>
      <h2>पद्धती</h2>
      <p><b>पारंपरिक (चित्रपक्ष / लाहिरी)</b> — महाराष्ट्रातली बहुतेक छापील पंचांगं याच अयनांशावर चालतात. कुंडली राशी-कुंडली (लग्न ज्या राशीत तो पहिला भाव).</p>
      <p><b>कृष्णमूर्ती (KP)</b> — KP अयनांश, प्लॅसिडस भाव, आणि प्रत्येक ग्रह/भावाचा राशी स्वामी, नक्षत्र स्वामी, उपस्वामी.</p>
      <p><b>KP-नवीन</b> — KP सारखंच, फक्त अयनांश सुमारे ७२ विकला मोठा.</p>
      <p>तिथी आणि करण सगळ्या पद्धतींत सारखेच येतात. नक्षत्र, योग, राशी यांच्या वेळा काही मिनिटांनी बदलतात.</p>
      <h2>शब्दकोश</h2><dl>
      <dt>तिथी</dt><dd>चंद्र सूर्यापासून दर १२° पुढे गेला की एक तिथी. महिन्यात ३०.</dd>
      <dt>नक्षत्र</dt><dd>चंद्र आकाशातल्या २७ भागांपैकी कोणत्या भागात आहे.</dd>
      <dt>योग</dt><dd>सूर्य + चंद्र यांच्या अंशांची बेरीज, २७ भाग.</dd>
      <dt>करण</dt><dd>अर्धी तिथी.</dd>
      <dt>अयनांश</dt><dd>पाश्चात्य आणि भारतीय राशीचक्रातला फरक (सध्या सुमारे २४°).</dd>
      <dt>लग्न</dt><dd>जन्माच्या क्षणी पूर्व क्षितिजावर उगवत असलेली राशी.</dd>
      <dt>उपस्वामी</dt><dd>KP मध्ये नक्षत्राचे ९ असमान भाग; त्या भागाचा स्वामी.</dd>
      <dt>पारणे</dt><dd>उपवास सोडायची ठरलेली वेळ.</dd>
      <dt>राहुकाळ</dt><dd>दिवसाच्या ८ भागांपैकी एक, नवीन कामासाठी टाळला जाणारा वेळ.</dd>
      <dt>अधिक मास</dt><dd>ज्या चांद्र महिन्यात सूर्य राशी बदलत नाही तो जादा महिना.</dd>
      </dl>
      <h2>लक्षात ठेवा</h2>
      <p>सण "उदय तिथी" नियमाने (सूर्योदयाला असलेली तिथी); गणेश चतुर्थी, दसरा, लक्ष्मीपूजन, महाशिवरात्री इ. त्यांच्या ठरलेल्या वेळेच्या नियमाने. काही वर्षी छापील पंचांगात एक दिवसाचा फरक येऊ शकतो — महत्त्वाच्या कामासाठी गुरुजींचा सल्ला घ्या.</p>
      <p class="muted">ग्रहस्थिती: astronomy-engine (MIT परवाना). अयनांश: Swiss Ephemeris च्या व्याख्येनुसार.</p>`,
  };

  const hi = {
    name: 'हिंदी', digits: 'deva',
    dayparts: [[0, 'रात'], [3, 'तड़के'], [6, 'सुबह'], [12, 'दोपहर'], [16, 'शाम'], [20, 'रात']],
    tithi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
      'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'अमावस्या'],
    nak: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा',
      'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल',
      'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'],
    yoga: ['विष्कुम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड',
      'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतिपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध',
      'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'],
    karana: ['किंस्तुघ्न', 'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)', 'शकुनि', 'चतुष्पद', 'नाग'],
    rashi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
    month: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
    vaar: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    vaarShort: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    greg: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    gregShort: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'],
    samvatsar: SAMVAT_DEVA,
    ritu: ['वसंत', 'ग्रीष्म', 'वर्षा', 'शरद', 'हेमंत', 'शिशिर'],
    ayana: { uttar: 'उत्तरायण', dakshin: 'दक्षिणायन' },
    paksha: { shukla: 'शुक्ल', krishna: 'कृष्ण' },
    pakshaShort: { shukla: 'शु.', krishna: 'कृ.' },
    planets: { Su: 'सूर्य', Mo: 'चंद्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु' },
    planetsShort: { Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के' },
    fest: {
      gudi: 'गुड़ी पड़वा (नव संवत्सर)', ramnavami: 'राम नवमी', hanuman: 'हनुमान जयंती', akshaya: 'अक्षय तृतीया',
      vatpurnima: 'वट पूर्णिमा', ashadhi: 'देवशयनी एकादशी', gurupurnima: 'गुरु पूर्णिमा', nagpanchami: 'नाग पंचमी',
      rakhi: 'रक्षाबंधन', janmashtami: 'जन्माष्टमी', hartalika: 'हरतालिका तीज', ganesh: 'गणेश चतुर्थी',
      anant: 'अनंत चतुर्दशी', ghatasthapana: 'घटस्थापना (नवरात्रि)', dasara: 'विजयादशमी (दशहरा)',
      kojagiri: 'शरद पूर्णिमा', dhanteras: 'धनतेरस', narak: 'नरक चतुर्दशी', lakshmi: 'लक्ष्मी पूजन (दीपावली)',
      balipratipada: 'गोवर्धन पूजा', bhaubeej: 'भाई दूज', kartiki: 'देवउठनी एकादशी', tripurari: 'कार्तिक पूर्णिमा',
      datta: 'दत्तात्रेय जयंती', vasant: 'वसंत पंचमी', mahashivratri: 'महाशिवरात्रि', holi: 'होलिका दहन', gopalkala: 'दही हांडी (गोपालकाला)', ganeshjayanti: 'गणेश जयंती', rathasaptami: 'रथ सप्तमी', bhishmashtami: 'भीष्म अष्टमी', dhulivandan: 'धुलेंडी (होली)', rangapanchami: 'रंग पंचमी', chaitragaur: 'गौरी तृतीया', parashuram: 'परशुराम जयंती', narasimha: 'नृसिंह जयंती', buddhapurnima: 'बुद्ध पूर्णिमा', shanijayanti: 'शनि जयंती', rishipanchami: 'ऋषि पंचमी', gauriavahan: 'गौरी आवाहन', gauripuja: 'गौरी पूजन', gaurivisarjan: 'गौरी विसर्जन', tulsivivah: 'तुलसी विवाह', champashashthi: 'चंपा षष्ठी', gitajayanti: 'गीता जयंती', somavati: 'सोमवती अमावस्या',  vasubaras: 'गोवत्स द्वादशी (वसुबारस)',
      ekadashi: 'एकादशी', purnima: 'पूर्णिमा', amavasya: 'अमावस्या', sankashti: 'संकष्टी चतुर्थी',
      angaraki: 'अंगारकी संकष्टी चतुर्थी', vinayaki: 'विनायक चतुर्थी', pradosh: 'प्रदोष व्रत', som_pradosh: 'सोम प्रदोष',
      shani_pradosh: 'शनि प्रदोष', shivratri: 'मासिक शिवरात्रि', makar: 'मकर संक्रांति', sankranti: '{r} संक्रांति',
    },
    ui: {
      appTitle: 'पंचांग', adhik: 'अधिक', tabMonth: 'पंचांग', tabVrat: 'मेरे व्रत', tabKundali: 'कुंडली', tabInfo: 'जानकारी',
      method: 'पद्धति', mLahiri: 'पारंपरिक (चित्रपक्ष / लाहिड़ी)', mKP: 'कृष्णमूर्ति (KP)', mKPNew: 'कृष्णमूर्ति — KP-नवीन',
      mShortLahiri: 'पारंपरिक (लाहिड़ी)', mShortKP: 'KP', mShortKPNew: 'KP-नवीन',
      place: 'स्थान', otherPlace: 'अन्य (अक्षांश/देशांतर)', lat: 'अक्षांश', lon: 'देशांतर', tz: 'टाइम ज़ोन (घंटे)', lang: 'भाषा',
      prevMonth: 'पिछला महीना', nextMonth: 'अगला महीना', today: 'आज', computing: 'गणना हो रही है…',
      badPlace: 'अक्षांश, देशांतर, टाइम ज़ोन सही भरें।', calcError: 'गणना में त्रुटि: {e}',
      shaka: 'शक {y}', samvatsarName: '{n} नाम संवत्सर', dateTa: '{d} तारीख', upto: '{t} तक', then: ', फिर ',
      rVaar: 'वार', rLunarMonth: 'चंद्र मास', rShaka: 'शक', rTithi: 'तिथि', rNak: 'नक्षत्र', rYoga: 'योग',
      rKarana: 'करण', rMoonRashi: 'चंद्र राशि', rSunRashi: 'सूर्य राशि', rSun: 'सूर्योदय / सूर्यास्त',
      rMoon: 'चंद्रोदय / चंद्रास्त', rRahu: 'राहुकाल', rYama: 'यमगंड', rGulika: 'गुलिक काल',
      paksha: '{p} पक्ष', rituName: '{r} ऋतु', sankrantiAt: '{r} संक्रांति {t}',
      dayNote: 'समय {p} के लिए। तिथि आदि सूर्योदय से अगले सूर्योदय तक। पद्धति: {m}।',
      grahaTitle: 'स्पष्ट ग्रह', grahaWhen: 'किस समय के', wSunrise: 'सूर्योदय', w0530: 'सुबह ५:३०',
      w1200: 'दोपहर १२:००', w0000: 'रात १२:०० (दिन की शुरुआत)', wCustom: 'अन्य समय…', time: 'समय',
      ayanamsa: 'अयनांश ({m})', atTime: '{t} बजे ({p})', planet: 'ग्रह', rashi: 'राशि', nakshatra: 'नक्षत्र',
      starSub: 'न.स्वा. / उप', speed: 'गति', signLords: 'रा. / न. / उप', house: 'भाव',
      changesToday: 'आज राशि परिवर्तन: {x}', entersAt: '{p} {r} राशि में {t}',
      retroNote: '(व) = वक्री। राहु-केतु सदा उल्टे चलते हैं। राहु: पारंपरिक में सत्य (true), KP में मध्यम (mean)। गति = एक दिन में कितने अंश।',
      retro: 'व', festMonth: 'इस महीने के त्योहार / व्रत',
      kName: 'नाम', kDate: 'जन्म तिथि', kTime: 'जन्म समय', kNote: 'स्थान और पद्धति ऊपर के चयन से ली जाती है।',
      kMake: 'कुंडली बनाएँ', kDefault: 'कुंडली', kKP: '{m} (प्लेसिडस भाव)', kTrad: 'पारंपरिक (लाहिड़ी, राशि कुंडली)',
      yearRange: 'वर्ष १८०० से २२०० के बीच होना चाहिए।', lagna: 'लग्न', janmaRashi: 'जन्म राशि', janmaNak: 'जन्म नक्षत्र',
      charan: 'चरण {n}', yogaKarana: 'योग / करण', fromSunrise: '(सूर्योदय से)', planetsTitle: 'ग्रह',
      cuspsTitle: 'भाव (कस्प)', dashaTitle: 'विंशोत्तरी महादशा',
      dashaBalance: 'जन्म के समय शेष: {p} दशा {y} वर्ष {m} महीने {d} दिन। पंक्ति पर टैप करें — अंतर्दशा दिखेगी।',
      start: 'आरंभ', end: 'अंत', chartLabel: 'कुंडली',
      vChoose: 'मैं कौन से व्रत रखता हूँ', vRemind: 'याद दिलाना (सूचना)', vEve: 'एक दिन पहले शाम को',
      vMorn: 'उसी दिन सुबह उठने पर', vBreak: 'व्रत खोलने के समय (एकादशी पारण, संकष्टी चंद्रोदय)',
      vRepeat: '"हाँ, याद है" न दबाया तो रात ९ बजे फिर बताएँ', vComing: 'आगामी व्रत',
      vFestivals: 'प्रमुख त्योहार', vNone: 'ऊपर कम से कम एक व्रत चुनें।', vNoneAhead: 'अगले ९० दिनों में चुना हुआ व्रत नहीं है।',
      vListNote: 'समय {p} के लिए, {m} पद्धति। एकादशी स्मार्त नियम से (सूर्योदय की तिथि); पारण = हरिवासर के बाद, प्रातःकाल में।',
      parana: 'पारण: {d}, {a}–{b}', moonrise: 'चंद्रोदय: {t}', choosePlace: 'स्थान चुनें।',
      nWebOnly: 'सूचनाएँ और होम-स्क्रीन विजेट केवल Android ऐप में चलते हैं। iPhone के लिए नीचे "Calendar में जोड़ें" का उपयोग करें।',
      nOff: 'सूचनाएँ बंद हैं।', nAllow: 'सूचनाएँ चालू करें', nOn: '✓ सूचनाएँ चालू। {n} सूचनाएँ लगी हैं (अगले ९० दिन)।',
      nExactWarn: 'सटीक समय के लिए "Alarms & reminders" अनुमति दें, वरना सूचना घंटे भर या ज़्यादा देर से आ सकती है।',
      nTest: 'परीक्षण सूचना (५ सेकंड में)', uTitle: 'पंचांग ऐप का नया संस्करण {v} आया है', uGo: 'नया ऐप डाउनलोड करें', uLater: 'बाद में', appVer: 'ऐप संस्करण: {v} ({c})', webVer: 'संस्करण: {v} (वेबसाइट)', uHow: 'डाउनलोड के बाद फ़ाइल खोलें → "Update / Install" दबाएँ। आपके व्रत और सेटिंग वैसे ही रहेंगे।', nBatt: 'बैटरी सेटिंग खोलें', nBattWarn: 'यह फ़ोन बैटरी बचाने के लिए ऐप की सूचनाएँ रोक सकता है। "बैटरी सेटिंग खोलें" → Battery → "Unrestricted / No restrictions" चुनें।', nExact: 'सटीक समय अनुमति',
      nBattery: 'कुछ फ़ोन में (Xiaomi, Vivo, Oppo, Realme) Settings → Apps → पंचांग → Battery → "No restrictions" करें, वरना सूचनाएँ देर से आती हैं। ऐप महीने में कम से कम एक बार खोलें।',
      nChannel: 'व्रत स्मरण', nChannelDesc: 'व्रत और त्योहारों की याद', nAck: 'हाँ, याद है',
      nTestTitle: 'परीक्षण: कल एकादशी 🙏', nTestBody: 'सूचनाएँ ठीक आ रही हैं।',
      nEveTitle: 'कल {v} 🙏', nEveBody: 'कल {d}। {x} तैयारी कर लें।',
      nRepTitle: 'याद दिलाना: कल {v}', nRepBody: 'शाम की सूचना नहीं देखी, इसलिए फिर बता रहे हैं। {x}',
      nMornTitle: 'आज {v} 🙏', nMornBody: 'आज व्रत है — चाय-नाश्ते से पहले ध्यान रखें। {x}',
      nParTitle: 'पारण का समय हो गया', nParBody: '{v}: अब {a} से {b} के बीच व्रत खोलें।',
      nMoonTitle: 'चंद्रोदय हो गया ({t})', nMoonBody: '{v}: चंद्र दर्शन कर व्रत खोल सकते हैं।',
      wToday: 'आज', wTomorrow: 'कल', wStale: 'जानकारी पुरानी हो गई — ऐप एक बार खोलें',
      calTitle: 'iPhone / Calendar', calBtn: '📅 Calendar में जोड़ें (साल भर)', calWorking: 'गणना हो रही है… ({i}/१४)',
      calNative: 'Android में सूचनाएँ यही ऐप देता है। iPhone के लिए यही ऐप Safari में खोलकर "Calendar में जोड़ें" का उपयोग करें।',
      calExplain: 'iPhone: अगले १२ महीनों के चुने हुए व्रत और ऊपर के समय की याद फ़ोन के Calendar में जाती है। ऐप बंद हो तब भी Calendar याद दिलाता है। फ़ाइल खुलने पर "Add All" दबाएँ।',
      calRedo: 'व्रत, समय, भाषा या स्थान बदलें तो फिर से जोड़ें।',
      calDone: '✓ {n} व्रतों की फ़ाइल तैयार। खोलकर "Add All" दबाएँ।', calUntil: '✓ Calendar में {d} तक के व्रत जोड़े गए हैं।',
      calEnding: 'आपके Calendar के व्रत {d} को समाप्त होते हैं — अगले साल के जोड़ें।', calError: 'फ़ाइल बनाते समय त्रुटि: {e}',
      calName: 'पंचांग व्रत', calDesc: 'समय {p} के लिए, {m} पद्धति।', calEve: '🔔 कल {v} 🙏', calEveDesc: 'कल व्रत। {x} तैयारी कर लें।',
      calMorn: '🔔 आज {v} — व्रत 🙏', calMornDesc: 'चाय-नाश्ते से पहले ध्यान रखें। {x}', calPar: '{v} — पारण',
      calParDesc: 'इस समय में व्रत खोलें (हरिवासर के बाद, प्रातःकाल में)।', calParAlert: 'पारण का समय हो गया: {v}',
      calMoon: 'चंद्रोदय — {v}', calMoonDesc: 'चंद्र दर्शन कर व्रत खोल सकते हैं।', calMoonAlert: 'चंद्रोदय हो गया: {v}',
      calRenew: '🔔 पंचांग: अगले साल के व्रत जोड़ें', calRenewAlert: 'पंचांग: अगले साल के व्रत Calendar में जोड़ें 🙏',
      calRenewDesc: 'ये व्रत {d} तक ही हैं। पंचांग ऐप खोलें → मेरे व्रत → "Calendar में जोड़ें" दबाएँ।',
    },
    info: `<h2>यह ऐप क्या करता है</h2>
      <p>किसी भी वर्ष (ई. १८०० से २२००) के किसी भी महीने का पंचांग और किसी की भी कुंडली, आपके स्थान के सूर्योदय के अनुसार। सारी गणना फ़ोन में ही होती है; पहली बार के बाद इंटरनेट नहीं चाहिए।</p>
      <h2>पद्धतियाँ</h2>
      <p><b>पारंपरिक (चित्रपक्ष / लाहिड़ी)</b> — अधिकतर छपे पंचांग इसी अयनांश पर चलते हैं। कुंडली राशि-कुंडली (लग्न की राशि पहला भाव)।</p>
      <p><b>कृष्णमूर्ति (KP)</b> — KP अयनांश, प्लेसिडस भाव, और हर ग्रह/भाव के राशि स्वामी, नक्षत्र स्वामी, उप स्वामी।</p>
      <p><b>KP-नवीन</b> — KP जैसा ही, केवल अयनांश लगभग ७२ विकला अधिक।</p>
      <p>तिथि और करण सभी पद्धतियों में एक जैसे आते हैं। नक्षत्र, योग, राशि के समय कुछ मिनट बदलते हैं।</p>
      <h2>शब्दकोश</h2><dl>
      <dt>तिथि</dt><dd>चंद्रमा सूर्य से हर १२° आगे जाने पर एक तिथि। महीने में ३०।</dd>
      <dt>नक्षत्र</dt><dd>चंद्रमा आकाश के २७ भागों में से किस भाग में है।</dd>
      <dt>योग</dt><dd>सूर्य + चंद्र के अंशों का योग, २७ भाग।</dd>
      <dt>करण</dt><dd>आधी तिथि।</dd>
      <dt>अयनांश</dt><dd>पाश्चात्य और भारतीय राशिचक्र का अंतर (अभी लगभग २४°)।</dd>
      <dt>लग्न</dt><dd>जन्म के क्षण पूर्व क्षितिज पर उदित राशि।</dd>
      <dt>उप स्वामी</dt><dd>KP में नक्षत्र के ९ असमान भाग; उस भाग का स्वामी।</dd>
      <dt>पारण</dt><dd>व्रत खोलने का निश्चित समय।</dd>
      <dt>राहुकाल</dt><dd>दिन के ८ भागों में से एक, नए काम के लिए टाला जाने वाला समय।</dd>
      <dt>अधिक मास</dt><dd>जिस चंद्र मास में सूर्य राशि नहीं बदलता, वह अतिरिक्त महीना।</dd>
      </dl>
      <h2>ध्यान दें</h2>
      <p>त्योहार "उदय तिथि" नियम से (सूर्योदय की तिथि); गणेश चतुर्थी, दशहरा, लक्ष्मी पूजन, महाशिवरात्रि आदि अपने निश्चित समय के नियम से। कुछ वर्षों में छपे पंचांग से एक दिन का अंतर आ सकता है — महत्वपूर्ण कार्य के लिए पंडित जी से सलाह लें।</p>
      <p class="muted">ग्रह स्थिति: astronomy-engine (MIT लाइसेंस)। अयनांश: Swiss Ephemeris की परिभाषा के अनुसार।</p>`,
  };

  const en = {
    name: 'English', digits: 'latin',
    tithi: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami',
      'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Amavasya'],
    nak: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
      'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
      'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
    yoga: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
      'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
      'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
    karana: ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)', 'Shakuni', 'Chatushpada', 'Naga'],
    rashi: ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'],
    month: ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'],
    vaar: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    vaarShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    greg: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    gregShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    samvatsar: ['Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri',
      'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Subhanu', 'Tarana', 'Parthiva', 'Vyaya',
      'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
      'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava',
      'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala',
      'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya'],
    ritu: ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira'],
    ayana: { uttar: 'Uttarayana', dakshin: 'Dakshinayana' },
    paksha: { shukla: 'Shukla', krishna: 'Krishna' },
    pakshaShort: { shukla: 'Sh.', krishna: 'Kr.' },
    planets: { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn', Ra: 'Rahu', Ke: 'Ketu' },
    planetsShort: { Su: 'Su', Mo: 'Mo', Ma: 'Ma', Me: 'Me', Ju: 'Ju', Ve: 'Ve', Sa: 'Sa', Ra: 'Ra', Ke: 'Ke' },
    fest: {
      gudi: 'Gudi Padwa', ramnavami: 'Ram Navami', hanuman: 'Hanuman Jayanti', akshaya: 'Akshaya Tritiya',
      vatpurnima: 'Vat Purnima', ashadhi: 'Ashadhi Ekadashi', gurupurnima: 'Guru Purnima', nagpanchami: 'Nag Panchami',
      rakhi: 'Raksha Bandhan / Narali Purnima', janmashtami: 'Janmashtami', hartalika: 'Hartalika', ganesh: 'Ganesh Chaturthi',
      anant: 'Anant Chaturdashi', ghatasthapana: 'Ghatasthapana (Navratri)', dasara: 'Dussehra (Vijayadashami)',
      kojagiri: 'Kojagiri (Sharad) Purnima', dhanteras: 'Dhanteras', narak: 'Narak Chaturdashi', lakshmi: 'Lakshmi Puja (Diwali)',
      balipratipada: 'Bali Pratipada (Padwa)', bhaubeej: 'Bhaubeej (Bhai Dooj)', kartiki: 'Kartiki Ekadashi',
      tripurari: 'Tripurari Purnima', datta: 'Datta Jayanti', vasant: 'Vasant Panchami', mahashivratri: 'Maha Shivratri',
      holi: 'Holi (Holika Dahan)', gopalkala: 'Gopalkala (Dahi Handi)', ganeshjayanti: 'Ganesh Jayanti', rathasaptami: 'Ratha Saptami', bhishmashtami: 'Bhishma Ashtami', dhulivandan: 'Dhulivandan', rangapanchami: 'Ranga Panchami', chaitragaur: 'Chaitra Gauri', parashuram: 'Parashuram Jayanti', narasimha: 'Narasimha Jayanti', buddhapurnima: 'Buddha Purnima', shanijayanti: 'Shani Jayanti', rishipanchami: 'Rishi Panchami', gauriavahan: 'Gauri Avahan', gauripuja: 'Gauri Puja', gaurivisarjan: 'Gauri Visarjan', tulsivivah: 'Tulsi Vivah begins', champashashthi: 'Champa Shashthi', gitajayanti: 'Gita Jayanti', somavati: 'Somavati Amavasya',  vasubaras: 'Vasubaras', ekadashi: 'Ekadashi', purnima: 'Purnima', amavasya: 'Amavasya',
      sankashti: 'Sankashti Chaturthi', angaraki: 'Angaraki Sankashti', vinayaki: 'Vinayaki Chaturthi', pradosh: 'Pradosh',
      som_pradosh: 'Som Pradosh', shani_pradosh: 'Shani Pradosh', shivratri: 'Masik Shivratri', makar: 'Makar Sankranti',
      sankranti: '{r} Sankranti',
    },
    ui: {
      appTitle: 'Panchang', adhik: 'Adhik', tabMonth: 'Panchang', tabVrat: 'My vrats', tabKundali: 'Kundali', tabInfo: 'About',
      method: 'Method', mLahiri: 'Traditional (Chitrapaksha / Lahiri)', mKP: 'Krishnamurti (KP)', mKPNew: 'Krishnamurti — KP New',
      mShortLahiri: 'Traditional (Lahiri)', mShortKP: 'KP', mShortKPNew: 'KP New',
      place: 'Place', otherPlace: 'Other (latitude/longitude)', lat: 'Latitude', lon: 'Longitude', tz: 'Time zone (hours)', lang: 'Language',
      prevMonth: 'Previous month', nextMonth: 'Next month', today: 'Today', computing: 'Calculating…',
      badPlace: 'Please enter a valid latitude, longitude and time zone.', calcError: 'Calculation error: {e}',
      shaka: 'Shaka {y}', samvatsarName: '{n} samvatsara', dateTa: 'on {d}', upto: 'till {t}', then: ', then ',
      rVaar: 'Weekday', rLunarMonth: 'Lunar month', rShaka: 'Shaka', rTithi: 'Tithi', rNak: 'Nakshatra', rYoga: 'Yoga',
      rKarana: 'Karana', rMoonRashi: 'Moon sign', rSunRashi: 'Sun sign', rSun: 'Sunrise / Sunset',
      rMoon: 'Moonrise / Moonset', rRahu: 'Rahu Kaal', rYama: 'Yamaganda', rGulika: 'Gulika Kaal',
      paksha: '{p} Paksha', rituName: '{r} Ritu', sankrantiAt: '{r} Sankranti {t}',
      dayNote: 'Times for {p}. Tithi etc. run from sunrise to next sunrise. Method: {m}.',
      grahaTitle: 'Planet positions', grahaWhen: 'At', wSunrise: 'Sunrise', w0530: '5:30 am',
      w1200: '12:00 noon', w0000: '12:00 midnight (start of day)', wCustom: 'Other time…', time: 'Time',
      ayanamsa: 'Ayanamsa ({m})', atTime: 'at {t} ({p})', planet: 'Planet', rashi: 'Sign', nakshatra: 'Nakshatra',
      starSub: 'Star / Sub', speed: 'Speed', signLords: 'Sign / Star / Sub', house: 'House',
      changesToday: 'Sign changes today: {x}', entersAt: '{p} enters {r} at {t}',
      retroNote: '(R) = retrograde. Rahu-Ketu always move backwards. Rahu: true node in Traditional, mean node in KP. Speed = degrees per day.',
      retro: 'R', festMonth: 'Festivals / vrats this month',
      kName: 'Name', kDate: 'Birth date', kTime: 'Birth time', kNote: 'Place and method are taken from the choices above.',
      kMake: 'Make kundali', kDefault: 'Kundali', kKP: '{m} (Placidus houses)', kTrad: 'Traditional (Lahiri, sign chart)',
      yearRange: 'Year must be between 1800 and 2200.', lagna: 'Lagna (Ascendant)', janmaRashi: 'Moon sign', janmaNak: 'Birth nakshatra',
      charan: 'pada {n}', yogaKarana: 'Yoga / Karana', fromSunrise: '(from sunrise)', planetsTitle: 'Planets',
      cuspsTitle: 'House cusps', dashaTitle: 'Vimshottari Mahadasha',
      dashaBalance: 'Balance at birth: {p} dasha {y} years {m} months {d} days. Tap a row to see the antardashas.',
      start: 'Start', end: 'End', chartLabel: 'Kundali',
      vChoose: 'Which vrats do I keep', vRemind: 'Reminders', vEve: 'The evening before',
      vMorn: 'On the day, when I wake up', vBreak: 'When to break the fast (Ekadashi parana, Sankashti moonrise)',
      vRepeat: 'Remind again at 9 pm if I do not tap "Got it"', vComing: 'Coming vrats',
      vFestivals: 'Major festivals', vNone: 'Choose at least one vrat above.', vNoneAhead: 'No chosen vrat in the next 90 days.',
      vListNote: 'Times for {p}, {m} method. Ekadashi by the Smarta rule (tithi at sunrise); parana = after Hari Vasara, in the morning.',
      parana: 'Parana: {d}, {a}–{b}', moonrise: 'Moonrise: {t}', choosePlace: 'Choose a place.',
      nWebOnly: 'Notifications and the home-screen widget work only in the Android app. On iPhone use "Add to Calendar" below.',
      nOff: 'Notifications are off.', nAllow: 'Turn on notifications', nOn: '✓ Notifications on. {n} reminders set (next 90 days).',
      nExactWarn: 'Allow "Alarms & reminders" for exact times, otherwise a reminder may come an hour or more late.',
      nTest: 'Test notification (in 5 s)', uTitle: 'New version {v} of the Panchang app is out', uGo: 'Download new app', uLater: 'Later', appVer: 'App version: {v} ({c})', webVer: 'Version: {v} (website)', uHow: 'After the download, open the file → tap "Update / Install". Your vrats and settings stay as they are.', nBatt: 'Open battery setting', nBattWarn: 'This phone may hold back reminders to save battery. Tap "Open battery setting" → Battery → "Unrestricted / No restrictions".', nExact: 'Allow exact time',
      nBattery: 'On some phones (Xiaomi, Vivo, Oppo, Realme) set Settings → Apps → Panchang → Battery → "No restrictions", or reminders come late. Open the app at least once a month.',
      nChannel: 'Vrat reminders', nChannelDesc: 'Reminders for fasts and festivals', nAck: 'Got it',
      nTestTitle: 'Test: Ekadashi tomorrow 🙏', nTestBody: 'Notifications are working.',
      nEveTitle: '{v} tomorrow 🙏', nEveBody: 'Tomorrow, {d}. {x} Get ready.',
      nRepTitle: 'Reminder: {v} tomorrow', nRepBody: 'You did not see the evening reminder, so here it is again. {x}',
      nMornTitle: '{v} today 🙏', nMornBody: 'Fast today — remember before tea and breakfast. {x}',
      nParTitle: 'Time for parana', nParBody: '{v}: break the fast between {a} and {b}.',
      nMoonTitle: 'Moonrise ({t})', nMoonBody: '{v}: see the moon and break the fast.',
      wToday: 'Today', wTomorrow: 'Tomorrow', wStale: 'Data is old — open the app once',
      calTitle: 'iPhone / Calendar', calBtn: '📅 Add to Calendar (one year)', calWorking: 'Calculating… ({i}/14)',
      calNative: 'On Android this app gives the reminders itself. For iPhone, open this app in Safari and use "Add to Calendar".',
      calExplain: 'iPhone: the chosen vrats for the next 12 months, with reminders at the times above, go into the phone\'s Calendar. Calendar reminds you even when this app is closed. When the file opens, tap "Add All".',
      calRedo: 'If you change vrats, times, language or place, add again.',
      calDone: '✓ File with {n} vrats ready. Open it and tap "Add All".', calUntil: '✓ Vrats added to Calendar until {d}.',
      calEnding: 'Your Calendar vrats end on {d} — add next year\'s.', calError: 'Error making the file: {e}',
      calName: 'Panchang vrats', calDesc: 'Times for {p}, {m} method.', calEve: '🔔 {v} tomorrow 🙏', calEveDesc: 'Fast tomorrow. {x} Get ready.',
      calMorn: '🔔 {v} today — fast 🙏', calMornDesc: 'Remember before tea and breakfast. {x}', calPar: '{v} — parana',
      calParDesc: 'Break the fast in this time (after Hari Vasara, in the morning).', calParAlert: 'Time for parana: {v}',
      calMoon: 'Moonrise — {v}', calMoonDesc: 'See the moon and break the fast.', calMoonAlert: 'Moonrise: {v}',
      calRenew: '🔔 Panchang: add next year\'s vrats', calRenewAlert: 'Panchang: add next year\'s vrats to Calendar 🙏',
      calRenewDesc: 'These vrats run only until {d}. Open the Panchang app → My vrats → tap "Add to Calendar".',
    },
    info: `<h2>What this app does</h2>
      <p>The panchang of any month of any year (1800 to 2200 CE) and anyone's kundali, by the sunrise at your place. All calculation happens on the phone; after the first visit no internet is needed.</p>
      <h2>Methods</h2>
      <p><b>Traditional (Chitrapaksha / Lahiri)</b> — the ayanamsa most printed panchangs use. The kundali is a sign chart (the Lagna's sign is the 1st house).</p>
      <p><b>Krishnamurti (KP)</b> — KP ayanamsa, Placidus houses, and the sign lord, star lord and sub lord of every planet and house.</p>
      <p><b>KP New</b> — like KP, with an ayanamsa about 72 arc-seconds larger.</p>
      <p>Tithi and karana are the same in every method. Nakshatra, yoga and sign times shift by a few minutes.</p>
      <h2>Glossary</h2><dl>
      <dt>Tithi</dt><dd>Lunar day: one for every 12° the Moon moves ahead of the Sun. 30 in a month.</dd>
      <dt>Nakshatra</dt><dd>Which of the 27 parts of the sky the Moon is in.</dd>
      <dt>Yoga</dt><dd>Sun + Moon longitude, in 27 parts.</dd>
      <dt>Karana</dt><dd>Half a tithi.</dd>
      <dt>Ayanamsa</dt><dd>Difference between the Western and Indian zodiacs (about 24° now).</dd>
      <dt>Lagna</dt><dd>The sign rising in the east at the moment of birth.</dd>
      <dt>Sub lord</dt><dd>In KP each nakshatra has 9 unequal parts; the lord of that part.</dd>
      <dt>Parana</dt><dd>The set time to break a fast.</dd>
      <dt>Rahu Kaal</dt><dd>One eighth of the daytime, avoided for new work.</dd>
      <dt>Adhik masa</dt><dd>An extra lunar month in which the Sun does not change sign.</dd>
      </dl>
      <h2>Please note</h2>
      <p>Festivals follow the "udaya tithi" rule (tithi at sunrise); Ganesh Chaturthi, Dussehra, Lakshmi Puja, Maha Shivratri etc. follow their own time-of-day rules. In some years a printed panchang may differ by a day — ask a priest for important events.</p>
      <p class="muted">Planet positions: astronomy-engine (MIT licence). Ayanamsa: as defined by Swiss Ephemeris.</p>`,
  };

  const DICT = { mr, hi, en };
  window.LANGS = [['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']];
  let lang = 'mr';
  try { const v = JSON.parse(localStorage.getItem('panchang.lang')); if (DICT[v]) lang = v; } catch (e) { /* none */ }

  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  window.I18N = {
    get lang() { return lang; },
    set(l) { if (DICT[l]) { lang = l; try { localStorage.setItem('panchang.lang', JSON.stringify(l)); } catch (e) { /* private */ } } },
    L: () => DICT[lang],
    t: (key, vars) => fill(DICT[lang].ui[key] !== undefined ? DICT[lang].ui[key] : (mr.ui[key] || key), vars),
    // digits in the language's own script
    num: (x) => (DICT[lang].digits === 'deva' ? String(x).replace(/[0-9]/g, (c) => '०१२३४५६७८९'[c]) : String(x)),
    tithiName: (n) => DICT[lang].tithi[n === 30 ? 15 : (n - 1) % 15], // n = 1..30
    karanaName: (k) => DICT[lang].karana[k === 0 ? 0 : k >= 57 ? k - 49 : ((k - 1) % 7) + 1], // k = 0..59
    // 12-hour clock: "सकाळी ०७:०४" / "सुबह ०७:०४" / "07:04 AM"
    clock: (h, mi) => {
      const d = DICT[lang], p = (n) => String(n).padStart(2, '0');
      const hhmm = window.I18N.num(`${p(h % 12 || 12)}:${p(mi)}`);
      if (!d.dayparts) return `${hhmm} ${h < 12 ? 'AM' : 'PM'}`;
      let word = d.dayparts[0][1];
      for (const [from, w] of d.dayparts) if (h >= from) word = w;
      return `${word} ${hhmm}`;
    },
    festName: (key) => {
      const f = DICT[lang].fest;
      if (key.startsWith('sankranti:')) return fill(f.sankranti, { r: DICT[lang].rashi[+key.split(':')[1]] });
      return f[key] || key;
    },
  };
})();
