/* Android APK (not from Play Store): on open, read version.json from the website and, if a newer
 * APK is out, show a small banner with a download button. Play Store installs update themselves. */
(() => {
  const WEB_VERSION = '1.2.2';   // bump together with versionName in native/android/app/build.gradle
  const cap = window.Capacitor;
  if (!(cap && cap.isNativePlatform && cap.isNativePlatform())) {
    // website / iPhone: show the web files' version at the bottom of the info tab
    const el = document.getElementById('appVer');
    if (el && window.I18N) el.textContent = window.I18N.t('webVer', { v: WEB_VERSION });
    return;
  }
  const Bridge = cap.Plugins.WidgetBridge;
  const I = window.I18N;
  let URL_JSON = 'https://omkarok2390.github.io/panchang/version.json';
  try { URL_JSON = localStorage.getItem('panchang.update.test') || URL_JSON; } catch (e) { /* private */ }   // testing only
  const LATER_KEY = 'panchang.update.later';   // {code, day}: "नंतर" hides that version for the day

  async function check() {
    if (!Bridge || !Bridge.appVersion) return;
    let me;
    try { me = await Bridge.appVersion(); } catch (e) { return; }   // older APK without the method
    if (me.installer === 'com.android.vending') return;            // Play Store handles updates
    let v;
    try {
      const r = await fetch(URL_JSON.startsWith('data:') ? URL_JSON : URL_JSON + '?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      v = await r.json();
    } catch (e) { return; }                                          // offline: try next time
    if (!v || !(v.versionCode > me.versionCode) || !v.url) return;
    const today = new Date().toDateString();
    try {
      const l = JSON.parse(localStorage.getItem(LATER_KEY) || 'null');
      if (l && l.code === v.versionCode && l.day === today) return;
    } catch (e) { /* ignore */ }
    show(v, today);
  }

  function show(v, today) {
    if (document.getElementById('updBar')) return;
    const lang = I.lang || 'mr';
    const note = (v.notes && (v.notes[lang] || v.notes.mr)) || '';
    const bar = document.createElement('div');
    bar.id = 'updBar';
    bar.className = 'updbar';
    bar.innerHTML = `<b>${I.t('uTitle', { v: v.versionName || '' })}</b>` +
      (note ? `<div>${note.replace(/[<>&]/g, '')}</div>` : '') +
      `<div class="btns"><button class="primary" id="updGo">${I.t('uGo')}</button><button id="updLater">${I.t('uLater')}</button></div>` +
      `<div class="muted">${I.t('uHow')}</div>`;
    document.body.insertBefore(bar, document.querySelector('main'));
    document.getElementById('updGo').addEventListener('click', () => { Bridge.openUrl({ url: v.url }); });
    document.getElementById('updLater').addEventListener('click', () => {
      try { localStorage.setItem(LATER_KEY, JSON.stringify({ code: v.versionCode, day: today })); } catch (e) { /* ignore */ }
      bar.remove();
    });
  }

  // version line at the bottom of the info tab
  (async () => {
    const el = document.getElementById('appVer');
    if (!el || !Bridge || !Bridge.appVersion) return;
    try { const me = await Bridge.appVersion(); el.textContent = I.t('appVer', { v: me.versionName, c: me.versionCode }); } catch (e) { /* old APK */ }
  })();

  setTimeout(check, 3000);   // after the first screen has drawn
})();
