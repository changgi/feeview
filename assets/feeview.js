/*!
 * feeview.js — 공개 청구의 열람·복사 수수료 산정과 검산.
 * 화면(app.js)은 이 파일의 analyze·quote·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기관의 정보공개에 관한 법률」(정보공개법)
 *    제17조(비용 부담) — 공개를 청구하는 자에게 수수료와 우송료를 부담하게 할 수 있고,
 *    시행령 제17조제3항의 경우 수수료를 감면할 수 있다.
 *  · 같은 법 시행령 제17조(수수료 등) — 수수료는 실비 범위, 감면 사유(비영리 학술·공익
 *    단체·법인의 학술·연구·행정감시, 교수·교사·학생의 교육·연구, 그 밖에 공공복리).
 *  · 같은 법 시행규칙 제7조(수수료의 금액)와 별표(수수료) [시행 2025. 9. 19.]
 *    - 문서·도면·사진 등: 열람 1일 1시간 이내 무료, 1시간 초과 시 30분마다 1,000원.
 *      사본(종이출력물) A3 이상 300원·1장 초과마다 100원, B4 이하 250원·1장 초과마다 50원.
 *    - 마이크로필름: 열람 1건(10컷 기준) 1회 500원·10컷 초과 시 1컷마다 100원,
 *      사본 A3 이상 300원·1장 초과마다 200원, B4 이하 250원·1장 초과마다 150원, 복제 1롤 1,000원.
 *    - 슬라이드: 시청 1컷 200원, 복제 1컷 3,000원.
 *    - 오디오·비디오·영화필름: 60분 기준 1,500원·3,500원, 복제 1개(롤) 5,000원.
 *    - 사진필름: 열람 1장 200원·1장 초과마다 50원, 복제 1컷 6,000원, 인화 1컷 500원
 *      (1장 초과마다 3″×5″ 200원·5″×7″ 300원·8″×10″ 400원).
 *    - 전자파일(문서): 열람은 문서와 같고, 사본은 문서와 같으며, 복제는 무료(매체비용 별도),
 *      전자파일로의 변환은 사본 수수료의 1/2, 부분공개를 위한 지움·변환은 사본 수수료와 동일.
 *    - 전자파일(오디오·비디오): 시청·청취 1편 1,500원·30분 초과 시 10분마다 500원,
 *      복제 1GB마다 800원(매체비용 별도).
 *    - 비고 3: 수수료 중 100원 단위 미만 금액은 계산하지 아니한다.
 *  · 행정안전부 정보공개운영규정 제30조제3항 — 감면은 총 수수료의 50% 이내.
 *  · 국가기록원 기록물 공개서비스 규정 제9조 및 별표 1 — 기관 감면 기준(50%·100%).
 *
 * 이 도구는 별표의 단가로 계산하고, 기재된 수수료와 견준다. 그 청구가 적법했는지,
 * 비공개 처분이 타당했는지는 판단하지 않는다. 기관별 조례·규정이 별표와 다르면 단가를 고친다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const FLOOR_UNIT = 100;      /* 비고 3 — 100원 단위 미만은 계산하지 않는다 */
export const MAX_COPIES = 1000;     /* 국가기록원 실무매뉴얼 — 1인 1일 사본 1,000매 이내 */

