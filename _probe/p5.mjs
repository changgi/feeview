import { analyze, hasText } from '../assets/pseudonym.js';
import { SAMPLE_BAD_KO } from '../data/samples.js';
const r = analyze(SAMPLE_BAD_KO, { asOf: '2026-12-09' });
const row = r.rows[0];
console.log(row.id, JSON.stringify(row.materialRaw), hasText(row.materialRaw), r.rowScore[0]);
