// Paste-able browser check: opens every tab (KP method, kundali filled) and lists
// anything wider than the screen or scrolling sideways. Returns a report object.
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const W = document.documentElement.clientWidth;
  const out = { width: W, pageScroll: 0, outside: [], sideScroll: [] };
  const m = document.getElementById('method'); m.value = 'kp'; m.dispatchEvent(new Event('change'));
  await wait(1500);
  const check = (tab) => {
    out.pageScroll = Math.max(out.pageScroll, document.documentElement.scrollWidth - W);
    document.querySelectorAll('section.tab:not([hidden]) *, header *, .settings *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || getComputedStyle(el).visibility === 'hidden') return;
      if (r.right > W + 0.5 || r.left < -0.5) {
        out.outside.push(`${tab}: <${el.tagName.toLowerCase()} class="${el.className && el.className.baseVal === undefined ? el.className : ''}"> ${Math.round(r.left)}..${Math.round(r.right)} "${(el.textContent || '').trim().slice(0, 25)}"`);
      }
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible' && el.tagName !== 'SELECT' && el.tagName !== 'INPUT') {
        out.sideScroll.push(`${tab}: <${el.tagName.toLowerCase()} class="${el.className}"> ${el.scrollWidth}>${el.clientWidth}`);
      }
    });
  };
  const tab = async (name) => { document.querySelector(`.tabs button[data-tab="${name}"]`).click(); await wait(400); };
  await tab('month');
  document.querySelector('.cell[data-d="20"]').click(); await wait(400); check('month');
  await tab('vrat'); await wait(3500); check('vrat');
  await tab('kundali');
  document.getElementById('kname').value = 'चाचणी नाव';
  document.getElementById('kdate').value = '1990-05-15'; document.getElementById('ktime').value = '10:30';
  document.getElementById('kform').requestSubmit(); await wait(800);
  document.querySelectorAll('tr.dl').forEach((r) => r.click()); await wait(200); check('kundali');
  await tab('info'); check('info');
  await tab('month');
  out.outside = Array.from(new Set(out.outside)).slice(0, 15);
  out.sideScroll = Array.from(new Set(out.sideScroll)).slice(0, 15);
  return out;
})();
