/*!
 * app.js — Feeview 화면. 셈은 feeview.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, quote, toCsv, toJson, AXES, classify, rowVerdict, money,
  targetKind, methodKind, sizeKind, num, waiverKind, hasText,
} from "./feeview.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const won = (v) => (v == null ? "—" : NF.format(v));
const signed = (v) => (v == null ? "—" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${NF.format(Math.abs(v))}`);

const T = {
  ko: {
    ready: (s) => `청구 ${NF.format(s.stats.rows)}건 · 감면 ${NF.format(s.stats.waived)} · 부분공개 ${NF.format(s.stats.partial)} · 우송 ${NF.format(s.stats.postage)}원 · 별표 ${s.ruleDate}`,
    empty: "공개 청구 수수료 대장을 기다리는 중입니다.",
    noDoc: "검산할 대장이 없습니다.",
    badHeader: "머리글에서 청구번호(또는 대상유형) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v, a) => `별표 ${v} · 기준일 ${a}`,
    axesNote: (p) => `${p} / 8 항목`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "계산과 기재가 어긋난 자리가 없습니다. 남은 것은 영수증과 입금 기록을 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      target_unknown: { title: () => "대상유형을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 대상이 적혀 있습니다. 문서·도면·사진, 마이크로필름, 슬라이드, 사진필름, 오디오, 비디오, 영화필름, 전자파일 가운데 하나로 적어 주세요.` },
      method_unknown: { title: () => "공개방법을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 방법이 적혀 있습니다. 열람·시청, 종이 사본, 복제, 전자파일 변환, 부분공개 지움·변환, 인화 가운데 하나로 적어 주세요.` },
      combo_invalid: { title: () => "대상과 방법이 맞지 않습니다", text: (d) => `${NF.format(d.n)}건은 그 대상에 그 방법의 단가가 별표에 없습니다(예: ${d.sample || "—"}). 문서·도면·사진은 복제 단가가 없고, 영화필름은 복제 단가가 없습니다. 방법을 바꾸거나 기관의 별도 규정을 확인해 주세요.` },
      qty_missing: { title: () => "수량이 없습니다", text: (d) => `${NF.format(d.n)}건에 수량이 없어 계산하지 못했습니다. 사본은 장, 마이크로필름·슬라이드·사진필름은 컷, 테이프는 개·롤, 전자파일 복제는 MB로 적어 주세요.` },
      size_missing: { title: () => "규격이 없습니다", text: (d) => `${NF.format(d.n)}건은 사본·변환·부분공개인데 규격(A3 이상·B4 이하)이 없습니다. 별표는 규격에 따라 첫 장 단가와 추가 장 단가를 달리 둡니다.` },
      time_missing: { title: () => "열람 시간이 없습니다", text: (d) => `${NF.format(d.n)}건은 열람·시청인데 시간이 없습니다. 별표는 1일 1시간 이내를 무료로 두고 1시간 초과 시 30분마다 1,000원을 붙입니다.` },
      partial_method: { title: () => "부분공개인데 방법이 사본입니다", text: (d) => `${NF.format(d.n)}건은 부분공개 표시가 있는데 공개방법이 전자파일 부분공개 지움·변환이 아닙니다. 별표는 지움 작업과 변환 작업이 모두 필요한 경우 사본 수수료와 동일하게 산정하도록 합니다.` },
      waiver_unclear: { title: () => "감면율을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 감면 값이 있습니다. 없음·50%·100% 가운데 하나로 적어 주세요.` },
      waiver_evidence: { title: () => "감면에 증빙이 없습니다", text: (d) => `${NF.format(d.n)}건은 감면을 적용했는데 증빙이 비어 있습니다. 시행령 제17조제3항의 감면은 사유와 증빙을 함께 남겨야 합니다.` },
      postage_missing: { title: () => "우송인데 우송료가 없습니다", text: (d) => `${NF.format(d.n)}건은 우송으로 적혔는데 우송료가 0원입니다. 우편요금은 실비로 청구인이 부담합니다.` },
      over_limit: { title: () => "사본 한도를 넘었습니다", text: (d) => `${NF.format(d.n)}건은 사본이 ${NF.format(d.max)}매를 넘습니다. 국가기록원 열람서비스 실무매뉴얼은 1인 1일 사본을 1,000매 이내로 두고, 대량 복제는 사전 승인을 받도록 합니다.` },
      rounding_off: { title: () => "100원 단위로 버리지 않았습니다", text: (d) => `${NF.format(d.n)}건은 계산과 기재의 차이가 100원 미만입니다. 별표 비고 3은 수수료 중 100원 단위 미만 금액을 계산하지 아니한다고 합니다.` },
      claim_missing: { title: () => "기재된 수수료가 없습니다", text: (d) => `${NF.format(d.n)}건은 계산은 되었는데 기재된 수수료가 비어 있어 견줄 수 없습니다.` },
      undercharge: { title: () => "기재가 계산보다 적습니다", text: (d) => `${NF.format(d.n)}건의 기재 합계가 계산보다 ${NF.format(d.amount || 0)}원 적습니다. 우송료·매체비용이 빠졌는지, 변환·부분공개 배수를 잘못 적용했는지 확인해 주세요.` },
      overcharge: { title: () => "기재가 계산보다 많습니다", text: (d) => `${NF.format(d.n)}건의 기재 합계가 계산보다 ${NF.format(d.amount || 0)}원 많습니다. 감면을 적용하지 않았는지, 사본 단가를 A3·B4와 다르게 잡았는지 확인해 주세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 영수증과 입금 기록을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      target: "대상유형과 공개방법을 별표에 있는 조합으로 적습니다. 없는 조합은 기관 규정을 확인합니다.",
      quantity: "사본은 장, 필름·슬라이드는 컷, 테이프는 개·롤, 전자파일 복제는 MB로 수량을 적고 규격을 붙입니다.",
      time: "열람·시청은 분 단위 시간을 적습니다. 1시간 이내는 무료, 넘긴 30분마다 1,000원입니다.",
      conversion: "전자파일 변환은 사본의 1/2, 부분공개 지움·변환은 사본과 같게 계산하고 방법을 그렇게 적습니다.",
      waiver: "감면은 없음·50%·100%로 적고, 사유와 증빙(등록증·확인서·재학증명)을 같은 줄에 남깁니다.",
      extras: "우송이면 우송료를 실비로 더하고, 매체를 넘겨주면 매체비용을 별도로 적습니다.",
      rounding: "합계에서 100원 미만을 버립니다. 버린 금액은 영수증에 남깁니다.",
      match: "기재 수수료를 계산값과 같게 맞추고, 다르면 그 사유를 비고에 남깁니다.",
    },
    report: (r) => [
      `공개 청구 ${NF.format(r.stats.rows)}건을 대상·방법, 수량·규격, 열람 시간, 변환·부분공개, 감면·증빙, 매체·우송, 100원 절사, 기재 일치의 여덟 항목에 견주었습니다(별표 ${r.ruleDate} 기준).`,
      `검산한 청구의 계산 합계는 ${won(r.stats.computedTotal)}원, 기재 합계는 ${won(r.stats.claimedTotal)}원으로 차액은 ${signed(r.stats.diffTotal)}원입니다. 기재가 계산보다 적은 청구 ${NF.format(r.stats.under)}건, 많은 청구 ${NF.format(r.stats.over)}건, 100원 미만 차이 ${NF.format(r.stats.rounding)}건입니다.`,
      `감면 ${NF.format(r.stats.waived)}건, 부분공개 ${NF.format(r.stats.partial)}건, 우송 ${NF.format(r.stats.postage)}원, 매체비용 ${NF.format(r.stats.media)}원, 무료 열람 ${NF.format(r.stats.freeViews)}건입니다. 수량·규격·시간이 비어 검산하지 못한 청구는 ${NF.format(r.stats.unbilled)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 값과 시행규칙 별표의 단가만 셉니다. 그 청구가 적법했는지, 비공개 처분이 타당했는지는 판단하지 않습니다. 기관의 조례·규정이 별표와 다르면 단가를 고쳐 쓰세요. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    savedTxt: "TXT를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “대상·방법”은 별표에 없는 조합, “수량·시간”은 수량·규격·열람 시간이 빠진 행, “감면·금액”은 감면 증빙·우송료·절사·기재 차이가 있는 행입니다.` : "—"),
    band: {
      ready: "계산과 기재가 맞는 대장 — 남은 것은 영수증과 입금 기록 대조",
      partial: "다른 금액이 섞인 대장 — 차액이 큰 청구부터",
      poor: "먼저 멈춰야 할 청구가 있는 대장 — 단가·감면·절사",
    },
    headers: { who: "청구", method: "방법", computed: "계산", claimed: "기재", diff: "차액", verdict: "판정" },
    verdict: { target: "대상·방법", quantity: "수량·규격", time: "열람 시간", conversion: "변환·부분공개", waiver: "감면·증빙", extras: "매체·우송", rounding: "100원 절사", match: "기재 불일치", clear: "정상" },
    noDate: "—",
    calc: {
      note: (t, m) => `${t} · ${m}`,
      lines: "항목",
      amount: "금액",
      subtotal: "수수료 소계",
      waiver: (r) => `감면 ${Math.round(r * 100)}%`,
      media: "매체비용",
      postage: "우송료",
      floor: "100원 미만 버림",
      total: "청구할 금액",
      claimed: "기재",
      diff: (v) => (v === 0 ? "기재와 같습니다" : v > 0 ? `기재가 ${NF.format(v)}원 많습니다` : `기재가 ${NF.format(-v)}원 적습니다`),
      free: "1시간 이내 — 무료",
      na: "해당 없음",
      ok: "통과",
      bad: "지적",
      check: { target: "대상·방법", quantity: "수량·규격", time: "열람 시간", conversion: "변환·부분공개", waiver: "감면·증빙", extras: "매체·우송", rounding: "100원 절사", match: "기재 일치" },
      qtyUnit: { doc: "장", micro: "컷", slide: "컷", photo: "컷", audio: "개", video: "롤", film: "분", edoc: "장", eav: "MB" },
      invalid: "이 대상에는 이 방법의 단가가 별표에 없습니다.",
      noQty: "수량을 적어 주세요.",
      noSize: "규격을 골라 주세요.",
      noTime: "열람 시간을 적어 주세요.",
    },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} claims · waived ${NF.format(s.stats.waived)} · partial ${NF.format(s.stats.partial)} · postage ${NF.format(s.stats.postage)} KRW · schedule ${s.ruleDate}`,
    empty: "Waiting for a disclosure fee register.",
    noDoc: "No register to check.",
    badHeader: "No claim ID (or target) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v, a) => `schedule ${v} · as of ${a}`,
    axesNote: (p) => `${p} / 8 items`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No line differs from the schedule. What remains is a person checking receipts against the deposit record.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      target_unknown: { title: () => "Target cannot be read", text: (d) => `${NF.format(d.n)} rows record a target such as “${d.sample || "—"}”. Write documents, microfilm, slide, photo film, audio, video, film or electronic file.` },
      method_unknown: { title: () => "Method cannot be read", text: (d) => `${NF.format(d.n)} rows record a method such as “${d.sample || "—"}”. Write viewing, paper copy, duplicate, conversion, partial redaction or print.` },
      combo_invalid: { title: () => "The target has no such rate", text: (d) => `${NF.format(d.n)} rows pair a target with a method the schedule does not price (for example ${d.sample || "—"}). Documents have no duplicate rate and film has none; change the method or check the institution's own rules.` },
      qty_missing: { title: () => "No quantity", text: (d) => `${NF.format(d.n)} rows give no quantity, so no fee can be computed. Pages for copies, cuts for film and slides, items or rolls for tape, MB for electronic copies.` },
      size_missing: { title: () => "No paper size", text: (d) => `${NF.format(d.n)} rows copy, convert or redact without a size (A3 and above, B4 and below). The schedule sets the first-page and extra-page rates by size.` },
      time_missing: { title: () => "No viewing time", text: (d) => `${NF.format(d.n)} rows view without minutes. The schedule makes the first hour free and charges 1,000 KRW per 30 minutes beyond it.` },
      partial_method: { title: () => "Partial, but priced as a copy", text: (d) => `${NF.format(d.n)} rows are marked partial while the method is not the redaction-and-conversion rate. The schedule prices redaction plus conversion the same as a paper copy.` },
      waiver_unclear: { title: () => "Waiver cannot be read", text: (d) => `${NF.format(d.n)} rows record a waiver such as “${d.sample || "—"}”. Write none, 50% or 100%.` },
      waiver_evidence: { title: () => "Waiver without evidence", text: (d) => `${NF.format(d.n)} rows apply a waiver with no evidence. A waiver under Article 17(3) of the Enforcement Decree needs both the ground and the document.` },
      postage_missing: { title: () => "Posted, but no postage", text: (d) => `${NF.format(d.n)} rows are sent by post with zero postage. Postage is a real cost borne by the requester.` },
      over_limit: { title: () => "Beyond the copy limit", text: (d) => `${NF.format(d.n)} rows exceed ${NF.format(d.max)} pages. The National Archives reading-service manual keeps copies to 1,000 pages per person per day and requires prior approval for bulk copying.` },
      rounding_off: { title: () => "Not rounded down to 100", text: (d) => `${NF.format(d.n)} rows differ by less than 100 KRW. Note 3 to the schedule says amounts under 100 KRW are not counted.` },
      claim_missing: { title: () => "No fee recorded", text: (d) => `${NF.format(d.n)} rows can be computed but record no fee to compare against.` },
      undercharge: { title: () => "Recorded fee is below the schedule", text: (d) => `${NF.format(d.n)} rows fall ${NF.format(d.amount || 0)} KRW short in total. Check postage, media cost and the conversion or partial multiplier.` },
      overcharge: { title: () => "Recorded fee is above the schedule", text: (d) => `${NF.format(d.n)} rows exceed the schedule by ${NF.format(d.amount || 0)} KRW in total. Check whether the waiver was applied and whether the copy rate matches A3 or B4.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking receipts against the deposit record.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      target: "Write a target and method the schedule actually prices; check the institution's rules for the rest.",
      quantity: "Pages for copies, cuts for film and slides, items or rolls for tape, MB for electronic copies, with the size.",
      time: "Record viewing minutes. The first hour is free, then 1,000 KRW per 30 minutes.",
      conversion: "Conversion is half a paper copy; redaction plus conversion is the same as a paper copy.",
      waiver: "Record none, 50% or 100% with the ground and the evidence on the same row.",
      extras: "Add postage as a real cost, and media cost when a medium is handed over.",
      rounding: "Drop anything under 100 KRW and keep the dropped amount on the receipt.",
      match: "Make the recorded fee equal the computed one, and note the reason when it does not.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} disclosure claims were checked on target and method, quantity and size, viewing time, conversion and partial disclosure, waiver and evidence, media and postage, rounding to 100, and agreement with the recorded fee (schedule ${r.ruleDate}).`,
      `The computed total is ${won(r.stats.computedTotal)} KRW against ${won(r.stats.claimedTotal)} KRW recorded, a difference of ${signed(r.stats.diffTotal)} KRW. ${NF.format(r.stats.under)} rows fall short, ${NF.format(r.stats.over)} exceed the schedule, and ${NF.format(r.stats.rounding)} differ by less than 100 KRW.`,
      `${NF.format(r.stats.waived)} waivers, ${NF.format(r.stats.partial)} partial disclosures, ${NF.format(r.stats.postage)} KRW postage, ${NF.format(r.stats.media)} KRW media cost and ${NF.format(r.stats.freeViews)} free viewings. ${NF.format(r.stats.unbilled)} claims could not be computed for want of quantity, size or time.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts the values in the register against the schedule in Article 7 of the Enforcement Rule. It does not judge whether the claim was lawful or whether a refusal was sound. Where an institution's own rules differ, change the rates. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    savedTxt: "TXT saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Target or method” means a pair the schedule does not price; “quantity or time” means quantity, size or viewing time is missing; “waiver or money” means evidence, postage, rounding or the recorded fee differs.` : "—"),
    band: {
      ready: "A register that matches the schedule — what remains is checking receipts",
      partial: "A register with amounts that differ — start with the largest gap",
      poor: "A register with claims to stop first — rate, waiver, rounding",
    },
    headers: { who: "Claim", method: "Method", computed: "Computed", claimed: "Recorded", diff: "Difference", verdict: "Verdict" },
    verdict: { target: "target or method", quantity: "quantity or size", time: "viewing time", conversion: "conversion", waiver: "waiver", extras: "media or postage", rounding: "rounding", match: "does not match", clear: "clear" },
    noDate: "—",
    calc: {
      note: (t, m) => `${t} · ${m}`,
      lines: "Item",
      amount: "Amount",
      subtotal: "Fee subtotal",
      waiver: (r) => `Waiver ${Math.round(r * 100)}%`,
      media: "Media cost",
      postage: "Postage",
      floor: "Dropped under 100",
      total: "Amount to charge",
      claimed: "Recorded",
      diff: (v) => (v === 0 ? "matches the recorded fee" : v > 0 ? `recorded ${NF.format(v)} KRW more` : `recorded ${NF.format(-v)} KRW less`),
      free: "Within one hour — free",
      na: "Not applicable",
      ok: "Pass",
      bad: "Flagged",
      check: { target: "Target & method", quantity: "Quantity & size", time: "Viewing time", conversion: "Conversion & partial", waiver: "Waiver & evidence", extras: "Media & postage", rounding: "Rounding to 100", match: "Matches the claim" },
      qtyUnit: { doc: "pages", micro: "cuts", slide: "cuts", photo: "cuts", audio: "items", video: "rolls", film: "minutes", edoc: "pages", eav: "MB" },
      invalid: "The schedule has no rate for this target and method.",
      noQty: "Give a quantity.",
      noSize: "Choose a size.",
      noTime: "Give the viewing time.",
    },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

/* ── 계산기 ───────────────────────────────────────────── */
function calcInput() {
  const target = $("#c-target").value;
  const method = $("#c-method").value;
  const qty = num($("#c-qty").value);
  const size = sizeKind($("#c-size").value);
  const minutes = num($("#c-minutes").value);
  const partial = $("#c-partial").value === "yes";
  const waiver = waiverKind($("#c-waiver").value);
  const evidence = $("#c-evidence").value;
  const media = num($("#c-media").value);
  const postage = num($("#c-postage").value);
  const claimed = num($("#c-claimed").value);
  return { target, method, qty, size, minutes, partial, waiver, evidence, media, postage, claimed };
}

