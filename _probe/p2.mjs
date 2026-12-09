import { quote, parseTable, classify } from '../assets/feeview.js';
import { SAMPLE_CLEAN_KO } from '../data/samples.js';
const t = parseTable(SAMPLE_CLEAN_KO);
for (const r of t.rows.slice(0,6)) console.log(r.i, JSON.stringify(r));
const c = classify(t.rows[3]);
console.log(c);
console.log(quote({target:c.target,method:c.method,qty:c.qty,size:c.size,minutes:c.minutes,partial:c.partial,waiver:c.waiver,media:c.media,postage:c.postage}));
