/*!
 * pseudonym.js — 가명정보 처리·결합·반출 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다. 「개인정보 보호법」(시행 2026. 9. 11., 법률 제21445호)
 *  · 제2조제1호다목·제1호의2 — 가명정보와 가명처리의 정의(추가 정보 없이는 특정 개인을
 *    알아볼 수 없는 정보, 일부 삭제·대체).
 *  · 제21조(파기) — 보유기간 경과·처리 목적 달성·가명정보의 처리 기간 경과 시 지체 없이 파기,
 *    복구 또는 재생되지 아니하도록 조치, 다른 법령에 따라 보존할 때는 분리 보관.
 *  · 제28조의2(가명정보의 처리 등) — 통계작성, 과학적 연구, 공익적 기록보존 등을 위하여
 *    동의 없이 가명정보를 처리할 수 있다. 제3자에게 제공할 때에는 특정 개인을 알아보기 위하여
 *    사용될 수 있는 정보를 포함해서는 안 된다(제2항).
 *  · 제28조의3(가명정보의 결합 제한) — 서로 다른 개인정보처리자 간의 결합은 보호위원회 또는
 *    관계 중앙행정기관의 장이 지정하는 전문기관이 수행한다(제1항). 결합을 수행한 기관 외부로
 *    결합된 정보를 반출하려면 가명정보 또는 같은 법 제58조의2에 해당하는 정보로 처리한 뒤
 *    전문기관의 장의 승인을 받아야 한다(제2항).
 *  · 제28조의4(가명정보에 대한 안전조치의무 등) — 원래의 상태로 복원하기 위한 추가 정보를
 *    별도로 분리하여 보관·관리하는 등 안전성 확보 조치(제1항), 처리기간을 따로 정할 수 있음(제2항),
 *    처리 목적·제3자 제공 시 제공받는 자·처리 기간 등 처리 내용 기록을 작성·보관하고,
 *    가명정보를 파기한 경우에는 파기한 날부터 3년 이상 보관(제3항).
 *  · 제28조의5(가명정보 처리 시 금지의무 등) — 특정 개인을 알아보기 위한 목적으로 처리 금지(제1항),
 *    처리 과정에서 특정 개인을 알아볼 수 있는 정보가 생성되면 즉시 처리를 중지하고 지체 없이
 *    회수·파기(제2항).
 *
 * 이 도구는 대장에 적힌 사실만 센다. 그 처리가 실제로 적법한지, 재식별이 가능한지는 판단하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const MAX_AGE_DAYS = 365;      /* 재식별 점검이 한 해를 넘겼는지 */
export const RECORD_KEEP_YEARS = 3;   /* 제28조의4제3항 — 파기 기록 3년 이상 */

