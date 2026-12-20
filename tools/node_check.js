const K = require('../kp-engine.js');
const date = new Date(Date.UTC(2026, 11, 20, 1, 31)); // ~07:01 IST
for (const [ayan, node] of [['lahiri', 'true'], ['kp', 'mean'], ['kp', 'true']]) {
  const c = K.chart({ year: 2026, month: 12, day: 20, hour: 7, minute: 1, second: 0, tz: 5.5, lat: 18.52, lon: 73.86, ayan, node, light: true });
  const f = (q) => `${q.sign + 1}:${q.signDeg.toFixed(4)}`;
  console.log(ayan, node, 'Ra', f(c.planets.Ra), 'Mo', f(c.planets.Mo), 'Sa', f(c.planets.Sa));
}
