/* माझे व्रत / My vrats: choose vrats, list the coming ones, and (in the Android app)
 * schedule reminders on the phone itself and feed the home-screen widget.
 * Everything is calculated on the phone; nothing is sent anywhere. */
(function () {
  'use strict';
  const P = window.PANCHANG, APP = window.APP, I = window.I18N;
  const { store, hm, esc, D, pad, t, L } = APP;
  const $ = (id) => document.getElementById(id);

  // vrat key -> festival keys (from panchang.js) that belong to it
  const VRATS = [
    { k: 'ekadashi', keys: ['ekadashi', 'ashadhi', 'kartiki'] },
    { k: 'sankashti', keys: ['sankashti', 'angaraki'] },
    { k: 'vinayaki', keys: ['vinayaki', 'ganesh'] },
    { k: 'pradosh', keys: ['pradosh', 'som_pradosh', 'shani_pradosh'] },
    { k: 'shivratri', keys: ['shivratri', 'mahashivratri'] },
    { k: 'purnima', keys: ['purnima'] },
    { k: 'amavasya', keys: ['amavasya'] },
    { k: 'festival', keys: null },
  ];
  const VRAT_KEYS = new Set([].concat(...VRATS.filter((v) => v.keys).map((v) => v.keys)));
  const DAYS_AHEAD = 90;
  const label = (v) => (v.k === 'festival' ? t('vFestivals') : I.festName(v.k));

  // ---------- settings ----------
  const cfg = Object.assign({ sel: ['ekadashi', 'sankashti'], tEve: '19:00', onMorn: true, tMorn: '06:00',
    onBreak: true, onRepeat: true }, store.get('vrat', {}));
  const save = () => store.set('vrat', cfg);

  $('vratChecks').innerHTML = VRATS.map((v) =>
    `<label><input type="checkbox" value="${v.k}"${cfg.sel.includes(v.k) ? ' checked' : ''}> ${esc(label(v))}</label>`).join('');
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
  const dayLabel = (d) => `${L().vaarShort[d.weekday]}, ${D(d.d)} ${L().gregShort[d.m - 1]}`;

  // names of the chosen vrats/festivals on a day, in the current language
  function namesFor(d) {
    const out = [];
    for (const v of VRATS) {
      if (!cfg.sel.includes(v.k)) continue;
      if (v.k === 'festival') {
        d.festivals.filter((f) => !VRAT_KEYS.has(f) && !f.startsWith('sankranti:')).forEach((f) => out.push(I.festName(f)));
        continue;
      }
      if (!d.vrats.includes(v.k)) continue;
      const f = d.festivals.find((x) => v.keys.includes(x));
      out.push(I.festName(f || v.k));
    }
    return Array.from(new Set(out));
  }

  let days = [], events = [], pl = null, computeToken = 0;
  function compute() {
    pl = APP.place();
    if (!pl) return false;
    const n = APP.localParts(new Date(), pl.tz);
    days = P.range(n.y, n.m, n.d, DAYS_AHEAD, pl, APP.method());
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
    if (e.parana) bits.push(t('parana', { d: dayLabel(e.next), a: hm(e.parana.start, pl.tz), b: hm(e.parana.end, pl.tz) }));
    if (e.moonrise) bits.push(t('moonrise', { t: hm(e.moonrise, pl.tz) }));
    return bits.join(' · ');
  }

  function renderList() {
    const box = $('vratList');
    if (!cfg.sel.length) { box.innerHTML = `<p class="muted">${t('vNone')}</p>`; return; }
    if (!events.length) { box.innerHTML = `<p class="muted">${t('vNoneAhead')}</p>`; return; }
    const now = Date.now();
    box.innerHTML = events.map((e, i) => {
      const soon = i < 2 && (i === 0 || e.d.sunrise.getTime() - now < 2 * 86400000);
      return `<div class="vrow${soon ? ' soon' : ''}" data-k="${e.key}">
        <div class="vd"><b>${D(e.d.d)}</b><span>${L().gregShort[e.d.m - 1]} · ${L().vaarShort[e.d.weekday]}</span></div>
        <div class="vt"><b>${esc(e.title)}</b><div>${esc(APP.monthName(e.d.month))} ${L().paksha[e.d.paksha]} ${I.tithiName(e.d.tithi[0].n)}</div>
        ${extraText(e) ? `<div>${esc(extraText(e))}</div>` : ''}</div></div>`;
    }).join('') + `<p class="muted">${esc(t('vListNote', { p: pl.name, m: APP.methodName() }))}</p>`;
    box.querySelectorAll('.vrow').forEach((r) => r.addEventListener('click', () => {
      const [y, m, d] = r.dataset.k.split('-').map(Number); APP.showDay(y, m, d);
    }));
  }

  // ---------- Android: notifications and widget ----------
  window.VRAT = { cfg: () => cfg, namesFor };
  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const LN = native ? cap.Plugins.LocalNotifications : null;
  const Prefs = native ? cap.Plugins.Preferences : null;
  const Widget = native ? cap.Plugins.WidgetBridge : null;
  const acked = new Set(store.get('vrat.acked', []));
  const nid = (y, m, d, n) => y * 100000 + m * 1000 + d * 10 + n; // e.g. 2026122014

  function notifications() {
    const list = [];
    const now = Date.now() + 30000;
    for (const e of events) {
      const prev = new Date(Date.UTC(e.d.y, e.d.m - 1, e.d.d - 1));
      const pd = { y: prev.getUTCFullYear(), m: prev.getUTCMonth() + 1, d: prev.getUTCDate() };
      const x = extraText(e);
      const v = e.title;
      const push = (n, when, title, body, actionTypeId) => {
        if (when.getTime() > now) {
          list.push({ id: nid(e.d.y, e.d.m, e.d.d, n), title, body, schedule: { at: when, allowWhileIdle: true },
            extra: { date: e.key }, actionTypeId, smallIcon: 'ic_stat_vrat', channelId: 'vrat' });
        }
      };
      push(1, at(pd, cfg.tEve, pl), t('nEveTitle', { v }), t('nEveBody', { d: dayLabel(e.d), x: x ? x + '.' : '' }), 'vrat-ack');
      if (cfg.onRepeat && !acked.has(e.key) && cfg.tEve < '21:00') {
        push(2, at(pd, '21:00', pl), t('nRepTitle', { v }), t('nRepBody', { x }), 'vrat-ack');
      }
      if (cfg.onMorn) push(3, at(e.d, cfg.tMorn, pl), t('nMornTitle', { v }), t('nMornBody', { x }), 'vrat-ack');
      if (cfg.onBreak && e.parana) {
        push(4, e.parana.start, t('nParTitle'), t('nParBody', { v, a: hm(e.parana.start, pl.tz), b: hm(e.parana.end, pl.tz) }));
      }
      if (cfg.onBreak && e.moonrise) push(5, e.moonrise, t('nMoonTitle', { t: hm(e.moonrise, pl.tz) }), t('nMoonBody', { v }));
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
      const e = events.find((q) => q.key === key(d));
      out[key(d)] = {
        l: dayLabel(d),
        t: `${APP.monthName(d.month)} ${L().paksha[d.paksha]} ${I.tithiName(d.tithi[0].n)}`,
        v: namesFor(d).join(', '),
        x: e ? extraText(e) : '',
      };
    });
    await Prefs.set({ key: 'widget', value: JSON.stringify({ place: pl.name, labels: { today: t('wToday'), tomorrow: t('wTomorrow'), stale: t('wStale') }, days: out }) });
    if (Widget) { try { await Widget.refresh(); } catch (e) { /* widget not added */ } }
  }

  async function notifBox() {
    const box = $('notifBox');
    if (!native) { box.innerHTML = `<p class="muted">${t('nWebOnly')}</p>`; return; }
    const perm = await LN.checkPermissions();
    let exact = { exact_alarm: 'granted' };
    try { exact = await LN.checkExactNotificationSetting(); } catch (e) { /* older Android */ }
    const s = store.get('vrat.scheduled', null);
    let h = '';
    if (perm.display !== 'granted') {
      h += `<p class="warn">${t('nOff')}</p><div class="btns"><button class="primary" id="nAllow">${t('nAllow')}</button></div>`;
    } else {
      h += `<p class="ok">${t('nOn', { n: D(s ? s.count : 0) })}</p>`;
      if (exact.exact_alarm !== 'granted') h += `<p class="warn">${t('nExactWarn')}</p>`;
      h += `<div class="btns"><button id="nTest">${t('nTest')}</button>` +
        (exact.exact_alarm !== 'granted' ? `<button id="nExact">${t('nExact')}</button>` : '') + '</div>';
      h += `<p class="muted">${t('nBattery')}</p>`;
    }
    box.innerHTML = h;
    const on = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
    on('nAllow', async () => { await LN.requestPermissions(); await schedule(); notifBox(); });
    on('nExact', async () => { await LN.changeExactNotificationSetting(); setTimeout(notifBox, 1500); });
    on('nTest', async () => {
      await LN.schedule({ notifications: [{ id: 1, title: t('nTestTitle'), body: t('nTestBody'),
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, actionTypeId: 'vrat-ack', smallIcon: 'ic_stat_vrat',
        channelId: 'vrat', extra: { date: '' } }] });
    });
  }

  async function setupNative() {
    if (!native) return;
    try {
      await LN.createChannel({ id: 'vrat', name: t('nChannel'), description: t('nChannelDesc'), importance: 4, visibility: 1, vibration: true });
    } catch (e) { /* channels need Android 8+ */ }
    await LN.registerActionTypes({ types: [{ id: 'vrat-ack', actions: [{ id: 'ack', title: t('nAck') }] }] });
    LN.addListener('localNotificationActionPerformed', async (a) => {
      const date = a.notification.extra && a.notification.extra.date;
      if (!date) return;
      // a tap on the notification or its button counts as "seen": drop the 9 pm repeat
      acked.add(date); store.set('vrat.acked', Array.from(acked).slice(-60));
      const [y, m, d] = date.split('-').map(Number);
      try { await LN.cancel({ notifications: [{ id: nid(y, m, d, 2) }] }); } catch (e) { /* gone */ }
      if (a.actionId !== 'ack') APP.showDay(y, m, d);
    });
    const perm = await LN.checkPermissions();
    if (perm.display === 'prompt' || perm.display === 'prompt-with-rationale') await LN.requestPermissions();
  }

  function refresh() {
    const token = ++computeToken;
    $('vratList').innerHTML = `<p class="loading">${t('computing')}</p>`;
    setTimeout(async () => {
      if (token !== computeToken) return;
      if (!compute()) { $('vratList').innerHTML = `<p class="loading">${t('choosePlace')}</p>`; return; }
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
