global.window = {}; global.localStorage = { getItem: () => null, setItem() {} };
require('../i18n.js'); const I = window.I18N; I.set('en');
const P = require('../panchang.js');
const pl = { lat: 18.52, lon: 73.86, tz: 5.5 };
const y = +process.argv[2];
const skip = new Set(['ekadashi', 'purnima', 'amavasya', 'pradosh', 'som_pradosh', 'shani_pradosh', 'shivratri', 'vinayaki', 'sankashti']);
const out = [];
for (let m = 1; m <= 12; m++) for (const d of P.month(y, m, pl, 'lahiri'))
  for (const f of d.festivals) if (!skip.has(f) && !f.startsWith('sankranti:')) out.push(`${d.m}/${d.d} ${I.festName(f)}`);
console.log(out.join(' | '));
