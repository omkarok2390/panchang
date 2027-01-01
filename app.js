/* Panchang app UI: month calendar, day details, kundali. Text comes from i18n.js. */
(function () {
  'use strict';
  const P = window.PANCHANG, K = window.KP, I = window.I18N;
  const $ = (id) => document.getElementById(id);
  const t = I.t, L = I.L, D = I.num;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PL = (p) => L().planets[p];
  const retroMark = () => `(${t('retro')})`;

  // ---------- saved settings (per device; the app works without them) ----------
  const store = {
    get(k, def) { try { const v = localStorage.getItem('panchang.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('panchang.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  // ---------- static text in the page ----------
  document.documentElement.lang = I.lang;
  document.title = t('appTitle');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $('infoBody').innerHTML = L().info;
  const langSel = $('lang');
  window.LANGS.forEach(([k, n]) => langSel.add(new Option(n, k)));
  langSel.value = I.lang;
  langSel.addEventListener('change', () => { I.set(langSel.value); location.reload(); });

  // ---------- place and method ----------
  const cityCol = { mr: 0, hi: 1, en: 2 }[I.lang] || 0;
  const citySel = $('city');
  window.CITIES.forEach((c, i) => citySel.add(new Option(c[cityCol], String(i))));
  citySel.add(new Option(t('otherPlace'), 'custom'));
  citySel.value = store.get('city', '0');
  $('method').value = store.get('method', 'lahiri');
  const cust = store.get('custom', { lat: 18.5204, lon: 73.8567, tz: 5.5 });
  $('lat').value = cust.lat; $('lon').value = cust.lon; $('tz').value = cust.tz;

  function place() {
    if (citySel.value === 'custom') {
      const lat = parseFloat($('lat').value), lon = parseFloat($('lon').value), tz = parseFloat($('tz').value);
      if ([lat, lon, tz].some(isNaN) || Math.abs(lat) > 66 || Math.abs(lon) > 180 || Math.abs(tz) > 14) return null;
      return { lat, lon, tz, name: `${D(lat.toFixed(2))}, ${D(lon.toFixed(2))}` };
    }
    const c = window.CITIES[+citySel.value] || window.CITIES[0];
    return { lat: c[3], lon: c[4], tz: 5.5, name: c[cityCol] };
  }
  const method = () => $('method').value;
  const isKPm = () => method() !== 'lahiri'; // kp and kpnew both use the KP system
  const methodName = () => t({ lahiri: 'mShortLahiri', kp: 'mShortKP', kpnew: 'mShortKPNew' }[method()] || 'mShortKP');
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

  // ---------- no pinch zoom (iPhone ignores user-scalable=no); double-tap zoom is off via CSS ----------
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // ---------- tabs ----------
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tab').forEach((s) => (s.hidden = s.id !== 'tab-' + b.dataset.tab));
    store.set('tab', b.dataset.tab);
  }));
  // always open on the पंचांग (month) tab, not the last one used
  const startTab = document.querySelector('.tabs button[data-tab="month"]');
  if (startTab) startTab.click();

  // ---------- names and time formatting ----------
  function localParts(date, tz) {
    const l = new Date(date.getTime() + tz * 3600000);
    return { y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate(), h: l.getUTCHours(), mi: l.getUTCMinutes() };
  }
  const pad = (n) => String(n).padStart(2, '0');
  // "HH:MM", with the date added when it falls on another civil day than `day`
  function hm(date, tz, day) {
    if (!date) return '—';
    const p = localParts(date, tz);
    // 12-hour clock: सकाळी / दुपारी / रात्री words in Marathi and Hindi, AM / PM in English
    let s = I.clock(p.h, p.mi);
    if (day && (p.d !== day.d || p.m !== day.m)) s += ` (${t('dateTa', { d: D(p.d) })})`;
    return s;
  }
  const dmy = (d, tz) => { const p = localParts(d, tz); return D(`${pad(p.d)}-${pad(p.m)}-${p.y}`); };
  const monthName = (m) => (m.adhik ? t('adhik') + ' ' : '') + L().month[m.idx];
  const festText = (keys) => keys.map(I.festName).join(', ');
  const tithiShort = (n) => `${L().pakshaShort[n <= 15 ? 'shukla' : 'krishna']} ${D(n === 30 ? 30 : n === 15 ? 15 : ((n - 1) % 15) + 1)}`;

  // ---------- month view ----------
  const monSel = $('mon'), yearIn = $('year');
  L().greg.forEach((n, i) => monSel.add(new Option(n, String(i + 1))));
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
  $('today').addEventListener('click', () => { const n = new Date(); selDay = n.getDate(); setYM(n.getFullYear(), n.getMonth() + 1); });
  monSel.addEventListener('change', () => { selDay = 1; setYM(cur.y, +monSel.value); });
  yearIn.addEventListener('change', () => { const y = parseInt(yearIn.value, 10); if (!isNaN(y)) { selDay = 1; setYM(y, cur.m); } });

  function renderMonth() {
    const pl = place();
    const grid = $('grid');
    if (!pl) { grid.innerHTML = `<p class="loading">${t('badPlace')}</p>`; return; }
    const token = ++renderToken;
    grid.innerHTML = `<p class="loading" style="grid-column:1/-1">${t('computing')}</p>`;
    $('dayCard').innerHTML = ''; $('festList').innerHTML = ''; $('monthInfo').textContent = '';
    setTimeout(() => {
      if (token !== renderToken) return;
      let days;
      try { days = P.month(cur.y, cur.m, pl, method()); } catch (e) { grid.innerHTML = `<p class="loading">${esc(t('calcError', { e: e.message }))}</p>`; return; }
      if (token !== renderToken) return;
      monthData = { days, pl };
      drawGrid();
    }, 20);
  }

  function drawGrid() {
    const { days, pl } = monthData;
    const today = localParts(new Date(), pl.tz);
    let html = L().vaarShort.map((w, i) => `<div class="wd${i === 0 ? ' sun' : ''}">${w}</div>`).join('');
    for (let i = 0; i < days[0].weekday; i++) html += '<div class="cell empty"></div>';
    for (const d of days) {
      const isToday = d.y === today.y && d.m === today.m && d.d === today.d;
      const tn = d.tithi[0].n;
      const moon = tn === 15 ? '○' : tn === 30 ? '●' : '';
      html += `<button class="cell${d.weekday === 0 ? ' sunday' : ''}${isToday ? ' today' : ''}${d.d === selDay ? ' sel' : ''}" data-d="${d.d}">
        <span class="moon">${moon}</span><span class="dn">${D(d.d)}</span>
        <span class="tt">${tithiShort(tn)}</span><span class="tt">${esc(L().nak[d.nak[0].n])}</span>
        <span class="fs">${esc(festText(d.festivals))}</span></button>`;
    }
    $('grid').innerHTML = html;
    $('grid').querySelectorAll('.cell[data-d]').forEach((c) => c.addEventListener('click', () => {
      selDay = +c.dataset.d;
      $('grid').querySelectorAll('.cell.sel').forEach((x) => x.classList.remove('sel'));
      c.classList.add('sel');
      drawDay();
      scrollToDay();
    }));
    // lunar months, shaka and samvatsar running in this Gregorian month
    const names = [], years = [];
    for (const d of days) {
      const n = monthName(d.month);
      if (!names.includes(n)) names.push(n);
      const yv = `${t('shaka', { y: D(d.shaka) })} ${t('samvatsarName', { n: L().samvatsar[d.samvatsar] })}`;
      if (!years.includes(yv)) years.push(yv);
    }
    $('monthInfo').textContent = `${names.join(' / ')} · ${years.join(' / ')} · ${pl.name}`;
    drawDay();
    drawFestivals();
  }

  // bring the day's card into view, just below the sticky header
  function scrollToDay() {
    const card = $('dayCard'), head = document.querySelector('.top');
    if (!card) return;
    // scrollIntoView works whichever element is the scroller (window, or body in some WebViews)
    card.style.scrollMarginTop = ((head ? head.offsetHeight : 0) + 8) + 'px';
    // an instant jump: a smooth scroll can be cancelled on slow phones while the page is busy
    card.scrollIntoView({ block: 'start' });
  }

  // "A till 10:20, then B till ..." — every element touching this sunrise-to-sunrise day
  const seq = (list, nameOf, day, tz) => list.map((x) => `${esc(nameOf(x.n))} <span class="muted">${t('upto', { t: hm(x.end, tz, day) })}</span>`).join(t('then'));

  function drawDay() {
    if (!monthData) return;
    const { days, pl } = monthData;
    const d = days.find((x) => x.d === selDay) || days[0];
    const tz = pl.tz, Ln = L();
    const rows = [
      ['rVaar', Ln.vaar[d.weekday]],
      ['rLunarMonth', `${monthName(d.month)} ${t('paksha', { p: Ln.paksha[d.paksha] })} · ${t('rituName', { r: Ln.ritu[d.ritu] })} · ${Ln.ayana[d.ayana]}`],
      ['rShaka', `${t('shaka', { y: D(d.shaka) })}, ${t('samvatsarName', { n: Ln.samvatsar[d.samvatsar] })}`],
      ['rTithi', seq(d.tithi, I.tithiName, d, tz)],
      ['rNak', seq(d.nak, (n) => Ln.nak[n], d, tz)],
      ['rYoga', seq(d.yoga, (n) => Ln.yoga[n], d, tz)],
      ['rKarana', seq(d.karana, I.karanaName, d, tz)],
      ['rMoonRashi', seq(d.moonRashi, (n) => Ln.rashi[n], d, tz)],
      ['rSunRashi', esc(Ln.rashi[d.sunRashi.n]) + (d.sankranti ? ` <span class="fest">(${esc(t('sankrantiAt', { r: Ln.rashi[d.sankranti.rashi], t: hm(d.sankranti.time, tz, d) }))})</span>` : '')],
      ['rSun', `${hm(d.sunrise, tz)} / ${hm(d.sunset, tz)}`],
      ['rMoon', `${hm(d.moonrise, tz)} / ${hm(d.moonset, tz)}`],
      ['rRahu', `${hm(d.rahu.start, tz)} – ${hm(d.rahu.end, tz)}`],
      ['rYama', `${hm(d.yamaganda.start, tz)} – ${hm(d.yamaganda.end, tz)}`],
      ['rGulika', `${hm(d.gulika.start, tz)} – ${hm(d.gulika.end, tz)}`],
    ];
    $('dayCard').innerHTML = `<h2>${D(d.d)} ${Ln.greg[d.m - 1]} ${D(d.y)}</h2>` +
      (d.festivals.length ? `<p class="fest">${esc(d.festivals.map(I.festName).join(' · '))}</p>` : '') +
      `<table class="kv">${rows.map((r) => `<tr><th>${t(r[0])}</th><td>${r[1]}</td></tr>`).join('')}</table>` +
      `<p class="muted">${esc(t('dayNote', { p: pl.name, m: methodName() }))}</p>` +
      `<h3>${t('grahaTitle')}</h3>
      <div class="gtime"><label>${t('grahaWhen')}
        <select id="gWhen">
          <option value="sunrise">${t('wSunrise')}</option><option value="05:30">${t('w0530')}</option>
          <option value="12:00">${t('w1200')}</option><option value="00:00">${t('w0000')}</option>
          <option value="custom">${t('wCustom')}</option>
        </select></label>
        <label id="gCustomWrap" hidden>${t('time')} <input id="gCustom" type="time" step="60"></label>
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
    // planet positions take a moment: draw them after the card is on screen, so scrolling starts at once
    $('graha').innerHTML = `<p class="loading">${t('computing')}</p>`;
    setTimeout(() => drawGraha(d, pl), 350);
  }

  // ---------- exact planet positions (स्पष्ट ग्रह) for a day ----------
  function planetsAt(date, pl, isKP) {
    const l = new Date(date.getTime() + pl.tz * 3600000);
    return K.chart({ year: l.getUTCFullYear(), month: l.getUTCMonth() + 1, day: l.getUTCDate(),
      hour: l.getUTCHours(), minute: l.getUTCMinutes(), second: l.getUTCSeconds() + l.getUTCMilliseconds() / 1000,
      tz: pl.tz, lat: pl.lat, lon: pl.lon, ayan: method(), node: isKP ? 'mean' : 'true', light: true });
  }
  const dms = (x) => { // 12.3456 -> 12°20′44″
    let s = Math.round(x * 3600); const dd = Math.floor(s / 3600); s -= dd * 3600;
    const mm = Math.floor(s / 60); return D(`${dd}°${pad(mm)}′${pad(s - mm * 60)}″`);
  };
  const degMin = (x) => { let dd = Math.floor(x), mm = Math.round((x - dd) * 60); if (mm === 60) { dd++; mm = 0; } return D(`${dd}°${pad(mm)}′`); };
  const degFmt = (x) => { const dd = Math.floor(x); const mm = Math.floor((x - dd) * 60); return D(`${dd}°${pad(mm)}′`); };
  // a narrow table: each cell may hold a main line and a small second line
  const two = (a, b) => `${a}${b ? `<small>${b}</small>` : ''}`;

  function drawGraha(d, pl) {
    const isKP = isKPm(), Ln = L();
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
      changes.push(t('entersAt', { p: PL(p), r: Ln.rashi[A1[p].sign], t: hm(new Date(b), pl.tz) }));
    }
    let h = `<p class="ayan">${t('ayanamsa', { m: methodName() })}: <b>${dms(C0.ayanamsa)}</b></p>
      <p class="muted">${esc(t('atTime', { t: hm(at, pl.tz), p: pl.name }))}</p>
      <table class="tight"><tr><th>${t('planet')}</th><th>${t('rashi')}</th><th>${t('nakshatra')}</th>` +
      (isKP ? `<th>${t('starSub')}</th>` : '') + `<th>${t('speed')}</th></tr>`;
    for (const p of K.PLANETS) {
      const q = P0[p];
      const retro = q.retro && p !== 'Ra' && p !== 'Ke';
      h += `<tr><td>${two(PL(p), retro ? retroMark() : '')}</td><td>${two(Ln.rashi[q.sign], dms(q.signDeg))}</td>
        <td>${two(Ln.nak[q.nak], t('charan', { n: D(q.pada) }))}</td>` +
        (isKP ? `<td>${two(PL(q.starLord), PL(q.subLord))}</td>` : '') +
        `<td>${(q.speed < 0 ? '−' : '') + degMin(Math.abs(q.speed))}</td></tr>`;
    }
    h += '</table>';
    if (changes.length) h += `<p class="fest">${esc(t('changesToday', { x: changes.join(', ') }))}</p>`;
    h += `<p class="muted">${t('retroNote')}</p>`;
    $('graha').innerHTML = h;
  }

  function drawFestivals() {
    const { days } = monthData;
    const items = days.filter((d) => d.festivals.length);
    $('festList').innerHTML = items.length ? `<h2>${t('festMonth')}</h2><table>` +
      items.map((d) => `<tr><th>${D(d.d)} ${L().vaarShort[d.weekday]}</th><td>${esc(festText(d.festivals))}</td></tr>`).join('') + '</table>' : '';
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

  function renderKundali(k) {
    const out = $('kout'), Ln = L();
    const pl = place();
    if (!pl) { out.innerHTML = `<p class="loading">${t('badPlace')}</p>`; return; }
    const [y, mo, d] = k.date.split('-').map(Number);
    const [hh, mi] = k.time.split(':').map(Number);
    if (y < 1800 || y > 2200) { out.innerHTML = `<p class="loading">${t('yearRange')}</p>`; return; }
    const isKP = isKPm();
    let c;
    try {
      c = K.chart({ year: y, month: mo, day: d, hour: hh, minute: mi, tz: pl.tz, lat: pl.lat, lon: pl.lon,
        ayan: method(), node: isKP ? 'mean' : 'true' });
    } catch (e) { out.innerHTML = `<p class="loading">${esc(t('calcError', { e: e.message }))}</p>`; return; }

    // panchang at the moment of birth
    const sm = P.sunMoon(c.date, method());
    const tithi = Math.floor(K.norm(sm.moon - sm.sun) / 12) + 1;
    const yoga = Math.floor(K.norm(sm.sun + sm.moon) / (360 / 27));
    const kk = Math.floor(K.norm(sm.moon - sm.sun) / 6);
    const mo_ = c.planets.Mo;
    const vaarIdx = c.vaar ? c.vaar.weekday : c.weekday;
    const lagnaSign = c.cusps[1].sign;

    // houses for the chart: whole-sign (traditional) or KP cusps (bhava chalit)
    const houseOf = (p) => (isKP ? c.planets[p].house : ((c.planets[p].sign - lagnaSign + 12) % 12) + 1);
    const signOfHouse = (h) => (isKP ? c.cusps[h].sign : (lagnaSign + h - 1) % 12);
    const inHouse = {};
    for (const p of K.PLANETS) {
      (inHouse[houseOf(p)] = inHouse[houseOf(p)] || []).push(Ln.planetsShort[p] + (c.planets[p].retro && p !== 'Ra' && p !== 'Ke' ? retroMark() : ''));
    }

    let html = `<div class="card"><h2>${esc(k.name || t('kDefault'))}</h2>
      <p class="muted">${D(pad(d))}-${D(pad(mo))}-${D(y)}, ${I.clock(hh, mi)} · ${esc(pl.name)} · ${isKP ? t('kKP', { m: methodName() }) : t('kTrad')}</p>
      <p class="ayan">${t('ayanamsa', { m: methodName() })}: <b>${dms(c.ayanamsa)}</b></p>
      ${chartSVG(inHouse, signOfHouse)}
      <table class="kv">
        <tr><th>${t('lagna')}</th><td>${Ln.rashi[lagnaSign]} ${degFmt(c.cusps[1].signDeg)}</td></tr>
        <tr><th>${t('janmaRashi')}</th><td>${Ln.rashi[mo_.sign]}</td></tr>
        <tr><th>${t('janmaNak')}</th><td>${Ln.nak[mo_.nak]}, ${t('charan', { n: D(mo_.pada) })}</td></tr>
        <tr><th>${t('rTithi')}</th><td>${Ln.paksha[tithi <= 15 ? 'shukla' : 'krishna']} ${I.tithiName(tithi)}</td></tr>
        <tr><th>${t('yogaKarana')}</th><td>${Ln.yoga[yoga]} / ${I.karanaName(kk)}</td></tr>
        <tr><th>${t('rVaar')}</th><td>${Ln.vaar[vaarIdx]} <span class="muted">${t('fromSunrise')}</span></td></tr>
      </table></div>`;

    // planets
    html += `<div class="card"><h2>${t('planetsTitle')}</h2><table class="tight"><tr><th>${t('planet')}</th><th>${t('rashi')}</th><th>${t('nakshatra')}</th>` +
      (isKP ? `<th>${t('signLords')}</th>` : `<th>${t('house')}</th>`) + '</tr>';
    for (const p of K.PLANETS) {
      const q = c.planets[p];
      html += `<tr><td>${two(PL(p), q.retro && p !== 'Ra' && p !== 'Ke' ? retroMark() : '')}</td><td>${two(Ln.rashi[q.sign], degFmt(q.signDeg))}</td>
        <td>${two(Ln.nak[q.nak], t('charan', { n: D(q.pada) }))}</td>` +
        (isKP ? `<td>${two(PL(q.signLord), `${PL(q.starLord)} / ${PL(q.subLord)}`)}</td>` : `<td>${D(houseOf(p))}</td>`) + '</tr>';
    }
    html += `</table><p class="muted">${t('retroNote')}</p></div>`;

    // KP cusps
    if (isKP) {
      html += `<div class="card"><h2>${t('cuspsTitle')}</h2><table class="tight"><tr><th>${t('house')}</th><th>${t('rashi')}</th><th>${t('signLords')}</th></tr>`;
      for (let h = 1; h <= 12; h++) {
        const q = c.cusps[h];
        html += `<tr><td>${D(h)}</td><td>${two(Ln.rashi[q.sign], degFmt(q.signDeg))}</td><td>${two(PL(q.signLord), `${PL(q.starLord)} / ${PL(q.subLord)}`)}</td></tr>`;
      }
      html += '</table></div>';
    }

    // Vimshottari dasha
    const nowT = Date.now();
    const bal = c.dasha.balanceYears, by = Math.floor(bal), bm = Math.floor((bal - by) * 12), bd = Math.floor(((bal - by) * 12 - bm) * 30.44);
    html += `<div class="card"><h2>${t('dashaTitle')}</h2><p class="muted">${esc(t('dashaBalance', { p: PL(c.dasha.balanceLord), y: D(by), m: D(bm), d: D(bd) }))}</p>
      <table class="tight"><tr><th>${t('planet')}</th><th>${t('start')}</th><th>${t('end')}</th></tr>`;
    c.dasha.periods.forEach((md, i) => {
      const curMd = md.start.getTime() <= nowT && nowT < md.end.getTime();
      html += `<tr class="dl${curMd ? ' cur' : ''}" data-i="${i}"><td>${PL(md.lord)}</td><td>${dmy(md.start, pl.tz)}</td><td>${dmy(md.end, pl.tz)}</td></tr>` +
        md.antar.map((ad) => {
          const cu = ad.start.getTime() <= nowT && nowT < ad.end.getTime();
          return `<tr class="ad${cu ? ' cur' : ''}" data-for="${i}" ${curMd ? '' : 'hidden'}><td>&nbsp;&nbsp;${PL(md.lord)}–${PL(ad.lord)}</td><td>${dmy(ad.start, pl.tz)}</td><td>${dmy(ad.end, pl.tz)}</td></tr>`;
        }).join('');
    });
    html += '</table></div>';
    out.innerHTML = html;
    out.querySelectorAll('tr.dl').forEach((r) => r.addEventListener('click', () => {
      out.querySelectorAll(`tr.ad[data-for="${r.dataset.i}"]`).forEach((a) => { a.hidden = !a.hidden; });
    }));
  }

  // North-Indian (diamond) chart. inHouse: house -> [labels]; signOfHouse(h) -> 0..11
  function chartSVG(inHouse, signOfHouse) {
    const NUM = { 1: [150, 128], 2: [75, 62], 3: [62, 79], 4: [128, 154], 5: [62, 228], 6: [75, 246],
      7: [150, 180], 8: [225, 246], 9: [238, 228], 10: [172, 154], 11: [238, 79], 12: [225, 62] };
    const PLC = { 1: [150, 62], 2: [75, 24], 3: [26, 62], 4: [70, 140], 5: [26, 210], 6: [75, 270],
      7: [150, 210], 8: [225, 270], 9: [274, 210], 10: [230, 140], 11: [274, 62], 12: [225, 24] };
    const narrow = { 3: 1, 5: 1, 9: 1, 11: 1 }; // side triangles: one label per line
    let s = `<svg class="chart" viewBox="0 0 300 300" role="img" aria-label="${t('chartLabel')}">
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
    return s + '</svg>';
  }

  setYM(cur.y, cur.m);
  if (lastKundali) renderKundali(lastKundali);

  // shared with vrat.js and calendar-export.js
  window.APP = {
    place, method, methodName, store, hm, localParts, pad, esc, D, t, L, monthName, tithiShort,
    showDay(y, m, d) {
      document.querySelector('.tabs button[data-tab="month"]').click();
      selDay = d; setYM(y, m);
      setTimeout(scrollToDay, 1200);
    },
  };

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