export const AXES = [
  { key: "purpose", ko: "목적·근거", en: "Purpose & basis", max: 12 },
  { key: "record", ko: "처리 기록", en: "Processing record", max: 14 },
  { key: "combine", ko: "결합 경로", en: "Combination path", max: 14 },
  { key: "export", ko: "반출 승인", en: "Export approval", max: 12 },
  { key: "provide", ko: "재식별 정보 배제", en: "No re-identifiers", max: 12 },
  { key: "safety", ko: "안전조치", en: "Safeguards", max: 14 },
  { key: "reident", ko: "재식별 방지", en: "Re-identification", max: 10 },
  { key: "purge", ko: "파기·기간", en: "Destruction", max: 12 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

const COLS = {
  id: ["처리ID", "처리번호", "관리번호", "id", "case id"],
  material: ["자료명", "대상자료", "자료", "데이터셋", "material", "dataset", "data set"],
  purpose: ["처리목적", "목적", "이용목적", "purpose"],
  basis: ["근거조항", "근거", "법적근거", "조항", "basis", "legal basis"],
  processor: ["처리자", "기관", "담당기관", "processor", "controller"],
  periodEnd: ["처리기간종료", "처리기간", "종료일", "기간종료", "period end", "period ends", "retention end"],
  combine: ["결합여부", "결합", "결합방법", "combine", "combination"],
  agency: ["결합기관", "전문기관", "결합전문기관", "agency", "combining agency"],
  exportOk: ["반출승인일", "반출승인", "반출", "export approved", "export approval"],
  receiver: ["제공받는자", "제공처", "받는자", "recipient"],
  strip: ["재식별정보배제", "식별정보배제", "배제", "stripped", "re-identifiers removed"],
  separate: ["추가정보분리", "분리보관", "분리", "additional info separated", "separate", "separated"],
  encrypt: ["암호화", "암호", "encryption", "encrypted"],
  check: ["재식별점검일", "재식별점검", "점검일", "re-identification check", "re-id check", "check date"],
  pledge: ["재식별서약", "서약", "서약서", "pledge"],
  purgeOn: ["파기일", "파기일자", "파기", "destroyed on", "destruction date"],
  method: ["파기방법", "방법", "method", "destruction method"],
  record: ["처리기록", "기록작성", "기록", "record", "processing record"],
  keep: ["파기기록보관", "기록보관", "보관연한", "record kept", "keep record", "record retention"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.material === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      material: pick("material"),
      purposeRaw: pick("purpose"),
      basisRaw: pick("basis"),
      processorRaw: pick("processor"),
      periodEndRaw: pick("periodEnd"),
      combineRaw: pick("combine"),
      agencyRaw: pick("agency"),
      exportRaw: pick("exportOk"),
      receiverRaw: pick("receiver"),
      stripRaw: pick("strip"),
      separateRaw: pick("separate"),
      encryptRaw: pick("encrypt"),
      checkRaw: pick("check"),
      pledgeRaw: pick("pledge"),
      purgeRaw: pick("purgeOn"),
      methodRaw: pick("method"),
      recordRaw: pick("record"),
      keepRaw: pick("keep"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function purposeKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/통계|statistic/.test(s)) return "statistics";
  if (/연구|research|study/.test(s)) return "research";
  if (/기록\s*보존|보존|archiv|preserv/.test(s)) return "archives";
  return "other";
}

export function combineKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "alone";
  if (/전문기관|전문\s*기관|agency/.test(s)) return "agency";
  if (/직접|자체|당사|direct|self/.test(s)) return "direct";
  if (/내부|같은\s*처리자|자체\s*내부|internal|own/.test(s)) return "internal";
  if (/단독|없|미해당|alone|none|single/.test(s)) return "alone";
  return "unclear";
}

export function exportKind(raw) {
  const s = low(raw);
  if (!s) return "none";
  if (/미승인|승인\s*없|반려|거절|not approved|rejected/.test(s)) return "unapproved";
  if (/반출\s*없|없음|미반출|none|no export|n\/a/.test(s)) return "none";
  if (parseDate(raw)) return "approved";
  return "other";
}

export function yesNo(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/^\s*(no|n|not set|false|off)\s*$/i.test(s) || /아니|미설정|미적용|없/.test(s) || /\bno\b|not set|not applied/.test(s)) return false;
  if (NONE.test(s)) return null;
  if (/예|설정|적용|있|yes|set|on|y/.test(s)) return true;
  return null;
}

export function recordKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/미작성|작성\s*안|없|no record|missing|none|not kept/.test(s)) return "missing";
  if (/작성|완료|있|예|kept|yes|done/.test(s)) return "kept";
  return null;
}

export function keepKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/3\s*년|3년|three years|3\s*year/.test(s)) return "three";
  if (/없|미보관|none|no/.test(s)) return "none";
  return "other";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function parseAsOf(v) {
  if (v instanceof Date) return v;
  const d = parseDate(v);
  return d || parseDate(RULE_DATE);
}