export const AXES = [
  { key: "target", ko: "대상·방법", en: "Target & method", max: 12 },
  { key: "quantity", ko: "수량·규격", en: "Quantity & size", max: 12 },
  { key: "time", ko: "열람 시간", en: "Viewing time", max: 10 },
  { key: "conversion", ko: "변환·부분공개", en: "Conversion & partial", max: 14 },
  { key: "waiver", ko: "감면·증빙", en: "Waiver & evidence", max: 14 },
  { key: "extras", ko: "매체·우송", en: "Media & postage", max: 10 },
  { key: "rounding", ko: "100원 절사", en: "Rounding to 100", max: 10 },
  { key: "match", ko: "기재 일치", en: "Matches the claim", max: 18 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

const COLS = {
  id: ["청구번호", "접수번호", "관리번호", "id", "claim id"],
  applicant: ["신청인", "청구인", "신청자", "applicant", "requester"],
  filed: ["접수일", "청구일", "접수일자", "filed", "date filed"],
  target: ["대상유형", "자료유형", "공개대상", "대상", "target"],
  method: ["공개방법", "공개방식", "방법", "method"],
  qty: ["수량", "매수", "장수", "컷수", "수량매수", "quantity", "qty", "pages"],
  size: ["규격", "용지", "size", "paper"],
  minutes: ["열람시간", "시간", "시청시간", "minutes", "viewing time", "viewing minutes"],
  partial: ["부분공개", "지움", "부분공개여부", "partial", "redaction"],
  waiver: ["감면", "감면율", "감면비율", "waiver", "waiver rate"],
  evidence: ["감면증빙", "증빙", "증빙서류", "evidence"],
  post: ["우송", "우송여부", "우편", "post", "postage flag", "sent by post"],
  postage: ["우송료", "우편요금", "postage"],
  media: ["매체비용", "매체", "media cost", "media"],
  claimed: ["기재수수료", "청구수수료", "수수료", "기재금액", "claimed", "fee claimed"],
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
  if (map.id === undefined && map.target === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      applicantRaw: pick("applicant"),
      filedRaw: pick("filed"),
      targetRaw: pick("target"),
      methodRaw: pick("method"),
      qtyRaw: pick("qty"),
      sizeRaw: pick("size"),
      minutesRaw: pick("minutes"),
      partialRaw: pick("partial"),
      waiverRaw: pick("waiver"),
      evidenceRaw: pick("evidence"),
      postRaw: pick("post"),
      postageRaw: pick("postage"),
      mediaRaw: pick("media"),
      claimedRaw: pick("claimed"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function targetKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/전자\s*파일.*(오디오|비디오|음성|영상)|전자.*(오디오|비디오)|eav|e-?av/.test(s)) return "eav";
  if (/전자|electronic|e-?doc|digital file/.test(s)) return "edoc";
  if (/마이크로|micro/.test(s)) return "micro";
  if (/슬라이드|slide/.test(s)) return "slide";
  if (/사진\s*필름|photo\s*film/.test(s)) return "photo";
  if (/영화\s*필름|film/.test(s)) return "film";
  if (/녹음|오디오|audio/.test(s)) return "audio";
  if (/녹화|비디오|video/.test(s)) return "video";
  if (/문서|도면|사진|종이|doc/.test(s)) return "doc";
  return "unknown";
}

export function methodKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/부분|지움|redact|partial/.test(s)) return "partial";
  if (/변환|convert|conversion/.test(s)) return "convert";
  if (/인화|print|photo/.test(s)) return "print";
  if (/복제|duplicate|copy\s*to|매체|media/.test(s)) return "dup";
  if (/사본|출력|종이|복사|paper|copy/.test(s)) return "paper";
  if (/열람|시청|청취|view/.test(s)) return "view";
  return "unknown";
}

export function sizeKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/a3|에이쓰리/.test(s)) return "A3";
  if (/b4|비포/.test(s)) return "B4";
  if (/a4|에이포/.test(s)) return "A4";
  return null;
}

export function num(raw) {
  const s = norm(raw).replace(/[,\s원]/g, "");
  if (!s || NONE.test(s)) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}

export function waiverKind(raw) {
  const s = low(raw);
  if (s === "50%" || s === "0.5" || s === "0.50") return 0.5;
  if (s === "100%" || s === "1") return 1;
  if (!s || NONE.test(s) || /^(0|0%|없음)$/.test(s)) return 0;
  if (/100|전액|면제/.test(s)) return 1;
  if (/50|반액|절반/.test(s)) return 0.5;
  return null;
}

export function yesNo(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/^(no|n|false|off)$/.test(s) || /아니|미해당|없|미신청/.test(s)) return false;
  if (NONE.test(s)) return null;
  if (/^(yes|y|true|on)$/.test(s) || /예|있|신청|첨부|제출|attached|submitted|provided/.test(s)) return true;
  return null;
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

