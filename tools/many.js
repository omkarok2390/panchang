const K = require('../kp-engine.js');
const out = [];
for (let i = 0; i < 40; i++) {
  const y = 1850 + Math.floor(i * 8.7), mo = 1 + (i * 5) % 12, d = 1 + (i * 7) % 28, h = (i * 3) % 24;
  const c = K.chart({ year: y, month: mo, day: d, hour: h, minute: 0, tz: 5.5, lat: 18.52, lon: 73.86, ayan: 'lahiri', node: 'true', light: true });
  out.push([y, mo, d, h, ...['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra'].map(p => c.planets[p].lon)]);
}
console.log(JSON.stringify(out));
