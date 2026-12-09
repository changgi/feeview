import { analyze, quote } from '../assets/feeview.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN } from '../data/samples.js';
for (const [name, txt] of [['badKO',SAMPLE_BAD_KO],['cleanKO',SAMPLE_CLEAN_KO],['badEN',SAMPLE_BAD_EN]]) {
  const r = analyze(txt);
  console.log('==',name, r.ok, r.score, r.grade, JSON.stringify(r.axes), JSON.stringify(r.stats));
  if (r.ok) {
    for (const rs of r.rowScore) console.log(rs.i, rs.computed, rs.claimed, rs.diff, rs.score, JSON.stringify(rs));
    for (const f of r.findings) console.log('F', f.code, f.severity, f.rows, JSON.stringify(f.data));
  } else console.log(r);
}