/* ── 별표 단가 ───────────────────────────────────────── */
export const PRICES = {
  viewFreeMinutes: 60,
  viewBlockMinutes: 30,
  viewBlock: 1000,
  paper: { A3: [300, 100], B4: [250, 50] },
  microPaper: { A3: [300, 200], B4: [250, 150] },
  microView: [500, 10, 100],       /* 기본 500원(10컷), 10컷 초과 1컷 100원 */
  slideView: 200,
  slideDup: 3000,
  microDup: 1000,
  avView60: 1500,
  filmView60: 3500,
  audioDup: 5000,
  videoDup: 5000,
  photoView: [200, 50],
  photoDup: 6000,
  photoPrint: [500, { "3x5": 200, "5x7": 300, "8x10": 400 }],
  eavView: [1500, 30, 10, 500],    /* 1편 1,500원, 30분 초과 10분마다 500원 */
  eavDupGB: 800,
};

const won = (v) => Math.round(v);

/**
 * 한 청구의 수수료를 계산한다.
 * @param {{target:string, method:string, qty:number|null, size:string|null, minutes:number|null,
 *          partial:boolean|null, waiver:number|null, media:number|null, postage:number|null}} q
 * @returns {{ok:boolean, reason?:string, items:{key:string,label:string,amount:number}[], subtotal:number,
 *            waiverRate:number, waiverAmount:number, media:number, postage:number, raw:number,
 *            total:number, floorLost:number, unit:string}}
 */
