/* माझे व्रत: choose vrats, list the coming ones, and (in the Android app)
 * schedule reminders on the phone itself and feed the home-screen widget.
 * Everything is calculated on the phone; nothing is sent anywhere. */
(function () {
  'use strict';
  const P = window.PANCHANG, APP = window.APP;
  const { store, hm, esc, D, pad, WD_SHORT, MONTHS_EN } = APP;
  const $ = (id) => document.getElementById(id);

  const VRATS = [
    { k: 'ekadashi', n: 'एकादशी', re: /एकादशी/ },
    { k: 'sankashti', n: 'संकष्टी चतुर्थी', re: /संकष्टी/ },
    { k: 'vinayaki', n: 'विनायकी चतुर्थी', re: /विनायकी|गणेश चतुर्थी/ },
    { k: 'pradosh', n: 'प्रदोष', re: /प्रदोष/ },
    { k: 'shivratri', n: 'मासिक शिवरात्री', re: /शिवरात्री/ },
    { k: 'purnima', n: 'पौर्णिमा', re: /पौर्णिमा/ },
    { k: 'amavasya', n: 'अमावास्या', re: /अमावास्या/ },
    { k: 'festival', n: 'मोठे सण', re: null },
  ];
  const DAYS_AHEAD = 90;
  const MON_SHORT = MONTHS_EN.map((m) => m.slice(0, 4).replace(/्$/, ''));

  // ---------- settings ----------
  const cfg = Object.assign({ sel: ['ekadashi', 'sankashti'], tEve: '19:00', onMorn: true, tMorn: '06:00',
    onBreak: true, onRepeat: true }, store.get('vrat', {}));
  const save = () => store.set('vrat', cfg);

  $('vratChecks').innerHTML = VRATS.map((v) =>
    `<label><input type="checkbox" value="${v.k}"${cfg.sel.includes(v.k) ? ' checked' : ''}> ${v.n}</label>`).join('');
  $('tEve').value = cfg.tEve; $('tMorn').value = cfg.tMorn;
  $('onMorn').checked = cfg.onMorn; $('onBreak').checked = cfg.onBreak; $('onRepeat').checked = cfg.onRepeat;

  function readForm() {
    cfg.sel = Array.from(document.querySelectorAll('#vratChecks input:checked')).map((x) => x.value);
    cfg.tEve = $('tEve').value || '19:00'; cfg.tMorn = $('tMorn').value || '06:00';
    cfg.onMorn = $('onMorn').checked; cfg.onBreak = $('onBreak').checked; cfg.onRepeat = $('onRepeat').checked;
    save(); refresh();
    document.dispatchEvent(new Event('panchang:vrat-changed'));
  }
  document.querySelectorAll('#tab-vrat input').forEach((el) => el.addEventListener('change', readForm));
  document.addEventListener('panchang:settings', () => refresh());

  // ---------- the coming vrats ----------
  const key = (d) => `${d.y}-${pad(d.m)}-${pad(d.d)}`;
  const at = (d, hhmm, pl) => { const [h, m] = hhmm.split(':').map(Number); return new Date(Date.UTC(d.y, d.m - 1, d.d, h, m) - pl.tz * 3600000); };
  const dayLabel = (d) => `${WD_SHORT[d.weekday]}, ${D(d.d)} ${MON_SHORT[d.m - 1]}`;

  function namesFor(d) {
    const out = [];
    for (const v of VRATS) {
      if (!cfg.sel.includes(v.k)) continue;
      if (v.k === 'festival') {
        d.festivals.filter((f) => !VRATS.some((x) => x.re && x.re.test(f)) && (!/संक्रांत/.test(f) || /मकर/.test(f)))
          .forEach((f) => out.push(f));
        continue;
      }
      if (!d.vrats.includes(v.k)) continue;
      const f = d.festivals.find((x) => v.re.test(x));
      out.push(f || v.n);
    }
    return Array.from(new Set(out));
  }

  let days = [], events = [], pl = null, computeToken = 0;
  function compute() {
    pl = APP.place();
    if (!pl) return false;
    const t = APP.localParts(new Date(), pl.tz);
    days = P.range(t.y, t.m, t.d, DAYS_AHEAD, pl, APP.method());
    events = [];
    days.slice(0, DAYS_AHEAD).forEach((d, i) => {
      const names = namesFor(d);
      if (!names.length) return;
      const e = { d, names, title: names.join(', '), key: key(d) };
      if (d.vrats.includes('ekadashi') && cfg.sel.includes('ekadashi') && days[i + 1]) {
        e.parana = P.parana(d, days[i + 1], APP.method());
        e.next = days[i + 1];
      }
      if (d.vrats.includes('sankashti') && cfg.sel.includes('sankashti')) e.moonrise = d.moonrise;
      events.push(e);
    });
    return true;
  }

  function extraText(e) {
    const bits = [];
    if (e.parana) bits.push(`पारणे: ${dayLabel(e.next)}, ${hm(e.parana.start, pl.tz)}–${hm(e.parana.end, pl.tz)}`);
    if (e.moonrise) bits.push(`चंद्रोदय: ${hm(e.moonrise, pl.tz)}`);
    return bits.join(' · ');
  }

  function renderList() {
    const box = $('vratList');
    if (!cfg.sel.length) { box.innerHTML = '<p class="muted">वर किमान एक व्रत निवडा.</p>'; return; }
    if (!events.length) { box.innerHTML = '<p class="muted">पुढच्या ९० दिवसांत निवडलेलं व्रत नाही.</p>'; return; }
    const now = Date.now();
    box.innerHTML = events.map((e, i) => {
      const soon = i === 0 || e.d.sunrise.getTime() - now < 2 * 86400000;
      return `<div class="vrow${soon && i < 2 ? ' soon' : ''}" data-k="${e.key}">
        <div class="vd"><b>${D(e.d.d)}</b><span>${MON_SHORT[e.d.m - 1]} · ${WD_SHORT[e.d.weekday]}</span></div>
        <div class="vt"><b>${esc(e.title)}</b><div>${e.d.month.name} ${e.d.paksha} ${esc(e.d.tithi[0].name)}</div>
        ${extraText(e) ? `<div>${extraText(e)}</div>` : ''}</div></div>`;
    }).join('') + `<p class="muted">${esc(pl.name)} च्या वेळा, ${APP.methodName()} पद्धत. एकादशी स्मार्त नियमाने (सूर्योदयाची तिथी); पारणे = हरिवासर संपल्यानंतर, प्रातःकाळात.</p>`;
    box.querySelectorAll('.vrow').forEach((r) => r.addEventListener('click', () => {
      const [y, m, d] = r.dataset.k.split('-').map(Number); APP.showDay(y, m, d);
    }));
  }

  window.VRAT = { cfg: () => cfg, namesFor };

  // ---------- Android: notifications and widget ----------
  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const LN = native ? cap.Plugins.LocalNotifications : null;
  const Prefs = native ? cap.Plugins.Preferences : null;
  const Widget = native ? cap.Plugins.WidgetBridge : null;
  const acked = new Set(store.get('vrat.acked', []));

  function notifications() {
    const list = [];
    const now = Date.now() + 30000;
    const id = (e, n) => e.d.y * 100000 + e.d.m * 1000 + e.d.d * 10 + n; // e.g. 2026122014
    for (const e of events) {
      const prev = new Date(Date.UTC(e.d.y, e.d.m - 1, e.d.d - 1));
      const pd = { y: prev.getUTCFullYear(), m: prev.getUTCMonth() + 1, d: prev.getUTCDate() };
      const extra = extraText(e);
      const data = { date: e.key };
      const push = (n, when, title, body, actionTypeId) => {
        if (when.getTime() > now) list.push({ id: id(e, n), title, body, schedule: { at: when, allowWhileIdle: true },
          extra: data, actionTypeId, smallIcon: 'ic_stat_vrat', channelId: 'vrat' });
      };
      push(1, at(pd, cfg.tEve, pl), `उद्या ${e.title} 🙏`,
        `उद्या ${dayLabel(e.d)}. ${extra ? extra + '.' : ''} तयारी करून ठेवा.`, 'vrat-ack');
      if (cfg.onRepeat && !acked.has(e.key) && cfg.tEve < '21:00') {
        push(2, at(pd, '21:00', pl), `आठवण: उद्या ${e.title}`, `संध्याकाळची सूचना पाहिली नाही म्हणून पुन्हा सांगतोय. ${extra}`, 'vrat-ack');
      }
      if (cfg.onMorn) push(3, at(e.d, cfg.tMorn, pl), `आज ${e.title} 🙏`,
        `आज उपवास आहे — चहा-नाश्त्याआधी लक्षात ठेवा. ${extra}`, 'vrat-ack');
      if (cfg.onBreak && e.parana) push(4, e.parana.start, 'पारण्याची वेळ झाली',
        `${e.title}: आता ${hm(e.parana.start, pl.tz)} ते ${hm(e.parana.end, pl.tz)} मध्ये उपवास सोडा.`);
      if (cfg.onBreak && e.moonrise) push(5, e.moonrise, `चंद्रोदय झाला (${hm(e.moonrise, pl.tz)})`,
        `${e.title}: चंद्रदर्शन करून उपवास सोडू शकता.`);
    }
    return list;
  }

  async function schedule() {
    if (!native) return;
    const perm = await LN.checkPermissions();
    if (perm.display !== 'granted') return;
    const pending = await LN.getPending();
    if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    const list = notifications();
    for (let i = 0; i < list.length; i += 50) await LN.schedule({ notifications: list.slice(i, i + 50) });
    store.set('vrat.scheduled', { at: Date.now(), count: list.length });
  }

  async function feedWidget() {
    if (!native || !Prefs) return;
    const out = {};
    days.forEach((d) => {
      const names = namesFor(d);
      out[key(d)] = {
        l: `${WD_SHORT[d.weekday]}, ${D(d.d)} ${MON_SHORT[d.m - 1]}`,
        t: `${d.month.name} ${d.paksha} ${d.tithi[0].name}`,
        v: names.join(', '),
        x: (() => {
          const e = events.find((q) => q.key === key(d));
          return e ? extraText(e) : '';
        })(),
      };
    });
    await Prefs.set({ key: 'widget', value: JSON.stringify({ place: pl.name, days: out }) });
    if (Widget) { try { await Widget.refresh(); } catch (e) { /* widget not added */ } }
  }

  async function notifBox() {
    const box = $('notifBox');
    if (!native) {
      box.innerHTML = '<p class="muted">सूचना आणि होम-स्क्रीन विजेट फक्त Android ॲपमध्ये चालतात. इथे यादी पाहता येते.</p>';
      return;
    }
    const perm = await LN.checkPermissions();
    let exact = { exact_alarm: 'granted' };
    try { exact = await LN.checkExactNotificationSetting(); } catch (e) { /* older Android */ }
    const s = store.get('vrat.scheduled', null);
    let h = '';
    if (perm.display !== 'granted') {
      h += '<p class="warn">सूचना बंद आहेत.</p><div class="btns"><button class="primary" id="nAllow">सूचना चालू करा</button></div>';
    } else {
      h += `<p class="ok">✓ सूचना चालू. ${s ? D(s.count) + ' सूचना लावून ठेवल्या आहेत (पुढचे ९० दिवस).' : ''}</p>`;
      if (exact.exact_alarm !== 'granted') {
        h += '<p class="warn">अचूक वेळेसाठी "Alarms & reminders" परवानगी द्या, नाहीतर सूचना काही मिनिटं उशिरा येऊ शकते.</p>';
      }
      h += '<div class="btns"><button id="nTest">चाचणी सूचना (५ सेकंदांत)</button>' +
        (exact.exact_alarm !== 'granted' ? '<button id="nExact">अचूक वेळ परवानगी</button>' : '') + '</div>';
      h += '<p class="muted">काही फोनमध्ये (Xiaomi, Vivo, Oppo, Realme) Settings → Apps → पंचांग → Battery → "No restrictions" करा, नाहीतर सूचना उशिरा येतात. ॲप महिन्यातून एकदा तरी उघडा, म्हणजे पुढच्या सूचना लागत राहतील.</p>';
    }
    box.innerHTML = h;
    const on = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
    on('nAllow', async () => { await LN.requestPermissions(); await schedule(); notifBox(); });
    on('nExact', async () => { await LN.changeExactNotificationSetting(); setTimeout(notifBox, 1500); });
    on('nTest', async () => {
      await LN.schedule({ notifications: [{ id: 1, title: 'चाचणी: उद्या एकादशी 🙏', body: 'सूचना बरोबर येत आहेत.',
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, actionTypeId: 'vrat-ack', smallIcon: 'ic_stat_vrat',
        channelId: 'vrat', extra: { date: '' } }] });
    });
  }

  async function setupNative() {
    if (!native) return;
    try {
      await LN.createChannel({ id: 'vrat', name: 'व्रत आठवण', description: 'उपवास आणि सणांच्या आठवणी', importance: 4, visibility: 1, vibration: true });
    } catch (e) { /* channels need Android 8+ */ }
    await LN.registerActionTypes({ types: [{ id: 'vrat-ack', actions: [{ id: 'ack', title: 'हो, लक्षात आलं' }] }] });
    LN.addListener('localNotificationActionPerformed', async (a) => {
      const date = a.notification.extra && a.notification.extra.date;
      if (!date) return;
      // a tap on the notification or its button counts as "seen": drop the 9 pm repeat
      acked.add(date); store.set('vrat.acked', Array.from(acked).slice(-60));
      const [y, m, d] = date.split('-').map(Number);
      const prev = new Date(Date.UTC(y, m - 1, d));
      try { await LN.cancel({ notifications: [{ id: y * 100000 + m * 1000 + d * 10 + 2 }] }); } catch (e) { /* gone */ }
      if (a.actionId !== 'ack') APP.showDay(prev.getUTCFullYear(), prev.getUTCMonth() + 1, prev.getUTCDate());
    });
    const perm = await LN.checkPermissions();
    if (perm.display === 'prompt' || perm.display === 'prompt-with-rationale') {
      await LN.requestPermissions();
    }
  }

  function refresh() {
    const token = ++computeToken;
    $('vratList').innerHTML = '<p class="loading">हिशोब चालू आहे…</p>';
    setTimeout(async () => {
      if (token !== computeToken) return;
      if (!compute()) { $('vratList').innerHTML = '<p class="loading">गाव निवडा.</p>'; return; }
      renderList();
      try { await schedule(); await feedWidget(); } catch (e) { console.error(e); }
      notifBox();
    }, 60);
  }

  (async () => {
    try { await setupNative(); } catch (e) { console.error(e); }
    setTimeout(refresh, 800); // after the month view has drawn
  })();
})();
