/* Year-long calendar file (.ics) of the chosen vrats, for iPhone (and any
 * calendar app). The phone's own Calendar then gives the reminders, even when
 * this app is closed. Two extra entries near the end remind the user to add
 * the next year. */
(function () {
  'use strict';
  const P = window.PANCHANG, APP = window.APP, V = window.VRAT;
  const { store, hm, D, pad, t: tr, L } = APP;
  const I = window.I18N;
  const $ = (id) => document.getElementById(id);
  const DAY = 86400000;
  // Public address of the app, put in the renewal reminder (empty until published).
  const PUBLIC_URL = 'https://omkarok2390.github.io/panchang/';

  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());

  // ---------- iCalendar helpers ----------
  const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ymd = (y, m, d) => `${y}${pad(m)}${pad(d)}`;
  const enc = new TextEncoder();
  // lines are at most 75 bytes; longer ones continue on the next line after a space
  function fold(line) {
    const out = [];
    let cur = '', bytes = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  const alarm = (trigger, text) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:${trigger}`, `DESCRIPTION:${icsText(text)}`, 'END:VALARM'];

  function allDay(uid, y, m, d, title, desc, alarms, stamp, url) {
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    return ['BEGIN:VEVENT', `UID:${uid}@panchang`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(y, m, d)}`, `DTEND;VALUE=DATE:${ymd(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate())}`,
      `SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(desc)}`, 'TRANSP:TRANSPARENT']
      .concat(url ? [`URL:${url}`] : [], ...alarms, ['END:VEVENT']);
  }
  function timed(uid, start, end, title, desc, alarms, stamp, url) {
    return ['BEGIN:VEVENT', `UID:${uid}@panchang`, `DTSTAMP:${stamp}`, `DTSTART:${utc(start)}`, `DTEND:${utc(end)}`,
      `SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(desc)}`, 'TRANSP:TRANSPARENT']
      .concat(url ? [`URL:${url}`] : [], ...alarms, ['END:VEVENT']);
  }
  // a local clock time on a civil date at the place, as a Date
  const localAt = (y, m, d, hhmm, tz) => new Date(Date.UTC(y, m - 1, d, ...hhmm.split(':').map(Number)) - tz * 3600000);
  const AT_START = 'PT0M';

  // ---------- build the file ----------
  async function build(progress) {
    const pl = APP.place(), mode = APP.method(), cfg = V.cfg();
    const t0 = APP.localParts(new Date(), pl.tz);
    // the year, month by month so the screen can show progress
    const days = [];
    let y = t0.y, m = t0.m;
    for (let i = 0; i < 14; i++) {
      progress(i);
      await new Promise((r) => setTimeout(r, 0));
      days.push(...P.month(y, m, pl, mode));
      m++; if (m > 12) { m = 1; y++; }
    }
    const startIdx = days.findIndex((d) => d.y === t0.y && d.m === t0.m && d.d === t0.d);
    const endDate = new Date(Date.UTC(t0.y + 1, t0.m - 1, t0.d)); // one year
    const span = days.slice(startIdx).filter((d) => Date.UTC(d.y, d.m - 1, d.d) < endDate.getTime());
    const stamp = utc(new Date());
    const now = Date.now();
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Panchang//Vrat//MR', 'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(tr('calName'))}`];
    let count = 0, last = null;
    span.forEach((d, i) => {
      const names = V.namesFor(d);
      if (!names.length) return;
      count++; last = d;
      const title = names.join(', ');
      const k = `${d.y}${pad(d.m)}${pad(d.d)}`;
      const nextDay = days[startIdx + i + 1];
      let extra = '';
      let par = null;
      if (d.vrats.includes('ekadashi') && cfg.sel.includes('ekadashi') && nextDay) {
        par = P.parana(d, nextDay, mode);
        extra = tr('parana', { d: `${D(nextDay.d)} ${L().gregShort[nextDay.m - 1]}`, a: hm(par.start, pl.tz), b: hm(par.end, pl.tz) });
      }
      const moon = d.vrats.includes('sankashti') && cfg.sel.includes('sankashti') ? d.moonrise : null;
      if (moon) extra = tr('moonrise', { t: hm(moon, pl.tz) });
      const desc = `${APP.monthName(d.month)} ${L().paksha[d.paksha]} ${I.tithiName(d.tithi[0].n)}. ${extra}\n${tr('calDesc', { p: pl.name, m: APP.methodName() })}`;
      // the vrat day itself (no alert), plus the reminders as their own timed entries:
      // iPhone keeps the alerts of timed entries reliably and shows them on their own day
      lines.push(...allDay(`vrat-${k}`, d.y, d.m, d.d, `🙏 ${title}`, desc, [], stamp));
      const eve = localAt(d.y, d.m, d.d - 1, cfg.tEve, pl.tz);
      if (eve.getTime() > now) {
        lines.push(...timed(`eve-${k}`, eve, new Date(eve.getTime() + 15 * 60000), tr('calEve', { v: title }),
          tr('calEveDesc', { x: extra ? extra + '.' : '' }), [alarm(AT_START, `${tr('calEve', { v: title })} ${extra}`)], stamp));
      }
      if (cfg.onMorn) {
        const morn = localAt(d.y, d.m, d.d, cfg.tMorn, pl.tz);
        if (morn.getTime() > now) {
          lines.push(...timed(`morn-${k}`, morn, new Date(morn.getTime() + 15 * 60000), tr('calMorn', { v: title }),
            tr('calMornDesc', { x: extra }), [alarm(AT_START, `${tr('calMorn', { v: title })} ${extra}`)], stamp));
        }
      }
      if (par) {
        lines.push(...timed(`parana-${k}`, par.start, par.end, tr('calPar', { v: title }),
          tr('calParDesc'), cfg.onBreak ? [alarm(AT_START, tr('calParAlert', { v: title }))] : [], stamp));
      }
      if (moon) {
        lines.push(...timed(`moon-${k}`, moon, new Date(moon.getTime() + 15 * 60000), tr('calMoon', { v: title }),
          tr('calMoonDesc'), cfg.onBreak ? [alarm(AT_START, tr('calMoonAlert', { v: title }))] : [], stamp));
      }
    });
    // renewal reminders: 15 and 3 days before the year ends
    const endY = endDate.getUTCFullYear(), endM = endDate.getUTCMonth() + 1, endD = endDate.getUTCDate();
    const lastText = tr('calRenewDesc', { d: D(`${endD}/${endM}/${endY}`) }) +
      (PUBLIC_URL ? `\n${PUBLIC_URL}` : '');
    for (const before of [15, 3]) {
      const r = new Date(endDate.getTime() - before * DAY);
      const r10 = localAt(r.getUTCFullYear(), r.getUTCMonth() + 1, r.getUTCDate(), '10:00', pl.tz);
      lines.push(...timed(`renew-${before}-${endY}${pad(endM)}${pad(endD)}`, r10, new Date(r10.getTime() + 15 * 60000),
        tr('calRenew'), lastText, [alarm(AT_START, tr('calRenewAlert'))], stamp, PUBLIC_URL));
    }
    lines.push('END:VCALENDAR');
    return { text: lines.map(fold).join('\r\n') + '\r\n', count, until: `${endY}-${pad(endM)}-${pad(endD)}` };
  }

  // ---------- button and banner ----------
  function box() {
    const el = $('calBox');
    if (!el) return;
    if (native) {
      el.innerHTML = `<p class="muted">${tr('calNative')}</p>`;
      return;
    }
    const until = store.get('vrat.calUntil', null);
    let banner = '';
    if (until) {
      const left = Math.round((Date.parse(until) - Date.now()) / DAY);
      const [yy, mm, dd] = until.split('-').map(Number);
      const dt = `${D(dd)}/${D(mm)}/${D(yy)}`;
      banner = left <= 30 ? `<p class="warn"><b>${tr('calEnding', { d: dt })}</b></p>` : `<p class="ok">${tr('calUntil', { d: dt })}</p>`;
    }
    el.innerHTML = banner +
      `<p class="muted">${tr('calExplain')}</p>` +
      `<div class="btns"><button class="primary" id="calBtn">${tr('calBtn')}</button></div>` +
      `<p class="muted">${tr('calRedo')}</p>`;
    $('calBtn').addEventListener('click', async () => {
      const btn = $('calBtn');
      btn.disabled = true;
      try {
        const res = await build((i) => { btn.textContent = tr('calWorking', { i: D(i + 1) }); });
        const blob = new Blob([res.text], { type: 'text/calendar;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'panchang-vrat.ics';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        store.set('vrat.calUntil', res.until);
        window.__lastIcs = res; // for testing
        box();
        const ok = document.createElement('p');
        ok.className = 'ok';
        ok.textContent = tr('calDone', { n: D(res.count) });
        $('calBox').prepend(ok);
      } catch (e) {
        btn.disabled = false; btn.textContent = tr('calBtn');
        alert(tr('calError', { e: e.message }));
      }
    });
  }
  document.addEventListener('panchang:vrat-changed', box);
  box();
})();