function qtyLabel(target, method) {
  if (method === "view" && !["micro", "slide", "photo"].includes(target)) return EN ? "Quantity (not used)" : "수량 (해당 없음)";
  if (method === "view") return EN ? "Quantity (cuts)" : "수량 (컷)";
  if (method === "dup") return EN ? `Quantity (${t.calc.qtyUnit[target] || "units"})` : `수량 (${t.calc.qtyUnit[target] || "개"})`;
  if (method === "print") return EN ? "Quantity (prints)" : "수량 (컷)";
  return EN ? "Quantity (pages)" : "수량 (장)";
}

function renderCalc() {
  const v = calcInput();
  const q = quote({ ...v, lang: EN ? "en" : "ko" });
  const tb = $("#receipt-lines tbody");
  tb.innerHTML = "";
  const sum = $("#receipt-sum");
  sum.innerHTML = "";

  const addLine = (label, amount, cls = "") => {
    const tr = document.createElement("tr");
    const th = document.createElement("td");
    th.textContent = label;
    const td = document.createElement("td");
    td.textContent = amount;
    if (cls) tr.dataset.k = cls;
    tr.append(th, td);
    tb.appendChild(tr);
  };
  const addSum = (label, amount, cls = "") => {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = amount;
    if (cls) dd.dataset.k = cls;
    sum.append(dt, dd);
  };

  let total = null;
  if (q.ok) {
    total = q.total;
    if (q.items.length === 0) addLine(EN ? "Within one hour — free" : "1시간 이내 — 무료", "0");
    for (const it of q.items) addLine(it.label, won(it.amount));
    addSum(t.calc.subtotal, won(q.subtotal));
    if (q.waiverRate > 0) addSum(t.calc.waiver(q.waiverRate), `−${won(q.waiverAmount)}`);
    if (q.media > 0) addSum(t.calc.media, won(q.media));
    if (q.postage > 0) addSum(t.calc.postage, won(q.postage));
    if (q.floorLost > 0) addSum(t.calc.floor, `−${won(q.floorLost)}`);
  } else {
    const msg = q.reason === "combo" ? t.calc.invalid : q.reason === "size" ? t.calc.noSize : q.reason === "time" ? t.calc.noTime : t.calc.noQty;
    addLine(msg, "—");
  }
  $("#receipt-total").textContent = total == null ? "—" : `${won(total)}${EN ? " KRW" : "원"}`;
  $("#receipt-note").textContent = q.ok ? t.calc.note(targetName(v.target), methodName(v.method)) : "—";

  /* 여덟 확인 */
  const ul = $("#receipt-checks");
  ul.innerHTML = "";
  const needsView = v.method === "view" && ["doc", "edoc", "audio", "video", "film", "eav"].includes(v.target);
  const needsSize = ["paper", "convert", "partial", "print"].includes(v.method);
  const needsQty = v.method !== "view" || ["micro", "slide", "photo"].includes(v.target);
  const st = {
    target: q.ok ? "ok" : "bad",
    quantity: !q.ok ? (q.reason === "quantity" ? "bad" : "na") : (needsSize && !v.size ? "bad" : "ok"),
    time: needsView ? (v.minutes > 0 ? "ok" : "bad") : "na",
    conversion: v.target === "edoc" ? (v.partial && v.method !== "partial" ? "bad" : "ok") : "na",
    waiver: v.waiver == null ? "bad" : (v.waiver > 0 && !hasText(v.evidence) ? "bad" : (v.waiver > 0 ? "ok" : "na")),
    extras: v.postage != null && v.postage > 0 ? "ok" : "na",
    rounding: q.ok ? "ok" : "na",
    match: total == null ? "na" : (v.claimed == null ? "bad" : (v.claimed === total ? "ok" : "bad")),
  };
  for (const a of AXES) {
    const li = document.createElement("li");
    li.dataset.state = st[a.key];
    const i = document.createElement("i");
    i.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = t.calc.check[a.key];
    const mark = document.createElement("b");
    mark.textContent = st[a.key] === "ok" ? t.calc.ok : st[a.key] === "bad" ? t.calc.bad : t.calc.na;
    li.append(i, name, mark);
    ul.appendChild(li);
  }
  const diffEl = $("#calc-diff");
  if (total != null && v.claimed != null) {
    diffEl.textContent = t.calc.diff(v.claimed - total);
    diffEl.dataset.k = v.claimed - total === 0 ? "ok" : "bad";
  } else {
    diffEl.textContent = q.ok ? (EN ? "Change the values to see each line move." : "값을 바꾸면 항목별 금액이 함께 바뀝니다.") : "";
    delete diffEl.dataset.k;
  }
  return { q, v, total };
}

