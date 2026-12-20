// Every named festival should come once a year; also report the old wrong cases.
const P = require('../panchang.js');
const pl = { lat: 18.52, lon: 73.86, tz: 5.5 };
const named = ['gudi','ramnavami','hanuman','akshaya','vatpurnima','ashadhi','gurupurnima','nagpanchami','rakhi','janmashtami','hartalika','ganesh','anant','ghatasthapana','dasara','kojagiri','dhanteras','narak','lakshmi','balipratipada','bhaubeej','kartiki','tripurari','datta','vasant','mahashivratri','holi','makar','gopalkala','vasubaras','ganeshjayanti','rathasaptami','bhishmashtami','dhulivandan','rangapanchami','chaitragaur','parashuram','narasimha','buddhapurnima','shanijayanti','rishipanchami','gauriavahan','gauripuja','gaurivisarjan','tulsivivah','champashashthi','gitajayanti'];
const y0 = +process.argv[2], y1 = +process.argv[3];
const odd = [];
const monthly = { sankashti: [], vinayaki: [] };
for (let y = y0; y <= y1; y++) {
  const cnt = {}; const when = {};
  for (let m = 1; m <= 12; m++) for (const d of P.month(y, m, pl, 'lahiri')) {
    for (const f of d.festivals) { cnt[f] = (cnt[f] || 0) + 1; (when[f] = when[f] || []).push(`${d.m}/${d.d}`); }
  }
  for (const k of named) if ((cnt[k] || 0) !== 1) odd.push(`${y} ${k} x${cnt[k] || 0} ${(when[k] || []).join(',')}`);
  const sk = (cnt.sankashti || 0) + (cnt.angaraki || 0), vn = (cnt.vinayaki || 0) + (cnt.ganesh || 0);
  monthly.sankashti.push(`${y}:${sk}`); monthly.vinayaki.push(`${y}:${vn}`);
}
console.log(odd.join('\n') || 'all named festivals once a year');
console.log('sankashti per year', monthly.sankashti.join(' '));
console.log('vinayaki per year', monthly.vinayaki.join(' '));
