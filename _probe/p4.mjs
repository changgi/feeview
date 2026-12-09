import { parseTable, classify } from '../assets/pseudonym.js';
import { SAMPLE_BAD_KO } from '../data/samples.js';
const t = parseTable(SAMPLE_BAD_KO);
console.log(JSON.stringify(classify(t.rows[0], new Date('2026-12-09T12:00:00Z')), null, 0));