const DAY = 86400000;
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classify(row, asOf) {
  const now = asOf || parseAsOf();
  const purpose = purposeKind(row.purposeRaw);
  const combine = combineKind(row.combineRaw);
  const exportState = exportKind(row.exportRaw);
  const periodEnd = parseDate(row.periodEndRaw);
  const check = parseDate(row.checkRaw);
  const purge = parseDate(row.purgeRaw);
  const provides = hasText(row.receiverRaw);
  const record = recordKind(row.recordRaw);
  const keep = keepKind(row.keepRaw);
  const periodOver = periodEnd && daysBetween(periodEnd, now) !== null && daysBetween(periodEnd, now) > 0;
  return {
    purpose, combine, exportState, periodEnd, check, purge, provides, record, keep, periodOver,
    purposeBad: purpose === null || purpose === "other",
    basisBad: !hasText(row.basisRaw),
    recordBad: record !== "kept",
    combineDirect: combine === "direct",
    combineAgencyMissing: combine === "agency" && !hasText(row.agencyRaw),
    combineUnclear: combine === "unclear",
    exportUnapproved: combine === "agency" && (exportState === "unapproved" || exportState === "other"),
    reidIncluded: provides && yesNo(row.stripRaw) === false,
    provideBlank: provides && yesNo(row.stripRaw) === null,
    separateBad: yesNo(row.separateRaw) !== true,
    encryptBad: yesNo(row.encryptRaw) !== true,
    pledgeBad: yesNo(row.pledgeRaw) !== true,
    checkBad: !check || (daysBetween(check, now) !== null && daysBetween(check, now) > MAX_AGE_DAYS),
    purgeLate: periodOver && !purge,
    methodBad: !!purge && !hasText(row.methodRaw),
    keepBad: !!purge && keep !== "three",
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const asOf = parseAsOf(opts.asOf);
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r, asOf);

    /* 1 — 목적·근거 */
    applicable.purpose++;
    if (!hasText(r.purposeRaw)) { flag("purpose", r.i); add("purpose_missing", "high", r.i); }
    else if (c.purpose === "other") { flag("purpose", r.i); add("purpose_other", "high", r.i, { sample: r.purposeRaw }); }
    if (c.basisBad) { flag("purpose", r.i); add("basis_missing", "med", r.i); }

    /* 2 — 처리 기록 */
    applicable.record++;
    if (c.recordBad) { add("record_missing", "med", r.i); flag("record", r.i); }
    if (c.keepBad) { flag("record", r.i); add("keep3y_missing", "med", r.i); }
    if (r.i && !hasText(r.material)) { /* 자료명은 식별에서 본다 */ }

    /* 3 — 결합 경로 (단독 처리면 묻지 않는다) */
    if (c.combine !== "alone") {
      applicable.combine++;
      if (c.combineDirect) { add("combine_direct", "high", r.i); flag("combine", r.i); }
      else if (c.combineAgencyMissing) { add("combine_agency_missing", "high", r.i); flag("combine", r.i); }
      else if (c.combineUnclear) { add("combine_unclear", "low", r.i, { sample: r.combineRaw }); flag("combine", r.i); }
    }

    /* 4 — 반출 승인 (전문기관 결합의 반출에만 묻는다) */
    if (c.combine === "agency" && c.exportState !== "none") {
      applicable.export++;
      if (c.exportState === "unapproved") { add("export_unapproved", "high", r.i); flag("export", r.i); }
      else if (c.exportState === "other") { add("export_unclear", "med", r.i, { sample: r.exportRaw }); flag("export", r.i); }
    }

    /* 5 — 재식별 정보 배제 (제3자 제공에만 묻는다) */
    if (c.provides) {
      applicable.provide++;
      if (c.reidIncluded) { add("reid_included", "high", r.i); flag("provide", r.i); }
      else if (c.provideBlank) { add("provide_blank", "med", r.i); flag("provide", r.i); }
    }

    /* 6 — 안전조치 */
    applicable.safety++;
    if (c.separateBad) { add("separate_missing", "high", r.i); flag("safety", r.i); }
    if (c.encryptBad) { add("encrypt_missing", "med", r.i); flag("safety", r.i); }

    /* 7 — 재식별 방지 */
    applicable.reident++;
    if (c.pledgeBad) { add("pledge_missing", "med", r.i); flag("reident", r.i); }
    if (!c.check) { add("check_missing", "med", r.i); flag("reident", r.i); }
    else if (daysBetween(c.check, asOf) !== null && daysBetween(c.check, asOf) > MAX_AGE_DAYS) {
      add("check_stale", "low", r.i, { daysList: [daysBetween(c.check, asOf)] });
      flag("reident", r.i);
    }

    /* 8 — 파기·기간 */
    applicable.purge++;
    if (c.purgeLate) { add("purge_late", "high", r.i); flag("purge", r.i); }
    if (c.methodBad) { add("purge_method_missing", "med", r.i); flag("purge", r.i); }
  }

  /* 같은 자료가 두 줄 — 처리 목적이 다른지, 중복 기재인지 */
  const byMaterial = new Map();
  for (const r of rows) {
    if (!hasText(r.material)) continue;
    const key = low(r.material);
    if (!byMaterial.has(key)) byMaterial.set(key, []);
    byMaterial.get(key).push(r.i);
  }
  for (const [, list] of byMaterial) {
    if (list.length > 1) for (const i of list) { flag("purpose", i); add("dup_material", "low", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r, asOf);
    let lost = 0;
    if (!r.id) lost += 3;
    if (!hasText(r.material)) lost += 3;
    if (!hasText(r.purposeRaw)) lost += 8;
    else if (c.purpose === "other") lost += 7;
    if (c.basisBad) lost += 4;
    if (c.recordBad) lost += 7;
    if (c.keepBad) lost += 4;
    if (c.combine !== "alone") {
      if (c.combineDirect) lost += 12;
      else if (c.combineAgencyMissing) lost += 9;
      else if (c.combineUnclear) lost += 3;
      if (c.combine === "agency") {
        if (c.exportState === "unapproved") lost += 10;
        else if (c.exportState === "other") lost += 4;
      }
    }
    if (c.provides) {
      if (c.reidIncluded) lost += 10;
      else if (c.provideBlank) lost += 4;
    }
    if (c.separateBad) lost += 8;
    if (c.encryptBad) lost += 5;
    if (c.pledgeBad) lost += 3;
    if (!c.check) lost += 4;
    else if (daysBetween(c.check, asOf) !== null && daysBetween(c.check, asOf) > MAX_AGE_DAYS) lost += 1;
    if (c.purgeLate) lost += 8;
    if (c.methodBad) lost += 3;

    rowScore.push({
      i: r.i,
      title: hasText(r.material) ? r.material : (r.id || `#${r.i}`),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      purpose: !hasText(r.purposeRaw) || c.purpose === "other" || c.recordBad || c.keepBad,
      combinePath: c.combineDirect || c.combineAgencyMissing || c.combineUnclear || c.exportUnapproved,
      safe: c.separateBad || c.encryptBad || c.pledgeBad || !c.check || c.purgeLate || c.methodBad,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map((r) => classify(r, asOf));
  const stats = {
    rows: rows.length,
    combined: classes.filter((c) => c.combine !== "alone").length,
    viaAgency: classes.filter((c) => c.combine === "agency").length,
    provided: classes.filter((c) => c.provides).length,
    reidIncluded: classes.filter((c) => c.reidIncluded).length,
    recordMissing: classes.filter((c) => c.recordBad).length,
    purgeLate: classes.filter((c) => c.purgeLate).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, asOf: asOf.toISOString().slice(0, 10), ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const c = classify(row, opts.asOf ? parseAsOf(opts.asOf) : parseAsOf());
  if (!hasText(row.purposeRaw) || c.purpose === "other") return "purpose";
  if (c.combineDirect) return "combine";
  if (c.combineAgencyMissing) return "combine";
  if (c.exportUnapproved) return "export";
  if (c.provides && c.reidIncluded) return "provide";
  if (c.separateBad || c.encryptBad) return "safety";
  if (c.recordBad || c.keepBad) return "record";
  if (c.purgeLate) return "purge";
  if (c.methodBad || c.pledgeBad || !c.check) return "maintain";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Case ID", "Dataset", "Purpose", "Basis", "Processor", "Period ends", "Combination", "Combining agency", "Export approved", "Recipient", "Re-identifiers removed", "Additional info separated", "Encrypted", "Re-id check", "Pledge", "Destroyed on", "Method", "Processing record", "Record kept", "Note", "Verdict", "Row score"]
    : ["행", "처리ID", "자료명", "처리목적", "근거조항", "처리자", "처리기간종료", "결합여부", "결합기관", "반출승인일", "제공받는자", "재식별정보배제", "추가정보분리", "암호화", "재식별점검일", "재식별서약", "파기일", "파기방법", "처리기록", "파기기록보관", "비고", "판정", "행 점수"];
  const vmap = en
    ? { purpose: "purpose", combine: "combination", export: "export approval", provide: "re-identifiers", safety: "safeguard", record: "record", purge: "not destroyed", maintain: "upkeep", clear: "clear" }
    : { purpose: "목적·근거", combine: "결합 경로", export: "반출 승인", provide: "재식별 정보", safety: "안전조치", record: "처리 기록", purge: "미파기", maintain: "점검·유지", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.material, row.purposeRaw, row.basisRaw, row.processorRaw, row.periodEndRaw,
      row.combineRaw, row.agencyRaw, row.exportRaw, row.receiverRaw, row.stripRaw, row.separateRaw,
      row.encryptRaw, row.checkRaw, row.pledgeRaw, row.purgeRaw, row.methodRaw, row.recordRaw,
      row.keepRaw, row.noteRaw, vmap[rowVerdict(row, { asOf: r.asOf })] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