function targetName(k) {
  const map = EN
    ? { doc: "Documents", micro: "Microfilm", slide: "Slides", photo: "Photo film", audio: "Audio tape", video: "Video tape", film: "Film", edoc: "Electronic file", eav: "A/V file" }
    : { doc: "문서·도면·사진", micro: "마이크로필름", slide: "슬라이드", photo: "사진필름", audio: "녹음테이프", video: "녹화테이프", film: "영화필름", edoc: "전자파일", eav: "전자파일(오디오·비디오)" };
  return map[k] || "—";
}
function methodName(k) {
  const map = EN
    ? { view: "viewing", paper: "paper copy", dup: "duplicate", convert: "conversion", partial: "partial redaction", print: "print" }
    : { view: "열람", paper: "종이 사본", dup: "복제", convert: "전자파일 변환", partial: "부분공개", print: "사진 인화" };
  return map[k] || "—";
}

/* ── 대장 ─────────────────────────────────────────────── */
function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-total", "#k-diff"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate, r.asOf);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  $("#k-total").textContent = won(r.stats.computedTotal);
  $("#k-diff").textContent = signed(r.stats.diffTotal);
}

function flagsOf(row) {
  const c = classify(row);
  return {
    target: c.targetBad,
    quantity: c.quantityBad || c.timeBad,
    money: c.waiverBad || c.waiver === null || c.extrasBad || c.overLimit || c.roundingBad || c.matchBad || (c.computed != null && c.claimed == null),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    const verdict = rowVerdict(row);
    const who = hasText(row.applicantRaw) ? row.applicantRaw : "—";
    const whoText = row.id ? `${who} · ${row.id}` : who;
    const diff = c.computed != null && c.claimed != null ? c.claimed - c.computed : null;
    const cells = [
      [whoText, ""],
      [`${targetName(c.target)} · ${methodName(c.method)}`, ""],
      [c.computed == null ? "—" : won(c.computed), ""],
      [c.claimed == null ? "—" : won(c.claimed), ""],
      [diff == null ? "—" : signed(diff), diff ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wireCalc() {
  const ids = ["#c-target", "#c-method", "#c-qty", "#c-size", "#c-minutes", "#c-partial", "#c-waiver", "#c-evidence", "#c-media", "#c-postage", "#c-claimed"];
  for (const id of ids) {
    const el = $(id);
    el.addEventListener("input", () => {
      $("#c-qty-label").textContent = qtyLabel($("#c-target").value, $("#c-method").value);
      renderCalc();
    });
    el.addEventListener("change", renderCalc);
  }
  $("#c-qty-label").textContent = qtyLabel($("#c-target").value, $("#c-method").value);
}

function wire() {
  wireCalc();
  renderCalc();
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("feeview-report.json", toJson(state), "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("feeview-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const head = EN ? "Disclosure fee check — Feeview" : "공개 청구 수수료 검산 — Feeview";
    download("feeview-report.txt", `${head}\n\n${t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n")}\n`, "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