export function quote(q) {
  const en = q.lang === "en";
  const items = [];
  const add = (key, label, amount) => { if (amount > 0) items.push({ key, label, amount: won(amount) }); };
  const target = q.target;
  const method = q.method;
  const qty = q.qty;
  const size = q.size;
  const minutes = q.minutes;
  const partial = q.partial === true;
  const media = q.media != null && q.media > 0 ? won(q.media) : 0;
  const postage = q.postage != null && q.postage > 0 ? won(q.postage) : 0;
  const rate = q.waiver == null ? 0 : q.waiver;

  if (!target || target === "unknown") return { ok: false, reason: "target" };
  if (!method || method === "unknown") return { ok: false, reason: "method" };

  const paperRule = target === "micro" || target === "slide" ? PRICES.microPaper : PRICES.paper;
  const paperFee = (n) => {
    if (size === "A3") return paperRule.A3[0] + Math.max(0, n - 1) * paperRule.A3[1];
    if (size === "B4" || size === "A4") return paperRule.B4[0] + Math.max(0, n - 1) * paperRule.B4[1];
    return null;
  };

  let unit = "장";
  switch (method) {
    case "view": {
      if (target === "doc" || target === "edoc") {
        unit = "분";
        const m = minutes == null ? 0 : minutes;
        if (m > PRICES.viewFreeMinutes) {
          const blocks = Math.ceil((m - PRICES.viewFreeMinutes) / PRICES.viewBlockMinutes);
          add("view", en ? `${blocks} × 30-minute block(s) × 1,000 KRW` : `열람 ${blocks}블록(30분) × 1,000원`, blocks * PRICES.viewBlock);
        }
      } else if (target === "micro") {
        unit = "컷";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        const extra = Math.max(0, qty - PRICES.microView[1]);
        add("view", en ? `Microfilm, one item (10 cuts): 500 KRW + ${extra} cut(s) × 100 KRW` : `마이크로필름 열람 1건(10컷) 500원 + ${extra}컷 × 100원`, PRICES.microView[0] + extra * PRICES.microView[2]);
      } else if (target === "slide") {
        unit = "컷";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("view", en ? `${qty} slide(s) × 200 KRW` : `슬라이드 ${qty}컷 × 200원`, qty * PRICES.slideView);
      } else if (target === "photo") {
        unit = "컷";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("view", en ? `Photo film: 200 KRW + ${Math.max(0, qty - 1)} extra frame(s) × 50 KRW` : `사진필름 ${qty}장 × 200원(첫 장) + ${Math.max(0, qty - 1)}장 × 50원`, PRICES.photoView[0] + Math.max(0, qty - 1) * PRICES.photoView[1]);
      } else if (target === "audio" || target === "video" || target === "film") {
        unit = "분";
        const m = minutes == null ? 0 : minutes;
        if (m <= 0) return { ok: false, reason: "time" };
        const base = target === "film" ? PRICES.filmView60 : PRICES.avView60;
        const blocks = Math.ceil(m / 60);
        add("view", en ? `${target === "film" ? "Film" : target === "audio" ? "Audio" : "Video"}: ${blocks} unit(s) of 60 minutes × ${base.toLocaleString("en-US")} KRW` : `${target === "film" ? "영화필름" : target === "audio" ? "오디오" : "비디오"} ${blocks}단위(60분) × ${base.toLocaleString("ko-KR")}원`, blocks * base);
      } else if (target === "eav") {
        unit = "분";
        const m = minutes == null ? 0 : minutes;
        if (m <= 0) return { ok: false, reason: "time" };
        const extra = Math.ceil(Math.max(0, m - PRICES.eavView[1]) / PRICES.eavView[2]);
        add("view", en ? `A/V file: 1,500 KRW${extra ? ` + ${extra} block(s) of 10 minutes × 500 KRW` : ""}` : `전자파일 시청·청취 1편 1,500원${extra ? ` + ${extra}블록(10분) × 500원` : ""}`, PRICES.eavView[0] + extra * PRICES.eavView[3]);
      } else return { ok: false, reason: "combo" };
      break;
    }
    case "paper": {
      if (!(target === "doc" || target === "edoc" || target === "micro" || target === "slide")) return { ok: false, reason: "combo" };
      unit = "장";
      if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
      const fee = paperFee(qty);
      if (fee == null) return { ok: false, reason: "size" };
      add("paper", en ? `Copy (${size === "A3" ? "A3 and above" : "B4 and below"}), ${qty} pages` : `사본(${size === "A3" ? "A3 이상" : "B4 이하"}) ${qty}장`, fee);
      break;
    }
    case "convert":
    case "partial": {
      if (target !== "edoc") return { ok: false, reason: "combo" };
      unit = "장";
      if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
      const fee = paperFee(qty);
      if (fee == null) return { ok: false, reason: "size" };
      if (method === "convert") add("convert", en ? `Conversion to file — half the copy fee (${qty} pages)` : `전자파일 변환 — 사본 수수료의 1/2 (${qty}장)`, fee / 2);
      else add("partial", en ? `Partial redaction and conversion — same as a copy (${qty} pages)` : `부분공개 지움·변환 — 사본 수수료와 동일 (${qty}장)`, fee);
      break;
    }
    case "dup": {
      unit = "건";
      if (target === "edoc") { add("dup", en ? "Electronic copy (documents) — free" : "전자파일(문서) 복제 — 무료", 0); }
      else if (target === "eav") {
        unit = "MB";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        const gb = Math.ceil(qty / 1024);
        add("dup", en ? `A/V copy ${gb} GB × 800 KRW` : `전자파일 복제 ${gb}GB × 800원`, gb * PRICES.eavDupGB);
      } else if (target === "micro") {
        unit = "롤";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("dup", en ? `${qty} microfilm roll(s) × 1,000 KRW` : `마이크로필름 복제 ${qty}롤 × 1,000원`, qty * PRICES.microDup);
      } else if (target === "slide") {
        unit = "컷";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("dup", en ? `${qty} slide(s) × 3,000 KRW` : `슬라이드 복제 ${qty}컷 × 3,000원`, qty * PRICES.slideDup);
      } else if (target === "audio") {
        unit = "개";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("dup", en ? `${qty} audio item(s) × 5,000 KRW` : `녹음테이프 복제 ${qty}개 × 5,000원`, qty * PRICES.audioDup);
      } else if (target === "video") {
        unit = "롤";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("dup", en ? `${qty} video roll(s) × 5,000 KRW` : `녹화테이프 복제 ${qty}롤 × 5,000원`, qty * PRICES.videoDup);
      } else if (target === "photo") {
        unit = "컷";
        if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
        add("dup", en ? `${qty} photo frame(s) × 6,000 KRW` : `사진필름 복제 ${qty}컷 × 6,000원`, qty * PRICES.photoDup);
      } else return { ok: false, reason: "combo" };
      break;
    }
    case "print": {
      if (target !== "photo") return { ok: false, reason: "combo" };
      unit = "컷";
      if (qty == null || qty <= 0) return { ok: false, reason: "quantity" };
      const per = { "3x5": 200, "5x7": 300, "8x10": 400 }[size] || 0;
      const fee = PRICES.photoPrint[0] * qty + per * Math.max(0, qty - 1);
      add("print", en ? `Photo print ${qty} × 500 KRW${per ? ` + ${Math.max(0, qty - 1)} × ${per} KRW` : ""}` : `사진 인화 ${qty}컷 × 500원${per ? ` + ${Math.max(0, qty - 1)}장 × ${per}원` : ""}`, fee);
      break;
    }
    default:
      return { ok: false, reason: "method" };
  }

  const subtotal = items.reduce((s, it) => s + it.amount, 0);
  const waiverAmount = subtotal * rate;
  const raw = subtotal - waiverAmount + media + postage;
  const total = Math.floor(raw / FLOOR_UNIT) * FLOOR_UNIT;
  return {
    ok: true, items, subtotal: won(subtotal), waiverRate: rate, waiverAmount: won(waiverAmount),
    media, postage, raw: won(raw), total, floorLost: won(raw - total), unit,
  };
}

