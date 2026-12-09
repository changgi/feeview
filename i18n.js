/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 계산기": "01 — Calculator",
"0103 이하늘": "0103 Haneul Lee",
"0104 최민지": "0104 Minji Choi",
"0105 정우진": "0105 Woojin Jung",
"02 — 대장": "02 — Register",
"03 — 판정": "03 — Verdict",
"04 — 청구별": "04 — By claim",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"12건 · 16열": "12 claims · 16 columns",
"75–90점": "75–90",
"75점 미만": "Under 75",
"90점 이상": "90 and above",
"A3 사본": "A3 copy",
"A3 이상": "A3 and above",
"B4 이하": "B4 and below",
"CSV 저장": "Save CSV",
"Feeview 홈": "Feeview home",
"GitHub 저장소": "GitHub repository",
"JSON 저장": "Save JSON",
"MIT 라이선스": "MIT licence",
"TXT 저장": "Save TXT",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT Licence · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「공공기관의 정보공개에 관한 법률」 제17조는 공개를 청구하는 자에게 수수료와 우송료를 부담하게 할 수 있다고 정하고, 시행규칙 제7조는 그 금액을 별표와 같다고 합니다(시행 2025. 9. 19.). 문서·도면·사진의 열람은 1일 1시간 이내 무료, 1시간 초과 시 30분마다 1,000원이고, 사본은 A3 이상 300원에 1장 초과마다 100원, B4 이하 250원에 1장 초과마다 50원입니다. 마이크로필름·슬라이드·사진필름·테이프는 매체별 단가가 따로 있고, 전자파일은 문서와 오디오·비디오로 나뉩니다. 이 도구는 그 단가를 그대로 씁니다.": "Article 17 of the Official Information Disclosure Act lets a public institution charge the requester a fee and postage, and Article 7 of the Enforcement Rule sets the amounts in its schedule (in force 19 September 2025). Viewing documents, drawings and photographs is free for the first hour of a day and 1,000 won per 30 minutes beyond it; a copy is 300 won for A3 and above plus 100 won per extra page, and 250 won for B4 and below plus 50 won per extra page. Microfilm, slides, photo film and tape have their own rates, and electronic files split into documents and audio/video. This tool uses those rates as they stand.",
"감면": "Waiver",
"감면 증빙": "Waiver evidence",
"감면·금액": "Waiver or money",
"감면·증빙": "Waiver & evidence",
"감면은 증빙과 함께, 100원은 버린다": "A waiver needs evidence; 100 won is dropped",
"검산하기": "Check",
"계산": "Computed",
"계산 규칙": "Fee rules",
"계산 기준": "Fee rules",
"계산 합계": "computed total",
"계산기": "Calculator",
"공개 청구 수수료 대장": "Disclosure fee register",
"공개방법": "Method",
"규격": "Size",
"규격 없음": "No size",
"규칙": "Rules",
"금액": "Amount",
"기재": "Recorded",
"기재 일치": "Matches the claim",
"기재된 수수료 (원)": "Recorded fee (won)",
"기재와 차액": "difference",
"낮음": "Low",
"내 청구 대장 넣기": "Try my own register",
"녹음테이프(오디오)": "Audio tape",
"녹화테이프(비디오)": "Video tape",
"높음": "High",
"단가는 시행규칙 별표에서 온다": "The rates come from the schedule",
"대상·방법": "Target & method",
"대상과 방법을 고르면 별표의 단가가 붙습니다. 수량은 사본이면 장, 마이크로필름·슬라이드·사진필름이면 컷, 테이프면 개·롤, 전자파일 복제면 MB로 적습니다. 열람은 분으로 적고, 1시간을 넘긴 30분마다 1,000원이 붙습니다. 전자파일 변환은 사본 수수료의 1/2, 부분공개를 위한 지움·변환은 사본 수수료와 같습니다. 감면은 수수료에만 적용하고 매체비용과 우송료는 실비로 더합니다. 합계는 100원 단위 미만을 버립니다.": "Choose a target and a method and the schedule's rate appears. Quantity is pages for copies, cuts for microfilm, slides and photo film, items or rolls for tape, and MB for electronic copies. Viewing is in minutes: the first hour is free and each 30 minutes beyond it adds 1,000 won. Converting to an electronic file is half a paper copy; redaction plus conversion for a partial release is the same as a paper copy. A waiver applies to the fee only; media cost and postage are real costs added on top. Anything under 100 won is dropped.",
"대상유형": "Target",
"대장": "Register",
"대장 파일 고르기": "Choose a register file",
"마이크로필름": "Microfilm",
"막대 하나가 청구 한 건이고, 길이는 그 행의 산정 점수입니다. 점수가 낮은 청구부터 보면 대장 전체가 가장 빨리 맞습니다. 90점 아래 행에는 표시를 붙였습니다.": "One bar is one claim and its length is that row's score. Starting from the lowest brings the whole register into line fastest. Rows under 90 are marked.",
"만든 사람": "The maker",
"매체비용 (원)": "Media cost (won)",
"머리글 예 — 청구번호, 신청인, 접수일, 대상유형, 공개방법, 수량, 규격, 열람시간, 부분공개, 감면, 감면증빙, 우송, 우송료, 매체비용, 기재수수료, 비고. 금액은 원 단위 숫자로 적고, 감면은 없음·50%·100%로 적습니다.": "Header example — claim ID, applicant, filed, target, method, quantity, size, viewing minutes, partial, waiver, evidence, post, postage, media cost, recorded fee, note. Amounts in won as numbers; waiver as none, 50% or 100%.",
"머리글 한 줄과 청구 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 대상유형·공개방법은 계산기의 목록과 같은 낱말로 적고, 수량·규격·열람시간·부분공개·감면·감면증빙·우송·우송료·매체비용·기재수수료를 적습니다. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "One header line and one line per claim. Commas and tabs are both accepted, and a table copied from a spreadsheet can be pasted in. Write the target and method with the same words as the calculator, then quantity, size, viewing time, partial, waiver, evidence, post, postage, media cost and the recorded fee. Slightly different column names are recognised; missing columns are skipped.",
"무엇을 더하고, 무엇을 묻지 않는가": "What is added, and what is not asked",
"문서·도면·사진": "Documents, drawings, photographs",
"문장 복사": "Copy the text",
"문제 유형 필터": "Problem type filter",
"바닥글 링크": "Footer links",
"바로 검산하기": "Check the sample",
"발견한 것": "What was found",
"방법": "Method",
"버전": "Version",
"변환·감면": "Converted · waived",
"변환은 절반, 부분공개는 그대로": "Conversion is half, redaction is full",
"별표는 전자파일(문서·도면·사진 등)의 복제를 무료로 하되 매체비용은 별도로 두고, 정보공개 처리를 위하여 전자파일로 변환하는 작업이 필요한 경우에는 사본(종이출력물) 수수료의 1/2로, 부분공개 처리를 위하여 지움 작업과 변환 작업이 모두 필요한 경우에는 사본 수수료와 동일하게 산정하도록 합니다. 이 도구는 변환에 1/2을, 부분공개에 1을 곱하고, 부분공개 표시가 있는데 사본으로 청구된 행은 따로 짚습니다.": "The schedule makes copying an electronic file (documents, drawings, photographs) free with media cost separate; where conversion to an electronic file is needed for disclosure it charges half the paper-copy fee, and where both redaction and conversion are needed for a partial release it charges the same as a paper copy. This tool multiplies conversion by one half and partial redaction by one, and flags rows marked partial that were priced as an ordinary copy.",
"보고서": "Report",
"보통": "Medium",
"복제": "Duplicate",
"부분공개": "Partial",
"부분공개 지움·변환": "Partial redaction",
"비우기": "Clear",
"사용 안내": "Read me",
"사진 인화": "Photo print",
"사진필름": "Photo film",
"산정 항목": "items",
"산정 항목 여덟": "The eight fee checks",
"수량 (장)": "Quantity (pages)",
"수량·규격": "Quantity & size",
"수량·시간": "Quantity or time",
"수수료 계산기": "Fee calculator",
"수수료 계산기로 바로 가기": "Skip to the fee calculator",
"수수료 산정 내역": "Fee line items",
"수수료 정합성": "Fee consistency",
"수수료가 맞나": "add up?",
"숫자에 조건을 붙여": "Numbers with their conditions",
"슬라이드": "Slides",
"시행령 제17조제3항은 비영리의 학술·공익 단체 또는 법인의 학술·연구·행정감시, 교수·교사·학생의 교육·연구, 그 밖에 공공복리 유지·증진을 위한 경우 수수료를 감면할 수 있다고 정하고, 행정안전부 정보공개운영규정 제30조제3항은 감면을 총 수수료의 50% 이내로 둡니다. 국가기록원 기록물 공개서비스 규정 별표 1은 기증자와 본인 기록에 100%를 두기도 합니다. 별표 비고 3은 수수료 중 100원 단위 미만 금액을 계산하지 아니한다고 합니다. 이 도구는 감면 사유와 증빙이 함께 적히지 않은 행을 짚고, 합계에서 100원 미만을 버립니다.": "Article 17(3) of the Enforcement Decree allows a waiver for non-profit academic or public-interest bodies and corporations for research or administrative scrutiny, for teachers and students for education or research, and for other public-interest grounds; Article 30(3) of the Ministry of the Interior and Safety operating rules keeps a waiver within 50% of the total. Annex 1 to the National Archives disclosure-service rules allows 100% for donors and a person's own records. Note 3 to the schedule says amounts under 100 won are not counted. This tool flags rows where a waiver has no evidence and drops anything under 100 won from the total.",
"심각도 필터": "Severity filter",
"아니오": "No",
"어느 청구부터 다시 볼까": "Which claim to look at first",
"없음": "None",
"여덟 항목": "Eight items",
"여덟 항목 가운데 넷": "Four of the eight items",
"열람 수수료 검산": "Disclosure fee check",
"열람 시간 (분)": "Viewing time (minutes)",
"열람·시청": "Viewing",
"영수증": "Receipt",
"영화필름": "Film",
"예 — 비영리 학술단체 등록증": "e.g. non-profit academic body registration",
"예 — 지움 작업": "Yes — redaction work",
"우송료 (원)": "Postage (won)",
"원 단위 절사": "won rounding",
"이 대장은 계산과 맞나": "Does this register add up",
"이 도구는 대장에 적힌 값과 별표의 단가만 셉니다. 그 청구가 적법했는지, 비공개 처분이 타당했는지는 판단하지 않습니다. 기관의 조례·규정이 별표와 다르면 단가를 고쳐 쓰세요. 같은 생태계의 Sunlight는 정보공개 처리 절차를, Unseal은 비공개 기록의 재분류를, Onloan은 대여·반출을 봅니다. Feeview는 수수료의 계산과 기재만 봅니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts the values in the register against the schedule. It does not judge whether the claim was lawful or whether a refusal was sound. Where an institution's own ordinances or rules differ from the schedule, change the rates. In the same family, Sunlight looks at the disclosure process, Unseal at reclassification of closed records and Onloan at loans and transfers; Feeview looks only at the fee and how it was recorded. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 수수료를 계산합니다. JavaScript를 켜 주세요.": "This tool computes the fee in your browser. Please turn on JavaScript.",
"이 청구서,": "Does this claim",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전자파일 변환": "Convert to a file",
"전자파일(문서·도면·사진)": "Electronic file (documents)",
"전자파일(오디오·비디오)": "Electronic file (audio, video)",
"전체": "All",
"점수는 여덟 항목의 합입니다. 항목마다 그 항목이 걸리는 청구만 분모로 셉니다. 열람이 아닌 청구에는 열람 시간을 묻지 않고, 전자파일이 아닌 청구에는 변환·부분공개를 묻지 않습니다. 감면이 없는 청구에는 증빙을 묻지 않습니다.": "The score is the sum of eight items. Each item counts only the claims it applies to: viewing time is not asked of a copy, conversion is not asked of a paper claim, and evidence is not asked where there is no waiver.",
"점수를 가장 많이 잃은 항목부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 계산 합계와 차액이 어떻게 움직이는지 남기세요. 이미 발송한 청구서는 되돌릴 수 없지만, 같은 자리에서 다음 청구가 어긋나지 않게 하는 것이 이 목록의 목적입니다.": "Start with the item that lost the most points. After fixing, run the same register again and note how the computed total and the difference move. A claim already sent cannot be recalled, but this list is how the next one at the same desk does not drift.",
"정보공개 청구 한 건의 열람·복사 수수료를 「공공기관의 정보공개에 관한 법률 시행규칙」 제7조 별표의 단가로 계산합니다. 대상과 방법, 수량과 규격, 열람 시간, 전자파일 변환과 부분공개 지움 작업, 감면과 증빙, 매체비용과 우송료, 100원 단위 절사, 그리고 청구서에 적힌 금액과의 차이를 여덟 항목으로 견줍니다. 받은 청구서가 계산보다 많거나 적은 행을 금액과 함께 짚습니다. 청구서는 저장되지도 전송되지도 않습니다.": "Compute the viewing and copying fee of one public-information disclosure claim from the schedule in Article 7 of the Enforcement Rule of the Official Information Disclosure Act. Eight items are checked: target and method, quantity and size, viewing time, file conversion and partial redaction, waiver and evidence, media cost and postage, rounding to 100 won, and the difference from the amount written on the claim. Rows where the recorded fee is above or below the schedule are listed with the amount. The register is neither stored nor sent.",
"정보공개 청구의 열람·복사 수수료를 시행규칙 별표로 계산하고, 감면·변환·부분공개·우송·100원 절사와 기재 금액을 여덟 항목으로 검산하는 정적 페이지입니다. 청구서를 저장하거나 어디로 보내지 않습니다.": "A static page that computes the viewing and copying fee of a disclosure claim from the Enforcement Rule schedule and checks waiver, conversion, partial redaction, postage, rounding to 100 and the recorded amount in eight items. It neither stores the register nor sends it anywhere.",
"종이 사본": "Paper copy",
"주요 섹션": "Main sections",
"지적 10건": "10 findings",
"차액": "Difference",
"청구": "Claim",
"청구 수": "claims",
"청구 한 건": "One claim",
"청구·계산·기재·판정": "Claim, computed, recorded, verdict",
"청구마다 그 숫자가 나온 조건(대상, 방법, 수량, 단가, 감면, 절사)을 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 다시 볼 청구와 자리를 정리할 뿐입니다.": "For each claim the conditions behind the number — target, method, quantity, rate, waiver, rounding — are recorded with it. This report does not assess the officer's work; it only lists the claims and places to look at again.",
"청구마다 한 줄이면 됩니다": "One line per claim is enough",
"청구별": "By claim",
"청구할 금액": "Amount to charge",
"판정": "Verdict",
"표본 · 한빛기록관 2026년 11월 공개 청구 수수료 대장": "Sample · Hanbit Archives, November 2026 disclosure fee register",
"표본 — 계산과 맞는 대장": "Sample — matching amounts",
"표본 — 다른 금액이 섞인 대장": "Sample — amounts that differ",
"표본 값은 B4 사본 12장(250원 + 11장 × 50원 = 800원)에 감면이 없는 경우입니다. 우송료를 적으면 합계에 더하고, 100원 미만은 버립니다.": "The sample is 12 B4 copies (250 won + 11 × 50 won = 800 won) with no waiver. Postage is added to the total and anything under 100 won is dropped.",
"표본 청구": "sample claims",
"표본 청구 대장의 수수료 검산 요약": "Sample disclosure fee register check summary",
"한 건이면 여기서 바로": "One claim, right here",
"할 일": "To do",
"항목": "Item",
"행 평균": "row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Feeview — does this disclosure fee add up";
  var META_EN = {"og:locale": "en_US", "og:title": "Does this disclosure fee add up", "og:description": "Compute a disclosure fee from the schedule and check waiver, conversion, partial redaction, postage and rounding against the recorded amount. The register never leaves the browser.", "twitter:title": "Feeview — does this disclosure fee add up", "twitter:description": "Twelve A3 copies, a converted file, a redacted partial release, a 50% waiver, registered post — rows where the recorded fee differs.", "description": "Compute the viewing and copying fee of a Korean public-information disclosure claim from the Enforcement Rule schedule, and check waiver, conversion, partial redaction, postage, rounding to 100 and the recorded amount in eight items. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
