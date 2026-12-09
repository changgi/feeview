import { parseTable, classify, analyze } from '../assets/feeview.js';
import { SAMPLE_BAD_EN } from '../data/samples.js';
const t=parseTable(SAMPLE_BAD_EN);
const r=t.rows[4]; console.log(JSON.stringify(r));
console.log(classify(r));
console.log(analyze(SAMPLE_BAD_EN).findings.map(f=>f.code+':'+f.severity));
