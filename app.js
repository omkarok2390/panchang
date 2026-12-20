/* Panchang app UI: month calendar, day details, kundali. */
(function () {
  'use strict';
  const P = window.PANCHANG, K = window.KP;
  const $ = (id) => document.getElementById(id);
  const D = P.toDeva;
  const MONTHS_EN = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट',
    'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
  const WD_SHORT = ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const PL = { Su: 'रवि', Mo: 'चंद्र', Ma: 'मंगळ', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहू', Ke: 'केतू' };
  const PL_SHORT = { Su: 'र', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- saved settings (per device; the app works without them) ----------
  const store = {
    get(k, def) { try { const v = localStorage.getItem('panchang.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('panchang.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  // ---------- place and method ----------
  const citySel = $('city');
  window.CITIES.forEach((c, i) => citySel.add(new Option(c[0], String(i))));
  citySel.add(new Option('इतर (अक्षांश/रेखांश)', 'custom'));
  citySel.value = store.get('city', '0');
  $('method').value = store.get('method', 'lahiri');
  const cust = store.get('custom', { lat: 18.5204, lon: 73.8567, tz: 5.5 });
  $('lat').value = cust.lat; $('lon').value = cust.lon; $('tz').value = cust.tz;

  function place() {
    if (citySel.value === 'custom') {
      const lat = parseFloat($('lat').value), lon = parseFloat($('lon').value), tz = parseFloat($('tz').value);
      if ([lat, lon, tz].some(isNaN) || Math.abs(lat) > 66 || Math.abs(lon) > 180 || Math.abs(tz) > 14) return null;
      return { lat, lon, tz, name: `${lat.toFixed(2)}, ${lon.toFixed(2)}` };
    }
    const c = window.CITIES[+citySel.value] || window.CITIES[0];
    return { lat: c[3], lon: c[4], tz: 5.5, name: c[0] };
  }
  const method = () => $('method').value;
  const isKPm = () => method() !== 'lahiri';  // kp and kpnew both use the KP system
  const METHOD_NAME = { lahiri: 'पारंपरिक (लाहिरी)', kp: 'KP', kpnew: 'KP-नवीन' };
  const methodName = () => METHOD_NAME[method()] || 'KP';
  function syncCustom() { $('custom').hidden = citySel.value !== 'custom'; }
  syncCustom();

  function onSettings() {
    syncCustom();
    store.set('city', citySel.value); store.set('method', method());
    if (citySel.value === 'custom') store.set('custom', { lat: $('lat').value, lon: $('lon').value, tz: $('tz').value });
    renderMonth();
    if (lastKundali) renderKundali(lastKundali);
    document.dispatchEvent(new Event('panchang:settings'));
  }
  [citySel, $('method'), $('lat'), $('lon'), $('tz')].forEach((el) => el.addEventListener('change', onSettings));

  // ---------- tabs ----------
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tab').forEach((s) => (s.hidden = s.id !== 'tab-' + b.dataset.tab));
    store.set('tab', b.dataset.tab);
  }));
  const startTab = document.querySelector(`.tabs button[data-tab="${store.get('tab', 'month')}"]`);
  if (startTab) startTab.click();

  // ---------- time formatting ----------
  function localParts(date, tz) {
    const l = new Date(date.getTime() + tz * 3600000);
    return { y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate(), h: l.getUTCHours(), mi: l.getUTCMinutes() };
  }
  const pad = (n) => String(n).padStart(2, '0');
  // "HH:MM", with the date added when it falls on another civil day than `day`
  function hm(date, tz, day) {
    if (!date) return '—';
    const p = localParts(date, tz);
    let s = D(pad(p.h) + ':' + pad(p.mi));
    if (day && (p.d !== day.d || p.m !== day.m)) s += ` (${D(p.d)} ता.)`;
    return s;
  }
  const dmy = (d, tz) => { const p = localParts(d, tz); return D(`${pad(p.d)}-${pad(p.m)}-${p.y}`); };

  // ---------- month view ----------
  const monSel = $('mon'), yearIn = $('year');
  MONTHS_EN.forEach((n, i) => monSel.add(new Option(n, String(i + 1))));
  const now = new Date();
  let cur = { y: now.getFullYear(), m: now.getMonth() + 1 };
  let selDay = now.getDate();
  let monthData = null, renderToken = 0;

  function setYM(y, m) {
    if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
    y = Math.min(2200, Math.max(1800, y));
    cur = { y, m }; monSel.value = String(m); yearIn.value = y;
    renderMonth();
  }
  $('prev').addEventListener('click', () => { selDay = 1; setYM(cur.y, cur.m - 1); });
  $('next').addEventListener('click', () => { selDay = 1; setYM(cur.y, cur.m + 1); });
  $('today').addEventListener('click', () => { const t = new Date(); selDay = t.getDate(); setYM(t.getFullYear(), t.getMonth() + 1); });
  monSel.addEventListener('change', () => { selDay = 1; setYM(cur.y, +monSel.value); });
  yearIn.addEventListener('change', () => { const y = parseInt(yearIn.value, 10); if (!isNaN(y)) { selDay = 1; setYM(y, cur.m); } });

  function renderMonth() {
    const pl = place();
    const grid = $('grid');
    if (!pl) { grid.innerHTML = '<p class="loading">अक्षांश, रेखांश, टाइम झोन बरोबर भरा.</p>'; return; }
    const token = ++renderToken;
    grid.innerHTML = '<p class="loading" style="grid-column:1/-1">हिशोब चालू आहे…</p>';
    $('dayCard').innerHTML = ''; $('festList').innerHTML = ''; $('monthInfo').textContent = '';
    setTimeout(() => {
      if (token !== renderToken) return;
      let days;
      try { days = P.month(cur.y, cur.m, pl, method()); }
      catch (e) { grid.innerHTML = '<p class="loading">हिशोबात चूक: ' + esc(e.message) + '</p>'; return; }
      if (token !== renderToken) return;
      monthData = { days, pl };
      drawGrid();
    }, 20);
  }

  function drawGrid() {
    const { days, pl } = monthData;
    const t = localParts(new Date(), pl.tz);
    let html = WD_SHORT.map((w, i) => `<div class="wd${i === 0 ? ' sun' : ''}">${w}</div>`).join('');
    for (let i = 0; i < days[0].weekday; i++) html += '<div class="cell empty"></div>';
    for (const d of days) {
      const isToday = d.y === t.y && d.m === t.m && d.d === t.d;
      const tn = d.tithi[0].n;
      const moon = tn === 15 ? '○' : tn === 30 ? '●' : '';
      html += `<button class="cell${d.weekday === 0 ? ' sunday' : ''}${isToday ? ' today' : ''}${d.d === selDay ? ' sel' : ''}" data-d="${d.d}">
        <span class="moon">${moon}</span><span class="dn">${D(d.d)}</span>
        <span class="tt">${d.tithiShort}</span><span class="tt">${esc(d.nak[0].name)}</span>
        <span class="fs">${esc(d.festivals.join(', '))}</span></button>`;
    }
    $('grid').innerHTML = html;
    $('grid').querySelectorAll('.cell[data-d]').forEach((c) => c.addEventListener('click', () => {
      selDay = +c.dataset.d;
      $('grid').querySelectorAll('.cell.sel').forEach((x) => x.classList.remove('sel'));
      c.classList.add('sel');
      drawDay();
    }));
    // months, shaka and samvatsar running in this Gregorian month
    const names = [], years = [];
    for (const d of days) {
      if (!names.includes(d.month.name)) names.push(d.month.name);
      const yv = `शके ${D(d.shaka)} ${d.samvatsar} नाम संवत्सर`;
      if (!years.includes(yv)) years.push(yv);
    }
    $('monthInfo').textContent = `${names.join(' / ')} · ${years.join(' / ')} · ${pl.name}`;
    drawDay();
    drawFestivals();
  }

  function seq(list, day, tz) {
    // "A upto 10:20, then B upto ..." — every element touching this sunrise-to-sunrise day
    return list.map((x) => `${esc(x.name)} <span class="muted">${hm(x.end, tz, day)} पर्यंत</span>`).join(', नंतर ');
  }

  function drawDay() {
    if (!monthData) return;
    const { days, pl } = monthData;
    const d = days.find((x) => x.d === selDay) || days[0];
    const tz = pl.tz;
    const rows = [
      ['वार', d.vaar],
      ['चांद्र महिना', `${d.month.name} ${d.paksha} पक्ष · ${d.ritu} ऋतू · ${d.ayana}`],
      ['शक', `शके ${D(d.shaka)}, ${d.samvatsar} नाम संवत्सर`],
      ['तिथी', seq(d.tithi, d, tz)],
      ['नक्षत्र', seq(d.nak, d, tz)],
      ['योग', seq(d.yoga, d, tz)],
      ['करण', seq(d.karana, d, tz)],
      ['चंद्र राशी', seq(d.moonRashi, d, tz)],
      ['सूर्य राशी', esc(d.sunRashi.name) + (d.sankranti ? ` <span class="fest">(${esc(d.sankranti.name)} संक्रांत ${hm(d.sankranti.time, tz, d)})</span>` : '')],
      ['सूर्योदय / सूर्यास्त', `${hm(d.sunrise, tz)} / ${hm(d.sunset, tz)}`],
      ['चंद्रोदय / चंद्रास्त', `${hm(d.moonrise, tz)} / ${hm(d.moonset, tz)}`],
      ['राहुकाळ', `${hm(d.rahu.start, tz)} – ${hm(d.rahu.end, tz)}`],
      ['यमगंड', `${hm(d.yamaganda.start, tz)} – ${hm(d.yamaganda.end, tz)}`],
      ['गुलिक काळ', `${hm(d.gulika.start, tz)} – ${hm(d.gulika.end, tz)}`],
    ];
    $('dayCard').innerHTML = `<h2>${D(d.d)} ${MONTHS_EN[d.m - 1]} ${D(d.y)}</h2>` +
      (d.festivals.length ? `<p class="fest">${esc(d.festivals.join(' · '))}</p>` : '') +
      `<table class="kv">${rows.map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>` +
      `<p class="muted">वेळा ${esc(pl.name)} साठी. तिथी इ. सूर्योदयापासून पुढच्या सूर्योदयापर्यंत. पद्धत: ${methodName()}.</p>` +
      `<h3>स्पष्ट ग्रह</h3>
      <div class="gtime"><label>कोणत्या वेळचे
        <select id="gWhen">
          <option value="sunrise">सूर्योदय</option><option value="05:30">सकाळी ५:३०</option>
          <option value="12:00">दुपारी १२:००</option><option value="00:00">रात्री १२:०० (दिवसाची सुरुवात)</option>
          <option value="custom">इतर वेळ…</option>
        </select></label>
        <label id="gCustomWrap" hidden>वेळ <input id="gCustom" type="time" step="60"></label>
      </div><div id="graha"></div>`;
    const when = store.get('grahaWhen', 'sunrise');
    $('gWhen').value = when;
    $('gCustom').value = store.get('grahaCustom', '08:30');
    const redraw = () => {
      store.set('grahaWhen', $('gWhen').value); store.set('grahaCustom', $('gCustom').value);
      $('gCustomWrap').hidden = $('gWhen').value !== 'custom';
      drawGraha(d, pl);
    };
    $('gWhen').addEventListener('change', redraw);
    $('gCustom').addEventListener('change', redraw);
    $('gCustomWrap').hidden = when !== 'custom';
    drawGraha(d, pl);
  }

  // ---------- exact planet positions (स्पष्ट ग्रह) for a day ----------
  function planetsAt(date, pl, isKP) {
    const l = new Date(date.getTime() + pl.tz * 3600000);
    return K.chart({ year: l.getUTCFullYear(), month: l.getUTCMonth() + 1, day: l.getUTCDate(),
      hour: l.getUTCHours(), minute: l.getUTCMinutes(), second: l.getUTCSeconds() + l.getUTCMilliseconds() / 1000,
      tz: pl.tz, lat: pl.lat, lon: pl.lon, ayan: method(), node: isKP ? 'mean' : 'true',
      light: true });
  }
  const dms = (x) => { // 12.3456 -> 12°20′44″
    let s = Math.round(x * 3600); const dd = Math.floor(s / 3600); s -= dd * 3600;
    const mm = Math.floor(s / 60); return D(`${dd}°${pad(mm)}′${pad(s - mm * 60)}″`);
  };

  function drawGraha(d, pl) {
    const isKP = isKPm();
    const w = $('gWhen').value;
    let at;
    if (w === 'sunrise') at = d.sunrise;
    else {
      const [hh, mi] = (w === 'custom' ? ($('gCustom').value || '08:30') : w).split(':').map(Number);
      at = new Date(Date.UTC(d.y, d.m - 1, d.d, hh, mi) - pl.tz * 3600000);
    }
    const C0 = planetsAt(at, pl, isKP), P0 = C0.planets;
    // planets that change rashi during this civil day (midnight to midnight)
    const mid0 = new Date(Date.UTC(d.y, d.m - 1, d.d) - pl.tz * 3600000);
    const mid1 = new Date(mid0.getTime() + 86400000);
    const A0 = planetsAt(mid0, pl, isKP).planets, A1 = planetsAt(mid1, pl, isKP).planets;
    const changes = [];
    for (const p of K.PLANETS) {
      if (A0[p].sign === A1[p].sign) continue;
      let a = mid0.getTime(), b = mid1.getTime();
      while (b - a > 30000) {
        const m = (a + b) / 2;
        if (planetsAt(new Date(m), pl, isKP).planets[p].sign === A0[p].sign) a = m; else b = m;
      }
      changes.push(`${PL[p]} ${P.RASHI[A1[p].sign]} राशीत ${hm(new Date(b), pl.tz)}`);
    }
    let h = `<p class="ayan">अयनांश (${methodName()}): <b>${dms(C0.ayanamsa)}</b></p>
      <p class="muted">${hm(at, pl.tz)} वाजता (${esc(pl.name)})</p>
      <div class="scroll"><table><tr><th>ग्रह</th><th>राशी</th><th>अंश</th><th>नक्षत्र</th>` +
      (isKP ? '<th>न.स्वा.</th><th>उपस्वामी</th>' : '') + '<th>गती/दिवस</th></tr>';
    for (const p of K.PLANETS) {
      const q = P0[p];
      const retro = q.retro && p !== 'Ra' && p !== 'Ke';
      h += `<tr><td>${PL[p]}${retro ? ' (व)' : ''}</td><td>${P.RASHI[q.sign]}</td><td>${dms(q.signDeg)}</td>
        <td>${P.NAKSHATRA[q.nak]} ${D(q.pada)}</td>` +
        (isKP ? `<td>${PL[q.starLord]}</td><td>${PL[q.subLord]}</td>` : '') +
        `<td>${D((q.speed < 0 ? '−' : '') + degMin(Math.abs(q.speed)))}</td></tr>`;
    }
    h += '</table></div>';
    if (changes.length) h += `<p class="fest">आज राशी बदल: ${esc(changes.join(', '))}</p>`;
    h += '<p class="muted">(व) = वक्री. राहू-केतू नेहमी उलट चालतात. राहू: पारंपरिकमध्ये खरा (true), KP मध्ये मध्यम (mean).</p>';
    $('graha').innerHTML = h;
  }
  const degMin = (x) => { const dd = Math.floor(x); const mm = Math.round((x - dd) * 60); return mm === 60 ? `${dd + 1}°००′` : `${dd}°${pad(mm)}′`; };

  function drawFestivals() {
    const { days } = monthData;
    const items = days.filter((d) => d.festivals.length);
    $('festList').innerHTML = items.length ? '<h2>या महिन्यातले सण / व्रत</h2><table>' +
      items.map((d) => `<tr><th>${D(d.d)} ${WD_SHORT[d.weekday]}</th><td>${esc(d.festivals.join(', '))}</td></tr>`).join('') + '</table>' : '';
  }

  // ---------- kundali ----------
  let lastKundali = store.get('kundali', null);
  if (lastKundali) { $('kname').value = lastKundali.name || ''; $('kdate').value = lastKundali.date; $('ktime').value = lastKundali.time; }
  $('kform').addEventListener('submit', (e) => {
    e.preventDefault();
    const k = { name: $('kname').value.trim(), date: $('kdate').value, time: $('ktime').value };
    if (!k.date || !k.time) return;
    lastKundali = k; store.set('kundali', k);
    renderKundali(k);
  });
  const degFmt = (x) => { const d = Math.floor(x); const m = Math.floor((x - d) * 60); return D(`${d}°${pad(m)}′`); };

  function renderKundali(k) {
    const out = $('kout');
    const pl = place();
    if (!pl) { out.innerHTML = '<p class="loading">अक्षांश, रेखांश, टाइम झोन बरोबर भरा.</p>'; return; }
    const [y, mo, d] = k.date.split('-').map(Number);
    const [hh, mi] = k.time.split(':').map(Number);
    if (y < 1800 || y > 2200) { out.innerHTML = '<p class="loading">वर्ष १८०० ते २२०० मधलं हवं.</p>'; return; }
    const isKP = isKPm();
    let c;
    try {
      c = K.chart({ year: y, month: mo, day: d, hour: hh, minute: mi, tz: pl.tz, lat: pl.lat, lon: pl.lon,
        ayan: method(), node: isKP ? 'mean' : 'true' });
    } catch (e) { out.innerHTML = '<p class="loading">हिशोबात चूक: ' + esc(e.message) + '</p>'; return; }

    // panchang at the moment of birth
    const birth = c.date;
    const sm = P.sunMoon(birth, method());
    const tithi = Math.floor(K.norm(sm.moon - sm.sun) / 12) + 1;
    const yoga = Math.floor(K.norm(sm.sun + sm.moon) / (360 / 27));
    const kk = Math.floor(K.norm(sm.moon - sm.sun) / 6);
    const karana = P.KARANA[kk === 0 ? 0 : kk >= 57 ? kk - 49 : ((kk - 1) % 7) + 1];
    const mo_ = c.planets.Mo;
    const vaarIdx = c.vaar ? c.vaar.weekday : c.weekday;
    const lagnaSign = c.cusps[1].sign;

    // houses for the chart: whole-sign (traditional) or KP cusps (bhava chalit)
    const houseOf = (p) => isKP ? c.planets[p].house : ((c.planets[p].sign - lagnaSign + 12) % 12) + 1;
    const signOfHouse = (h) => isKP ? c.cusps[h].sign : (lagnaSign + h - 1) % 12;
    const inHouse = {};
    for (const p of K.PLANETS) (inHouse[houseOf(p)] = inHouse[houseOf(p)] || []).push(PL_SHORT[p] + (c.planets[p].retro && p !== 'Ra' && p !== 'Ke' ? '(व)' : ''));

    let html = `<div class="card"><h2>${esc(k.name || 'कुंडली')}</h2>
      <p class="muted">${D(pad(d))}-${D(pad(mo))}-${D(y)}, ${D(k.time)} · ${esc(pl.name)} · ${isKP ? methodName() + ' (प्लॅसिडस भाव)' : 'पारंपरिक (लाहिरी, राशी कुंडली)'}</p>
      <p class="ayan">अयनांश (${methodName()}): <b>${dms(c.ayanamsa)}</b></p>
      ${chartSVG(inHouse, signOfHouse)}
      <table class="kv">
        <tr><th>लग्न</th><td>${P.RASHI[lagnaSign]} ${degFmt(c.cusps[1].signDeg)}</td></tr>
        <tr><th>जन्म राशी</th><td>${P.RASHI[mo_.sign]}</td></tr>
        <tr><th>जन्म नक्षत्र</th><td>${P.NAKSHATRA[mo_.nak]}, चरण ${D(mo_.pada)}</td></tr>
        <tr><th>तिथी</th><td>${tithi <= 15 ? 'शुक्ल' : 'कृष्ण'} ${P.tithiName(tithi)}</td></tr>
        <tr><th>योग / करण</th><td>${P.YOGA[yoga]} / ${karana}</td></tr>
        <tr><th>वार</th><td>${P.VAAR[vaarIdx]} <span class="muted">(सूर्योदयापासून)</span></td></tr>
      </table></div>`;

    // planets
    html += `<div class="card"><h2>ग्रह</h2><div class="scroll"><table><tr><th>ग्रह</th><th>राशी</th><th>अंश</th><th>नक्षत्र</th>` +
      (isKP ? '<th>रा.स्वा.</th><th>न.स्वा.</th><th>उपस्वामी</th>' : '<th>भाव</th>') + '</tr>';
    for (const p of K.PLANETS) {
      const q = c.planets[p];
      html += `<tr><td>${PL[p]}${q.retro && p !== 'Ra' && p !== 'Ke' ? ' (व)' : ''}</td><td>${P.RASHI[q.sign]}</td><td>${degFmt(q.signDeg)}</td>
        <td>${P.NAKSHATRA[q.nak]} ${D(q.pada)}</td>` +
        (isKP ? `<td>${PL[q.signLord]}</td><td>${PL[q.starLord]}</td><td>${PL[q.subLord]}</td>` : `<td>${D(houseOf(p))}</td>`) + '</tr>';
    }
    html += '</table></div><p class="muted">(व) = वक्री (उलट दिशेने चालणारा दिसणारा ग्रह).</p></div>';

    // KP cusps
    if (isKP) {
      html += `<div class="card"><h2>भाव (कस्प)</h2><div class="scroll"><table><tr><th>भाव</th><th>राशी</th><th>अंश</th><th>रा.स्वा.</th><th>न.स्वा.</th><th>उपस्वामी</th></tr>`;
      for (let h = 1; h <= 12; h++) {
        const q = c.cusps[h];
        html += `<tr><td>${D(h)}</td><td>${P.RASHI[q.sign]}</td><td>${degFmt(q.signDeg)}</td><td>${PL[q.signLord]}</td><td>${PL[q.starLord]}</td><td>${PL[q.subLord]}</td></tr>`;
      }
      html += '</table></div></div>';
    }

    // Vimshottari dasha
    const nowT = Date.now();
    const bal = c.dasha.balanceYears, by = Math.floor(bal), bm = Math.floor((bal - by) * 12), bd = Math.floor(((bal - by) * 12 - bm) * 30.44);
    html += `<div class="card"><h2>विंशोत्तरी महादशा</h2><p class="muted">जन्मावेळी शिल्लक: ${PL[c.dasha.balanceLord]} दशा ${D(by)} वर्षे ${D(bm)} महिने ${D(bd)} दिवस. ओळीवर टॅप करा — अंतर्दशा दिसतील.</p><table><tr><th>ग्रह</th><th>सुरुवात</th><th>शेवट</th></tr>`;
    c.dasha.periods.forEach((md, i) => {
      const curMd = md.start.getTime() <= nowT && nowT < md.end.getTime();
      html += `<tr class="dl${curMd ? ' cur' : ''}" data-i="${i}"><td>${PL[md.lord]}</td><td>${dmy(md.start, pl.tz)}</td><td>${dmy(md.end, pl.tz)}</td></tr>
        <tr class="ad" data-for="${i}" ${curMd ? '' : 'hidden'}><td colspan="3"><table>` +
        md.antar.map((ad) => {
          const cu = ad.start.getTime() <= nowT && nowT < ad.end.getTime();
          return `<tr${cu ? ' class="cur"' : ''}><td>${PL[md.lord]}–${PL[ad.lord]}</td><td>${dmy(ad.start, pl.tz)}</td><td>${dmy(ad.end, pl.tz)}</td></tr>`;
        }).join('') + '</table></td></tr>';
    });
    html += '</table></div>';
    out.innerHTML = html;
    out.querySelectorAll('tr.dl').forEach((r) => r.addEventListener('click', () => {
      const ad = out.querySelector(`tr.ad[data-for="${r.dataset.i}"]`);
      ad.hidden = !ad.hidden;
    }));
  }

  // North-Indian (diamond) chart. inHouse: house -> [labels]; signOfHouse(h) -> 0..11
  function chartSVG(inHouse, signOfHouse) {
    const NUM = { 1: [150, 128], 2: [75, 62], 3: [62, 79], 4: [128, 154], 5: [62, 228], 6: [75, 246],
      7: [150, 180], 8: [225, 246], 9: [238, 228], 10: [172, 154], 11: [238, 79], 12: [225, 62] };
    const PLC = { 1: [150, 62], 2: [75, 24], 3: [26, 62], 4: [70, 140], 5: [26, 210], 6: [75, 270],
      7: [150, 210], 8: [225, 270], 9: [274, 210], 10: [230, 140], 11: [274, 62], 12: [225, 24] };
    const narrow = { 3: 1, 5: 1, 9: 1, 11: 1 }; // side triangles: one label per line
    let s = `<svg class="chart" viewBox="0 0 300 300" role="img" aria-label="कुंडली">
      <rect x="1" y="1" width="298" height="298"/><line x1="0" y1="0" x2="300" y2="300"/><line x1="300" y1="0" x2="0" y2="300"/>
      <polygon points="150,1 299,150 150,299 1,150"/>`;
    for (let h = 1; h <= 12; h++) {
      const [nx, ny] = NUM[h];
      s += `<text class="num" x="${nx}" y="${ny}" text-anchor="middle">${D(signOfHouse(h) + 1)}</text>`;
      const labels = inHouse[h] || [];
      const per = narrow[h] ? 1 : 3;
      const lines = [];
      for (let i = 0; i < labels.length; i += per) lines.push(labels.slice(i, i + per).join(' '));
      const [px, py] = PLC[h];
      lines.forEach((ln, i) => {
        s += `<text class="pl" x="${px}" y="${py + i * 15 - (narrow[h] ? (lines.length - 1) * 7 : 0)}" text-anchor="middle">${esc(ln)}</text>`;
      });
    }
    s += '</svg>';
    return s;
  }

  setYM(cur.y, cur.m);
  if (lastKundali) renderKundali(lastKundali);

  // shared with vrat.js
  window.APP = {
    place, method, methodName, store, hm, localParts, pad, esc, D, WD_SHORT, MONTHS_EN,
    showDay(y, m, d) {
      document.querySelector('.tabs button[data-tab="month"]').click();
      selDay = d; setYM(y, m);
      setTimeout(() => { const c = $('dayCard'); if (c) c.scrollIntoView({ behavior: 'smooth' }); }, 1200);
    },
  };

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
