/* Panchang engine: daily panchang for any date and place, month by month.
 * Works in the browser (global `PANCHANG`) and in Node (module.exports).
 * Needs astronomy-engine and kp-engine.js (for the ayanamsa).
 *
 * Methods ("paddhati"):
 *   'lahiri' - traditional Indian panchang (Chitrapaksha / Lahiri ayanamsa)
 *   'kp'     - Krishnamurti Paddhati (KP ayanamsa)
 * Tithi and karana do not depend on the ayanamsa (they use Moon minus Sun),
 * so both methods give the same tithi; nakshatra, yoga and rashi times differ
 * by a few minutes.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('astronomy-engine'), require('./kp-engine.js'));
  } else {
    root.PANCHANG = factory(root.Astronomy, root.KP);
  }
})(typeof self !== 'undefined' ? self : this, function (A, KP) {
  'use strict';

  const norm = (x) => ((x % 360) + 360) % 360;
  const HOUR = 3600000, DAY = 86400000;

  const TITHI = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
    'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पौर्णिमा'];
  const tithiName = (t) => (t === 30 ? 'अमावास्या' : TITHI[(t - 1) % 15]); // t = 1..30
  const NAKSHATRA = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसू',
    'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती',
    'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूळ', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा',
    'शततारका', 'पूर्वा भाद्रपदा', 'उत्तरा भाद्रपदा', 'रेवती'];
  const YOGA = ['विष्कंभ', 'प्रीती', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगंड', 'सुकर्मा', 'धृती',
    'शूल', 'गंड', 'वृद्धी', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धी', 'व्यतीपात', 'वरीयान',
    'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐंद्र', 'वैधृती'];
  const KARANA = ['किंस्तुघ्न', 'बव', 'बालव', 'कौलव', 'तैतिल', 'गरज', 'वणिज', 'विष्टी (भद्रा)',
    'शकुनी', 'चतुष्पाद', 'नाग'];
  const karanaName = (k) => KARANA[k === 0 ? 0 : k >= 57 ? k - 49 : ((k - 1) % 7) + 1]; // k = 0..59
  const RASHI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु',
    'मकर', 'कुंभ', 'मीन'];
  const MONTH = ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक',
    'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'];
  const RITU = ['वसंत', 'ग्रीष्म', 'वर्षा', 'शरद', 'हेमंत', 'शिशिर'];
  const VAAR = ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const SAMVATSAR = ['प्रभव', 'विभव', 'शुक्ल', 'प्रमोद', 'प्रजापती', 'अंगिरा', 'श्रीमुख', 'भाव',
    'युवा', 'धाता', 'ईश्वर', 'बहुधान्य', 'प्रमाथी', 'विक्रम', 'वृष', 'चित्रभानू', 'सुभानू', 'तारण',
    'पार्थिव', 'व्यय', 'सर्वजित', 'सर्वधारी', 'विरोधी', 'विकृती', 'खर', 'नंदन', 'विजय', 'जय',
    'मन्मथ', 'दुर्मुख', 'हेमलंबी', 'विलंबी', 'विकारी', 'शार्वरी', 'प्लव', 'शुभकृत', 'शोभकृत',
    'क्रोधी', 'विश्वावसू', 'पराभव', 'प्लवंग', 'कीलक', 'सौम्य', 'साधारण', 'विरोधकृत', 'परिधावी',
    'प्रमादी', 'आनंद', 'राक्षस', 'नल', 'पिंगल', 'कालयुक्त', 'सिद्धार्थी', 'रौद्र', 'दुर्मती',
    'दुंदुभी', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधन', 'अक्षय'];
  // Rahu kaal: which eighth of the daytime, by weekday (Sun..Sat), 1-based
  const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
  const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
  const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

  // ---- Sidereal Sun and Moon ---------------------------------------------
  function sunMoon(date, mode) {
    const time = A.MakeTime(date);
    const ay = KP.ayanamsa(time.tt + 2451545.0, mode) + KP.nutationAndObliquity(time).dpsi;
    return { sun: norm(A.SunPosition(time).elon - ay), moon: norm(A.EclipticGeoMoon(time).lon - ay) };
  }

  // Angle-type elements: value (deg) and span (deg) of one unit
  const ELEMENTS = {
    tithi: { span: 12, val: (p) => norm(p.moon - p.sun) },
    karana: { span: 6, val: (p) => norm(p.moon - p.sun) },
    nak: { span: 360 / 27, val: (p) => p.moon },
    yoga: { span: 360 / 27, val: (p) => norm(p.sun + p.moon) },
    rashi: { span: 30, val: (p) => p.moon },
    sunRashi: { span: 30, val: (p) => p.sun },
  };

  // index of the element at `date`
  function indexAt(el, date, mode) {
    const e = ELEMENTS[el];
    return Math.floor(e.val(sunMoon(date, mode)) / e.span + 1e-12) % Math.round(360 / e.span);
  }

  // time when the element that is running at `date` ends (Newton on the angle)
  function endOf(el, date, mode) {
    const e = ELEMENTS[el];
    const v0 = e.val(sunMoon(date, mode));
    const target = (Math.floor(v0 / e.span) + 1) * e.span;
    let t = date.getTime();
    for (let i = 0; i < 12; i++) {
      const v = e.val(sunMoon(new Date(t), mode));
      const diff = ((target - v + 540) % 360) - 180;
      if (Math.abs(diff) < 1e-6) break;
      const v2 = e.val(sunMoon(new Date(t + HOUR), mode));
      const rate = (((v2 - v + 540) % 360) - 180) / HOUR; // deg per ms
      t += diff / rate;
    }
    return new Date(t);
  }

  // all elements running between t0 and t1: [{ idx, end }] (last one ends after t1)
  function spans(el, t0, t1, mode) {
    const n = Math.round(360 / ELEMENTS[el].span);
    const out = [];
    let t = t0;
    for (let guard = 0; guard < 8; guard++) {
      const idx = indexAt(el, new Date(t.getTime() + 1000), mode); // a second in, past the boundary
      const end = endOf(el, new Date(t.getTime() + 1000), mode);
      out.push({ idx: idx % n, end });
      if (end >= t1) break;
      t = end;
    }
    return out;
  }

  // ---- Rise / set ---------------------------------------------------------
  function riseSet(body, obs, dir, from, days) {
    try {
      const r = A.SearchRiseSet(body, obs, dir, from, days);
      return r ? r.date : null;
    } catch (e) { return null; }
  }

  // ---- Lunar month (amanta, as in Maharashtra) ---------------------------
  // new moon number k (k = 0: 6 Jan 2000), cached
  const SYN = 29.530588853 * DAY, NM0 = Date.UTC(2000, 0, 6, 18, 14);
  const nmCache = new Map();
  function newMoon(k) {
    if (!nmCache.has(k)) nmCache.set(k, A.SearchMoonPhase(0, new Date(NM0 + k * SYN - 3 * DAY), 6).date);
    return nmCache.get(k);
  }
  // number of the last new moon at or before date
  function lunation(date) {
    let k = Math.floor((date.getTime() - NM0) / SYN);
    while (newMoon(k + 1) <= date) k++;
    while (newMoon(k) > date) k--;
    return k;
  }
  const sunSignCache = new Map();
  function sunSignAtNewMoon(k, mode) {
    const key = k + mode;
    if (!sunSignCache.has(key)) sunSignCache.set(key, Math.floor(sunMoon(newMoon(k), mode).sun / 30));
    return sunSignCache.get(key);
  }

  // Month name: the Sun's rashi at the new moon that starts the month, + 1
  // (Sun in Meena -> Chaitra). No sankranti during the month -> Adhik.
  function lunarMonth(date, mode) {
    const k = lunation(date);
    const r0 = sunSignAtNewMoon(k, mode), r1 = sunSignAtNewMoon(k + 1, mode);
    return { idx: (r0 + 1) % 12, adhik: r0 === r1, start: newMoon(k), end: newMoon(k + 1) };
  }

  // ---- One day -----------------------------------------------------------
  // y, m, d: civil date at the place; place: { lat, lon, tz }
  function day(y, m, d, place, mode) {
    const { lat, lon, tz } = place;
    const obs = new A.Observer(lat, lon, 0);
    const midnight = new Date(Date.UTC(y, m - 1, d) - tz * HOUR);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const sunrise = riseSet(A.Body.Sun, obs, +1, midnight, 1) || new Date(midnight.getTime() + 6 * HOUR);
    const sunset = riseSet(A.Body.Sun, obs, -1, sunrise, 1) || new Date(midnight.getTime() + 18 * HOUR);
    const nextMidnight = new Date(midnight.getTime() + DAY);
    const nextSunrise = riseSet(A.Body.Sun, obs, +1, nextMidnight, 1) || new Date(sunrise.getTime() + DAY);
    let moonrise = riseSet(A.Body.Moon, obs, +1, midnight, 1);
    if (moonrise && moonrise >= nextMidnight) moonrise = null;
    let moonset = riseSet(A.Body.Moon, obs, -1, midnight, 1);
    if (moonset && moonset >= nextMidnight) moonset = null;

    const p = sunMoon(sunrise, mode);
    const out = {
      y, m, d, weekday, vaar: VAAR[weekday], sunrise, sunset, nextSunrise, moonrise, moonset,
      tithi: spans('tithi', sunrise, nextSunrise, mode).map((s) => ({ n: s.idx + 1, name: tithiName(s.idx + 1), end: s.end })),
      nak: spans('nak', sunrise, nextSunrise, mode).map((s) => ({ n: s.idx, name: NAKSHATRA[s.idx], end: s.end })),
      yoga: spans('yoga', sunrise, nextSunrise, mode).map((s) => ({ n: s.idx, name: YOGA[s.idx], end: s.end })),
      karana: spans('karana', sunrise, nextSunrise, mode).map((s) => ({ n: s.idx, name: karanaName(s.idx), end: s.end })),
      moonRashi: spans('rashi', sunrise, nextSunrise, mode).map((s) => ({ n: s.idx, name: RASHI[s.idx], end: s.end })),
      sunRashi: { n: Math.floor(p.sun / 30), name: RASHI[Math.floor(p.sun / 30)] },
    };
    // Sankranti: the Sun enters a new rashi during this civil day
    const sr0 = Math.floor(sunMoon(midnight, mode).sun / 30);
    const sr1 = Math.floor(sunMoon(nextMidnight, mode).sun / 30);
    if (sr0 !== sr1) out.sankranti = { rashi: sr1, name: RASHI[sr1], time: endOf('sunRashi', midnight, mode) };

    // paksha and tithi number at sunrise (udaya tithi)
    const t = out.tithi[0].n;
    out.paksha = t <= 15 ? 'shukla' : 'krishna';
    out.tithiShort = (t <= 15 ? 'शु.' : 'कृ.') + ' ' + toDeva(t === 15 ? 15 : t === 30 ? 30 : ((t - 1) % 15) + 1);

    const lm = lunarMonth(sunrise, mode);
    out.month = { idx: lm.idx, adhik: lm.adhik, name: (lm.adhik ? 'अधिक ' : '') + MONTH[lm.idx] };
    out.ritu = Math.floor(lm.idx / 2);
    out.ayana = (out.sunRashi.n >= 9 || out.sunRashi.n <= 2) ? 'uttar' : 'dakshin';
    // Shaka year starts at (nija) Chaitra shukla pratipada
    const before = (m <= 4 && lm.idx >= 8) || (lm.idx === 0 && lm.adhik);
    out.shaka = y - (before ? 79 : 78);
    out.samvatsar = (out.shaka + 11) % 60;

    // Rahu kaal etc: eighths of the daytime
    const part = (sunset - sunrise) / 8;
    const seg = (k) => ({ start: new Date(sunrise.getTime() + (k - 1) * part), end: new Date(sunrise.getTime() + k * part) });
    out.rahu = seg(RAHU_PART[weekday]);
    out.yamaganda = seg(YAMA_PART[weekday]);
    out.gulika = seg(GULIKA_PART[weekday]);
    // tithi and month at the moments festivals are judged by
    const dayLen = sunset - sunrise, night = nextSunrise - sunset;
    const moments = {
      madhyahna: sunrise.getTime() + dayLen / 2, aparahna: sunrise.getTime() + dayLen * 0.7,
      pradosh: sunset.getTime() + 48 * 60000, nishita: sunset.getTime() + night / 2,
    };
    out.at = {};
    for (const k in moments) {
      const dt = new Date(moments[k]);
      const lmk = lunarMonth(dt, mode);
      out.at[k] = { t: indexAt('tithi', dt, mode) + 1, idx: lmk.idx, adhik: lmk.adhik };
    }
    out.nishitaNak = indexAt('nak', new Date(moments.nishita), mode); // Rohini = 3, for Gokulashtami
    if (out.tithi.length > 1) {
      const lmk = lunarMonth(new Date(out.tithi[0].end.getTime() + 60000), mode);
      out.kshayaMonth = { idx: lmk.idx, adhik: lmk.adhik };
    }
    // which tithis touch the pradosh window (sunset + 2h24m) and the morning (sunrise to midday)
    const touching = (w0, w1) => out.tithi.filter((x, i) => {
      const start = i === 0 ? -Infinity : out.tithi[i - 1].end.getTime();
      return start < w1 && x.end.getTime() > w0;
    }).map((x) => x.n);
    out.win = {
      pradosh: touching(sunset.getTime(), sunset.getTime() + 144 * 60000),
      morning: touching(sunrise.getTime(), sunrise.getTime() + dayLen / 2),
    };
    out.sunriseTithiLen = out.tithi[0].end - sunrise; // ms the sunrise tithi lasts after sunrise
    // tithi at moonrise (for Sankashti)
    if (moonrise) out.moonriseTithi = indexAt('tithi', moonrise, mode) + 1;
    return out;
  }

  // ---- Festivals (udaya tithi rule; a few use another time of day) -------
  // [month idx, tithi 1..30, name, time of day the tithi must hold]
  // sunrise = udaya tithi; madhyahna = midday; aparahna = afternoon;
  // pradosh = evening after sunset; nishita = midnight
  const FEST = [
    [0, 1, 'gudi'], [0, 9, 'ramnavami', 'madhyahna'], [0, 15, 'hanuman'],
    [1, 3, 'akshaya'], [2, 15, 'vatpurnima', 'madhyahna'], [3, 11, 'ashadhi'],
    [3, 15, 'gurupurnima'], [4, 5, 'nagpanchami'], [4, 15, 'rakhi'],
    [4, 23, 'janmashtami'], [5, 3, 'hartalika'], [5, 4, 'ganesh', 'madhyahna'],
    [5, 14, 'anant'], [6, 1, 'ghatasthapana'], [6, 10, 'dasara', 'aparahna'],
    [6, 15, 'kojagiri', 'nishita'], [6, 27, 'vasubaras', 'pradosh'], [6, 28, 'dhanteras', 'pradosh'], [6, 29, 'narak'],
    [6, 30, 'lakshmi', 'pradosh'], [7, 1, 'balipratipada'], [7, 2, 'bhaubeej'],
    [7, 11, 'kartiki'], [7, 15, 'tripurari'], [8, 15, 'datta', 'pradosh'],
    [10, 5, 'vasant'], [10, 29, 'mahashivratri', 'nishita'], [11, 15, 'holi', 'pradosh'],
    [10, 4, 'ganeshjayanti', 'madhyahna'], [10, 7, 'rathasaptami'], [10, 8, 'bhishmashtami', 'madhyahna'],
    [11, 20, 'rangapanchami'], [0, 3, 'chaitragaur'], [1, 3, 'parashuram', 'pradosh'], [1, 14, 'narasimha'],
    [1, 15, 'buddhapurnima'], [1, 30, 'shanijayanti'], [5, 5, 'rishipanchami', 'madhyahna'], [7, 12, 'tulsivivah'],
    [8, 6, 'champashashthi'],
  ];
  // Gauri (Mahalakshmi) in Bhadrapad Shukla: avahan on Anuradha, puja on Jyeshtha, visarjan on Mula
  // (the nakshatra at sunrise; if it touches no sunrise, the day it begins)
  const GAURI = [[16, 'gauriavahan'], [17, 'gauripuja'], [18, 'gaurivisarjan']];

  // Rules that need more than "tithi at one moment" (Dharmasindhu, as followed by Date Panchang)
  const inMonth = (x, mi) => x && x.month.idx === mi && !x.month.adhik;
  const SPECIAL = {
    // Lakshmi Pujan, Ashwin Amavasya: the day Amavasya touches pradosh (after sunset).
    // If it touches pradosh on both days, the second day. If only the first day, but on the
    // second day Amavasya lasts more than 3.5 prahar (7/8 of daytime) after sunrise, the second day.
    lakshmi(days, i) {
      const pv = (x) => x && x.win.pradosh.includes(30);
      const long = (x) => x && x.tithi[0].n === 30 && x.sunriseTithiLen >= 3.5 * (x.sunset - x.sunrise) / 4;
      const dd = days[i], prev = days[i - 1], next = days[i + 1], prev2 = days[i - 2];
      const firstPv = (k) => pv(days[k]) && !pv(days[k - 1]);
      if (inMonth(dd, 6) && firstPv(i)) return !(next && (pv(next) || long(next)));
      if (prev && inMonth(prev, 6) && pv(prev) && !pv(prev2)) return pv(dd) || long(dd);
      // Amavasya in pradosh on neither day (e.g. 2037): the day it is at sunrise
      const near = [days[i - 2], prev, dd, next, days[i + 2]];
      return !near.some((x) => x && inMonth(x, 6) && pv(x)) && inMonth(dd, 6) && dd.tithi[0].n === 30 && !(prev && prev.tithi[0].n === 30);
    },
    // Gokulashtami, Shravan Krishna Ashtami: the day Ashtami is at midnight (nishita). If the next
    // day has Ashtami at sunrise and Rohini at midnight (Jayanti yoga) while the first does not, the
    // next day. If Ashtami is at midnight on no day, the day it is at sunrise.
    janmashtami(days, i) {
      const nA = (x) => x && x.at.nishita.t === 23 && x.at.nishita.idx === 4 && !x.at.nishita.adhik;
      const jayanti = (x) => x && x.tithi[0].n === 23 && inMonth(x, 4) && x.nishitaNak === 3;
      const dd = days[i], prev = days[i - 1], next = days[i + 1];
      const firstNA = (k) => nA(days[k]) && !nA(days[k - 1]);
      if (firstNA(i)) return !(jayanti(next) && days[i].nishitaNak !== 3);
      if (firstNA(i - 1)) return jayanti(dd) && prev.nishitaNak !== 3;
      // no midnight Ashtami around: sunrise Ashtami
      const near = [days[i - 2], prev, dd, next, days[i + 2]];
      return !near.some(nA) && dd.tithi[0].n === 23 && inMonth(dd, 4) && !(prev && prev.tithi[0].n === 23);
    },
    // Narasimha Jayanti, Vaishakh Shukla 14: Chaturdashi in the evening (sayahna);
    // if in the evening on both days, the second day.
    narasimha(days, i) {
      const ev = (x) => x && x.at.pradosh.t === 14 && x.at.pradosh.idx === 1 && !x.at.pradosh.adhik;
      const dd = days[i], prev = days[i - 1], next = days[i + 1];
      if (ev(dd)) return !ev(next);
      return !ev(prev) && !ev(next) && dd.tithi[0].n === 14 && inMonth(dd, 1) && !(prev && prev.tithi[0].n === 14);
    },
    // Akshaya Tritiya, Vaishakh Shukla 3: the day Tritiya is in the morning (sunrise to midday).
    // On both days: the second only if Tritiya lasts 3 muhurta (2h24m) or more after its sunrise.
    akshaya(days, i) {
      const am = (x) => x && inMonth(x, 1) && x.win.morning.includes(3);
      const strong = (x) => x && x.tithi[0].n === 3 && x.sunriseTithiLen >= 144 * 60000;
      const dd = days[i], prev = days[i - 1], next = days[i + 1];
      if (am(dd) && !am(prev)) return !(am(next) && strong(next));
      if (am(prev) && !am(days[i - 2]) && am(dd)) return strong(dd);
      return false;
    },
  };

  // Ekadashi (Smarta, as in Date/Drik panchangs): the fast must be followed by a parana in Dwadashi.
  //  - Ekadashi at two sunrises: fast on the second day if Dwadashi is at the next sunrise, else the first.
  //  - Ekadashi at one sunrise: that day if Dwadashi is at the next sunrise, else the day before
  //    (the day Ekadashi began), so the parana still falls in Dwadashi.
  //  - Ekadashi at no sunrise (kshaya): the day it begins.
  function ekadashiDays(days) {
    const chosen = new Map(); // index -> ekadashi tithi (11 or 26)
    const atRise = (x, n) => x && x.tithi[0].n === n;
    days.forEach((dd, i) => {
      for (const E of [11, 26]) {
        if (atRise(dd, E) && !atRise(days[i - 1], E)) {
          if (atRise(days[i + 1], E)) chosen.set(atRise(days[i + 2], E + 1) ? i + 1 : i, E);
          else chosen.set(atRise(days[i + 1], E + 1) ? i : i - 1, E);
        } else if (!atRise(dd, E) && dd.tithi.some((x, k) => k > 0 && x.n === E && x.end < dd.nextSunrise)) {
          chosen.set(i, E); // kshaya
        }
      }
    });
    return chosen;
  }

  function festivals(days) {
    const ek = ekadashiDays(days);
    days.forEach((dd, i) => {
      const prev = days[i - 1], next = days[i + 1];
      const list = [];
      const add = (x) => { if (!list.includes(x)) list.push(x); };
      const vr = new Set(); // vrat keys for reminders
      // sunrise rule: the tithi at sunrise, plus a kshaya tithi that never sees a sunrise
      // (it is kept on the day it starts, with the month running at its start)
      const ts = [{ t: dd.tithi[0].n, mon: dd.month }];
      if (dd.tithi.length > 1 && dd.tithi[1].end < dd.nextSunrise) ts.push({ t: dd.tithi[1].n, mon: dd.kshayaMonth });
      const repeat = prev && prev.tithi[0].n === dd.tithi[0].n; // vriddhi: second sunrise of the same tithi
      for (const { t, mon } of ts) {
        if (repeat && t === dd.tithi[0].n) continue;
        if (t === 15) vr.add('purnima');
        if (t === 30) vr.add('amavasya');
        // a named festival on this tithi (by any rule) replaces the plain name
        if (t === 11 || t === 26) continue; // Ekadashi has its own rule below
        const named = !mon.adhik && FEST.some(([mi, ti]) => mi === mon.idx && ti === t);
        if (!mon.adhik) {
          for (const [mi, ti, name, rule] of FEST) if (!rule && !SPECIAL[name] && mi === mon.idx && ti === t) { add(name); vr.add('festival'); }
        }
        if (!named && t === 15) add('purnima');
        if (!named && t === 30) add('amavasya');
      }
      // other times of day: the first day whose chosen moment falls in the tithi
      // If in some year the tithi is never running at that moment (it begins after it one
      // day and ends before it the next), fall back to the sunrise tithi.
      if (ek.has(i)) {
        vr.add('ekadashi');
        const E = ek.get(i), mon = dd.month;
        add(!mon.adhik && E === 11 && mon.idx === 3 ? 'ashadhi' : !mon.adhik && E === 11 && mon.idx === 7 ? 'kartiki' : 'ekadashi');
        if (!mon.adhik && E === 11 && mon.idx === 8) add('gitajayanti'); // Mokshada Ekadashi
      }
      if (inMonth(dd, 5) && dd.tithi[0].n <= 15) {
        for (const [nk, name] of GAURI) {
          const atRise = dd.nak[0].n === nk && !(prev && prev.nak[0].n === nk); // first sunrise only
          const kshaya = dd.nak.some((x, k) => k > 0 && x.n === nk && x.end < dd.nextSunrise);
          if (atRise || kshaya) add(name);
        }
      }
      if (dd.tithi[0].n === 30 && dd.weekday === 1 && !repeat) add('somavati');
      const udaya = (ti, mi) => ts.some((x) => x.t === ti && (mi === undefined || (x.mon.idx === mi && !x.mon.adhik))) &&
        !(repeat && dd.tithi[0].n === ti && ts.length === 1);
      for (const [mi, ti, name, rule] of FEST) {
        if (!rule || SPECIAL[name]) continue;
        const ok = (x) => x && x.at[rule].t === ti && x.at[rule].idx === mi && !x.at[rule].adhik;
        if ((ok(dd) && !ok(prev)) || (!ok(prev) && !ok(dd) && !ok(next) && udaya(ti, mi))) { add(name); vr.add('festival'); }
      }
      for (const name in SPECIAL) if (SPECIAL[name](days, i)) { add(name); vr.add('festival'); }
      // monthly vrats judged at another time of day: first day the moment falls in the tithi
      const hit = (x, rule, tset) => x && tset.includes(x.at[rule].t);
      const first = (rule, tset) => (hit(dd, rule, tset) && !hit(prev, rule, tset)) ||
        (!hit(prev, rule, tset) && !hit(dd, rule, tset) && !hit(next, rule, tset) && tset.some((tt) => udaya(tt)));
      if (first('madhyahna', [4])) { vr.add('vinayaki'); if (!list.includes('ganesh')) add('vinayaki'); }
      if (first('pradosh', [13, 28])) { vr.add('pradosh'); add(dd.weekday === 1 ? 'som_pradosh' : dd.weekday === 6 ? 'shani_pradosh' : 'pradosh'); }
      if (first('nishita', [29])) { vr.add('shivratri'); if (!list.includes('mahashivratri')) add('shivratri'); }
      const mr19 = (x) => x && x.moonriseTithi === 19;
      if ((mr19(dd) && !mr19(prev)) || (!mr19(prev) && !mr19(dd) && !mr19(next) && udaya(19))) {
        add(dd.weekday === 2 ? 'angaraki' : 'sankashti');
        vr.add('sankashti');
      }
      // Sankranti is kept on the day it happens; if the Sun changes sign after sunset,
      // its punya kaal and the festival move to the next day (e.g. Makar Sankranti 2027: 14 Jan 9:10 pm -> 15 Jan)
      const sk = dd.sankranti && dd.sankranti.time <= dd.sunset ? dd.sankranti
        : (prev && prev.sankranti && prev.sankranti.time > prev.sunset ? prev.sankranti : null);
      if (sk) add(sk.rashi === 9 ? 'makar' : 'sankranti:' + sk.rashi);
      if (sk && sk.rashi === 9) vr.add('festival');
      dd.festivals = list;
      dd.vrats = Array.from(vr);
    });
    // the day after: Gopalkala (Dahi Handi) after Gokulashtami, Dhulivandan after Holi
    days.forEach((dd, i) => {
      const p = days[i - 1];
      if (p && p.festivals.includes('janmashtami')) dd.festivals.push('gopalkala');
      if (p && p.festivals.includes('holi')) dd.festivals.push('dhulivandan');
    });
    return days;
  }

  // ---- Ekadashi parana (breaking the fast) --------------------------------
  // On the next day, after sunrise and after Hari Vasara (first quarter of
  // Dvadashi); preferably in Pratahkal (first fifth of the day), else after Madhyahna.
  function parana(dEk, dNext, mode) {
    const ek = dEk.tithi.find((x) => x.n === 11 || x.n === 26) ||
      dNext.tithi.find((x) => x.n === 11 || x.n === 26);
    if (!ek) return null;
    let ekEnd = ek.end;
    if (dNext.tithi[0].n === ek.n) ekEnd = dNext.tithi[0].end; // ekadashi also at next sunrise
    const dvEnd = endOf('tithi', new Date(ekEnd.getTime() + 60000), mode);
    const hvEnd = new Date(ekEnd.getTime() + (dvEnd - ekEnd) / 4);
    const sr = dNext.sunrise.getTime(), len = dNext.sunset - dNext.sunrise;
    const pratahEnd = sr + len / 5;
    let start = Math.max(sr, hvEnd.getTime()), end;
    if (start < pratahEnd) {
      end = dvEnd.getTime() > start && dvEnd.getTime() < pratahEnd ? dvEnd.getTime() : pratahEnd;
    } else {
      start = Math.max(start, sr + (3 * len) / 5);
      end = Math.min(dNext.sunset.getTime(), dvEnd.getTime() > start ? dvEnd.getTime() : dNext.sunset.getTime());
    }
    return { start: new Date(start), end: new Date(end), hariVasaraEnd: hvEnd, dvadashiEnd: dvEnd };
  }

  // ---- Days from a date for n days (with festivals and vrats) ------------
  function range(y, m, d, n, place, mode) {
    const out = [];
    let cy = y, cm = m;
    while (out.length < n + d + 1) {
      out.push(...month(cy, cm, place, mode));
      cm++; if (cm > 12) { cm = 1; cy++; }
    }
    return out.slice(d - 1, d - 1 + n + 1); // one extra day, for parana
  }

  // ---- A whole month -----------------------------------------------------
  function month(y, m, place, mode) {
    const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const days = [];
    // day before the 1st, so repeats and sankashti at the month edge are known
    const pd = new Date(Date.UTC(y, m - 1, 0)), pd2 = new Date(Date.UTC(y, m - 1, -1));
    const prev = day(pd.getUTCFullYear(), pd.getUTCMonth() + 1, pd.getUTCDate(), place, mode);
    const prev2 = day(pd2.getUTCFullYear(), pd2.getUTCMonth() + 1, pd2.getUTCDate(), place, mode);
    const all = [prev2, prev];
    for (let d = 1; d <= n; d++) all.push(day(y, m, d, place, mode));
    for (const k of [1, 2]) {
      const nd = new Date(Date.UTC(y, m - 1, n + k));
      all.push(day(nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate(), place, mode));
    }
    festivals(all);
    return all.slice(2, -2);
  }

  const DEVA = '०१२३४५६७८९';
  function toDeva(x) { return String(x).replace(/[0-9]/g, (c) => DEVA[c]); }

  return { day, month, range, parana, sunMoon, lunarMonth, indexAt, endOf, toDeva, tithiName,
    TITHI, NAKSHATRA, YOGA, KARANA, RASHI, MONTH, VAAR, SAMVATSAR, RITU };
});