/* ── 행의 성격 ───────────────────────────────────────── */
const SIZE_NEEDED = new Set(["paper", "convert", "partial", "print"]);
const TIME_NEEDED_TARGETS = new Set(["doc", "edoc", "audio", "video", "film", "eav"]);
const QTY_VIEW_TARGETS = new Set(["micro", "slide", "photo"]);

export function classify(row) {
  const target = targetKind(row.targetRaw);
  const method = methodKind(row.methodRaw);
  const qty = num(row.qtyRaw);
  const size = sizeKind(row.sizeRaw);
  const minutes = num(row.minutesRaw);
  const partial = yesNo(row.partialRaw) === true;
  const waiver = waiverKind(row.waiverRaw);
  const evidence = hasText(row.evidenceRaw) && yesNo(row.evidenceRaw) !== false;
  const post = yesNo(row.postRaw) === true;
  const postage = num(row.postageRaw);
  const media = num(row.mediaRaw);
  const claimed = num(row.claimedRaw);

  const combo = quote({ target, method, qty, size, minutes, partial, waiver, media, postage });
  const targetBad = !target || target === "unknown" || !method || method === "unknown" || (combo.ok === false && (combo.reason === "combo" || combo.reason === "target" || combo.reason === "method"));

  const qtyNeeded = method !== "view" || (target && QTY_VIEW_TARGETS.has(target));
  const quantityBad = !targetBad && ((qtyNeeded && (!qty || qty <= 0)) || (SIZE_NEEDED.has(method) && !size));
  const timeBad = !targetBad && method === "view" && target && TIME_NEEDED_TARGETS.has(target) && (minutes == null || minutes < 0);
  const conversionBad = !targetBad && partial && target === "edoc" && method !== "partial";
  const waiverBad = !targetBad && (waiver === null || (waiver > 0 && !evidence));
  const extrasBad = !targetBad && post && (!postage || postage <= 0);
  const computed = combo.ok && !quantityBad && !timeBad ? combo.total : null;
  const roundingBad = computed != null && claimed != null && Math.abs(claimed - computed) > 0 && Math.abs(claimed - computed) < FLOOR_UNIT;
  const matchBad = computed != null && claimed == null ? true : (computed != null && claimed != null && Math.abs(claimed - computed) >= FLOOR_UNIT);
  const overLimit = qty != null && (method === "paper" || method === "print" || method === "convert" || method === "partial") && qty > MAX_COPIES;

  return {
    target, method, qty, size, minutes, partial, waiver, evidence, post, postage, media, claimed,
    combo, computed, targetBad, quantityBad, timeBad, conversionBad, waiverBad, extrasBad,
    roundingBad, matchBad, overLimit, freeView: method === "view" && computed === 0,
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

const CHECK_KEYS = ["targetBad", "quantityBad", "timeBad", "conversionBad", "waiverBad", "extrasBad", "roundingBad", "matchBad"];
const AXIS_OF = { targetBad: "target", quantityBad: "quantity", timeBad: "time", conversionBad: "conversion", waiverBad: "waiver", extrasBad: "extras", roundingBad: "rounding", matchBad: "match" };

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v; else if (k === "sample") f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const fails = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const mark = (axis, row) => fails[axis].add(row);

  const rowScore = [];
  const totals = { computed: 0, claimed: 0, claimedAll: 0, unbilled: 0, diff: 0, under: 0, over: 0, waived: 0, partial: 0, postage: 0, media: 0, freeViews: 0, rounding: 0, missingClaim: 0 };

  for (const r of rows) {
    const c = classify(r);
    applicable.target++;
    if (c.targetBad) {
      mark("target", r.i);
      if (!c.target || c.target === "unknown") add("target_unknown", "high", r.i, { sample: r.targetRaw });
      else if (!c.method || c.method === "unknown") add("method_unknown", "high", r.i, { sample: r.methodRaw });
      else add("combo_invalid", "high", r.i, { sample: `${r.targetRaw}·${r.methodRaw}` });
    } else {
      if (applicable.quantity !== undefined && (c.method === "view" ? QTY_VIEW_TARGETS.has(c.target) : true)) applicable.quantity++;
      if (c.quantityBad) {
        mark("quantity", r.i);
        if (SIZE_NEEDED.has(c.method) && !c.size) add("size_missing", "med", r.i);
        else add("qty_missing", "high", r.i);
      }
      if (c.method === "view" && TIME_NEEDED_TARGETS.has(c.target)) {
        applicable.time++;
        if (c.timeBad) { mark("time", r.i); add("time_missing", "med", r.i); }
      }
      if (c.target === "edoc" || c.partial) applicable.conversion++;
      if (c.conversionBad) { mark("conversion", r.i); add("partial_method", "med", r.i); }

      applicable.waiver++;
      if (c.waiver === null) { mark("waiver", r.i); add("waiver_unclear", "med", r.i, { sample: r.waiverRaw }); }
      else if (c.waiver > 0 && !c.evidence) { mark("waiver", r.i); add("waiver_evidence", "high", r.i); }

      applicable.extras++;
      if (c.post && (!c.postage || c.postage <= 0)) { mark("extras", r.i); add("postage_missing", "low", r.i); }
      if (c.overLimit) { mark("extras", r.i); add("over_limit", "low", r.i, { max: MAX_COPIES }); }

      if (c.computed != null) {
        applicable.rounding++;
        if (c.roundingBad) { mark("rounding", r.i); add("rounding_off", "low", r.i); }
        applicable.match++;
        if (c.claimed == null) { mark("match", r.i); add("claim_missing", "med", r.i); totals.missingClaim++; }
        else if (c.matchBad) {
          mark("match", r.i);
          const diff = c.claimed - c.computed;
          if (diff < 0) { add("undercharge", "high", r.i, { amount: -diff }); totals.under++; }
          else { add("overcharge", "high", r.i, { amount: diff }); totals.over++; }
        }
      }
    }

    const lost = CHECK_KEYS.reduce((s, k) => s + (c[k] ? { targetBad: 30, quantityBad: 12, timeBad: 10, conversionBad: 14, waiverBad: 14, extrasBad: 8, roundingBad: 4, matchBad: 8 }[k] : 0), 0);
    if (c.computed != null) {
      totals.computed += c.computed;
      if (c.claimed != null) totals.claimed += c.claimed;
    } else if (c.claimed != null) {
      totals.unbilled++;
      totals.claimedAll += c.claimed;
    }
    if (c.waiver > 0) totals.waived++;
    if (c.partial) totals.partial++;
    if (c.postage > 0) totals.postage += c.postage;
    if (c.media > 0) totals.media += c.media;
    if (c.freeView) totals.freeViews++;
    if (c.roundingBad) totals.rounding++;

    rowScore.push({
      i: r.i,
      title: hasText(r.applicantRaw) ? r.applicantRaw : (r.id || `#${r.i}`),
      id: r.id,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      computed: c.computed,
      claimed: c.claimed,
      diff: c.computed != null && c.claimed != null ? c.claimed - c.computed : null,
      free: c.freeView,
      target: c.targetBad,
      quantity: c.quantityBad,
      time: c.timeBad,
      conversion: c.conversionBad,
      waiver: c.waiverBad || c.waiver === null,
      extras: c.extrasBad || c.overLimit,
      rounding: c.roundingBad,
      match: c.matchBad || (c.computed != null && c.claimed == null),
    });
  }

  totals.diff = totals.claimed - totals.computed;

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, fails[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;
  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || a.code.localeCompare(b.code));

  const stats = {
    rows: rows.length,
    computedTotal: totals.computed,
    claimedTotal: totals.claimed,
    claimedAll: totals.claimedAll,
    unbilled: totals.unbilled,
    diffTotal: totals.diff,
    under: totals.under,
    over: totals.over,
    waived: totals.waived,
    partial: totals.partial,
    postage: totals.postage,
    media: totals.media,
    freeViews: totals.freeViews,
    rounding: totals.rounding,
    missingClaim: totals.missingClaim,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, asOf: RULE_DATE, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classify(row);
  if (c.targetBad) return "target";
  if (c.quantityBad) return "quantity";
  if (c.timeBad) return "time";
  if (c.conversionBad) return "conversion";
  if (c.waiver === null || c.waiverBad) return "waiver";
  if (c.extrasBad || c.overLimit) return "extras";
  if (c.computed != null && c.claimed == null) return "match";
  if (c.matchBad) return "match";
  if (c.roundingBad) return "rounding";
  return "clear";
}

export function money(n) {
  return n == null ? "" : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Claim ID", "Applicant", "Filed", "Target", "Method", "Quantity", "Size", "Viewing minutes", "Partial", "Waiver", "Evidence", "Post", "Postage", "Media cost", "Computed fee", "Fee claimed", "Difference", "Verdict"]
    : ["행", "청구번호", "신청인", "접수일", "대상유형", "공개방법", "수량", "규격", "열람시간", "부분공개", "감면", "감면증빙", "우송", "우송료", "매체비용", "계산 수수료", "기재 수수료", "차액", "판정"];
  const vmap = en
    ? { target: "target or method", quantity: "quantity or size", time: "viewing time", conversion: "conversion", waiver: "waiver", extras: "media or postage", rounding: "rounding", match: "does not match", clear: "clear" }
    : { target: "대상·방법", quantity: "수량·규격", time: "열람 시간", conversion: "변환·부분공개", waiver: "감면·증빙", extras: "매체·우송", rounding: "100원 절사", match: "기재 불일치", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || {};
    const cells = [
      String(row.i), row.id, row.applicantRaw, row.filedRaw, row.targetRaw, row.methodRaw, row.qtyRaw,
      row.sizeRaw, row.minutesRaw, row.partialRaw, row.waiverRaw, row.evidenceRaw, row.postRaw,
      row.postageRaw, row.mediaRaw, rs.computed == null ? "" : String(rs.computed),
      rs.claimed == null ? "" : String(rs.claimed), rs.diff == null ? "" : String(rs.diff),
      vmap[rowVerdict(row)] || "",
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}

export function toJson(r) {
  return JSON.stringify({
    tool: "Feeview", version: r.version, ruleDate: r.ruleDate, score: r.score, grade: r.grade,
    totals: { computed: r.stats.computedTotal, claimed: r.stats.claimedTotal, diff: r.stats.diffTotal },
    axes: r.axes,
    findings: r.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
    rows: r.rows.map((row) => {
      const rs = r.rowScore.find((x) => x.i === row.i) || {};
      return {
        row: row.i, id: row.id, applicant: row.applicantRaw, target: row.targetRaw, method: row.methodRaw,
        qty: row.qtyRaw, size: row.sizeRaw, minutes: row.minutesRaw, partial: row.partialRaw,
        waiver: row.waiverRaw, evidence: row.evidenceRaw, postage: row.postageRaw, media: row.mediaRaw,
        computed: rs.computed, claimed: rs.claimed, diff: rs.diff, verdict: rowVerdict(row),
      };
    }),
  }, null, 2);
}
