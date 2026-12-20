// Compare our festival days with reference_dates.json, for each year, both ayanamsa methods.
const P = require('../panchang.js');
const ref = require('./reference_dates.json');
const pl = { lat: 18.5204, lon: 73.8567, tz: 5.5 };
const mode = process.argv[2] || 'lahiri';
let bad = 0, good = 0;
for (const y of Object.keys(ref).filter((k) => /^\d+$/.test(k))) {
  const ours = {}; const ek = [], sk = [];
  for (let m = 1; m <= 12; m++) for (const d of P.month(+y, m, pl, mode)) {
    const md = `${d.m}/${d.d}`;
    for (const f of d.festivals) {
      const k = f === 'angaraki' ? 'sankashti' : f;
      (ours[k] = ours[k] || []).push(md);
    }
    if (d.vrats.includes('ekadashi')) ek.push(md);
    if (d.vrats.includes('sankashti')) sk.push(md);
  }
  for (const [k, v] of Object.entries(ref[y])) {
    if (Array.isArray(v)) {
      const mine = k === 'ekadashi' ? ek : k === 'sankashti' ? sk : (ours[k] || []);
      const miss = v.filter((x) => !mine.includes(x)), extra = mine.filter((x) => !v.includes(x));
      if (miss.length || extra.length) { bad++; console.log(`${y} ${k}: reference-only ${miss.join(',') || '-'} | ours-only ${extra.join(',') || '-'}`); } else good += v.length;
      continue;
    }
    const mine = ours[k] || [];
    if (mine.length === 1 && mine[0] === v) good++; else { bad++; console.log(`${y} ${k}: reference ${v} | ours ${mine.join(',') || 'none'}`); }
  }
}
console.log(`${mode}: ${good} match, ${bad} differ`);
