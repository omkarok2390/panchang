const P = require('../panchang.js');
const place = { lat: 18.5204, lon: 73.8567, tz: 5.5 };
const y = +process.argv[2];
const want = new RegExp(process.argv[3] || '.');
let lastMonth = '';
for (let m = 1; m <= 12; m++) for (const d of P.month(y, m, place, 'lahiri')) {
  if (d.month.name !== lastMonth) { console.log(`${y}-${m}-${d.d} month starts: ${d.month.name} shaka ${d.shaka} ${d.samvatsar}`); lastMonth = d.month.name; }
  const f = d.festivals.filter(x => want.test(x));
  if (f.length) console.log(`${y}-${m}-${d.d} ${d.vaar}: ${f.join(', ')}`);
}
