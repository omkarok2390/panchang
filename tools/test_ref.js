const P = require('../panchang.js');
const place = { lat: 18.5204, lon: 73.8567, tz: 5.5 };
const f = (d) => d ? new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '-';
const [y, m, mode] = [+process.argv[2], +process.argv[3], process.argv[4] || 'lahiri'];
const t0 = Date.now();
const days = P.month(y, m, place, mode);
console.error('ms', Date.now() - t0);
for (const d of days) {
  console.log(d.d, d.vaar, 'rise', f(d.sunrise).slice(11), 'set', f(d.sunset).slice(11),
    '|', d.month.name, d.tithi.map(t => t.name + '@' + f(t.end)).join(' > '),
    '|', d.nak.map(t => t.name + '@' + f(t.end)).join(' > '), '|', d.shaka, d.samvatsar, '|', d.festivals.join(', '));
}
