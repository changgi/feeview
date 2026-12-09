import { describe, it, expect } from "vitest";
import {
  analyze, quote, parseTable, classify, toCsv, toJson, waiverKind, targetKind, methodKind,
  sizeKind, num, rowVerdict, gradeOf, money, PRICES,
} from "../assets/feeview.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const q = (over) => quote({ target: "doc", method: "paper", qty: 1, size: "B4", minutes: null, partial: false, waiver: 0, media: 0, postage: 0, ...over });

describe("별표 단가", () => {
  it("B4 사본은 250원에 1장 초과마다 50원", () => {
    expect(q({ qty: 1, size: "B4" }).total).toBe(200);       /* 250 → 100원 미만 버림 */
    expect(q({ qty: 2, size: "B4" }).total).toBe(300);       /* 300 */
    expect(q({ qty: 12, size: "B4" }).total).toBe(800);      /* 800 */
  });

  it("A3 사본은 300원에 1장 초과마다 100원", () => {
    expect(q({ qty: 1, size: "A3" }).total).toBe(300);
    expect(q({ qty: 12, size: "A3" }).total).toBe(1400);
    expect(q({ qty: 3, size: "A3" }).subtotal).toBe(500);
  });

  it("열람은 1시간까지 무료, 30분마다 1,000원", () => {
    expect(q({ method: "view", qty: 1, minutes: 0 }).total).toBe(0);
    expect(q({ method: "view", qty: 1, minutes: 60 }).total).toBe(0);
    expect(q({ method: "view", qty: 1, minutes: 61 }).total).toBe(1000);
    expect(q({ method: "view", qty: 1, minutes: 90 }).total).toBe(1000);
    expect(q({ method: "view", qty: 1, minutes: 91 }).total).toBe(2000);
    expect(q({ method: "view", qty: 1, minutes: 150 }).total).toBe(3000);
  });

  it("마이크로필름 열람은 10컷 500원, 1컷 초과마다 100원", () => {
    expect(q({ target: "micro", method: "view", qty: 10 }).subtotal).toBe(500);
    expect(q({ target: "micro", method: "view", qty: 14 }).subtotal).toBe(900);
  });

  it("슬라이드·사진필름·인화 단가", () => {
    expect(q({ target: "slide", method: "view", qty: 3 }).subtotal).toBe(600);
    expect(q({ target: "photo", method: "view", qty: 3 }).subtotal).toBe(300);
    expect(q({ target: "photo", method: "print", qty: 5, size: "5x7" }).subtotal).toBe(3700);
    expect(q({ target: "photo", method: "dup", qty: 2 }).subtotal).toBe(12000);
  });

  it("테이프 복제와 전자파일 복제", () => {
    expect(q({ target: "audio", method: "dup", qty: 2 }).subtotal).toBe(10000);
    expect(q({ target: "video", method: "dup", qty: 1 }).subtotal).toBe(5000);
    expect(q({ target: "edoc", method: "dup", qty: 10 }).subtotal).toBe(0);
    expect(q({ target: "eav", method: "dup", qty: 2048 }).subtotal).toBe(1600);
  });

  it("전자파일 시청은 1,500원에 30분 초과 10분마다 500원", () => {
    expect(q({ target: "eav", method: "view", minutes: 30 }).subtotal).toBe(1500);
    expect(q({ target: "eav", method: "view", minutes: 45 }).subtotal).toBe(2500);
  });
});

describe("변환·부분공개·감면·절사", () => {
  it("변환은 사본의 1/2", () => {
    expect(q({ target: "edoc", method: "convert", qty: 10, size: "B4" }).subtotal).toBe(350);
    expect(q({ target: "edoc", method: "convert", qty: 10, size: "B4" }).total).toBe(300);
  });

  it("부분공개 지움·변환은 사본과 같다", () => {
    expect(q({ target: "edoc", method: "partial", qty: 8, size: "B4" }).subtotal).toBe(600);
    expect(q({ target: "edoc", method: "partial", qty: 18, size: "A3" }).subtotal).toBe(2000);
  });

  it("감면은 수수료에만 적용하고 매체·우송료는 실비", () => {
    const r = q({ target: "edoc", method: "convert", qty: 10, size: "B4", waiver: 0.5, media: 1000, postage: 3000 });
    expect(r.subtotal).toBe(350);
    expect(r.waiverAmount).toBe(175);
    expect(r.raw).toBe(4175);
    expect(r.total).toBe(4100);          /* 4,175 → 100원 미만 버림 */
    expect(r.floorLost).toBe(75);
  });

  it("100% 감면이면 수수료는 0, 실비만 남는다", () => {
    const r = q({ qty: 10, size: "B4", waiver: 1, postage: 3000 });
    expect(r.total).toBe(3000);
  });

  it("합계는 100원 단위 미만을 버린다", () => {
    const r = q({ qty: 5, size: "B4" });
    expect(r.subtotal).toBe(450);
    expect(r.total).toBe(400);
    expect(r.floorLost).toBe(50);
  });

  it("별표에 없는 조합은 계산하지 않는다", () => {
    expect(q({ target: "doc", method: "dup" }).ok).toBe(false);
    expect(q({ target: "film", method: "dup" }).ok).toBe(false);
    expect(q({ target: "edoc", method: "paper", size: null }).ok).toBe(false);
  });
});

describe("값 해석", () => {
  it("감면 표기", () => {
    expect(waiverKind("없음")).toBe(0);
    expect(waiverKind("0")).toBe(0);
    expect(waiverKind("50%")).toBe(0.5);
    expect(waiverKind("0.5")).toBe(0.5);
    expect(waiverKind("100%")).toBe(1);
    expect(waiverKind("30%")).toBe(null);
  });

  it("대상·방법·규격 표기", () => {
    expect(targetKind("문서·도면·사진")).toBe("doc");
    expect(targetKind("전자파일(오디오·비디오)")).toBe("eav");
    expect(targetKind("Electronic file")).toBe("edoc");
    expect(methodKind("사본")).toBe("paper");
    expect(methodKind("Copy")).toBe("paper");
    expect(methodKind("Conversion")).toBe("convert");
    expect(sizeKind("A3 이상")).toBe("A3");
    expect(sizeKind("B4 이하")).toBe("B4");
    expect(num("3,000원")).toBe(3000);
  });
});

describe("대장 파싱", () => {
  it("한국어 머리글 16열", () => {
    const t = parseTable(SAMPLE_BAD_KO);
    expect(t.ok).toBe(true);
    expect(t.rows.length).toBe(12);
    expect(t.rows[3].qtyRaw).toBe("10");
    expect(t.rows[3].sizeRaw).toBe("B4 이하");
  });

  it("영문 머리글도 읽는다", () => {
    const t = parseTable(SAMPLE_BAD_EN);
    expect(t.ok).toBe(true);
    expect(t.rows.length).toBe(12);
    expect(classify(t.rows[0]).computed).toBe(1000);
  });

  it("머리글이 없으면 거절한다", () => {
    expect(parseTable("1,2,3\n4,5,6").ok).toBe(false);
  });
});

describe("대장 판정", () => {
  it("표본 대장 78.6 B", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(78.6);
    expect(r.grade).toBe("B");
    expect(r.stats.rows).toBe(12);
    expect(r.stats.findings).toBe(10);
    expect(r.stats.highCount).toBe(5);
    expect(r.stats.medCount).toBe(3);
    expect(r.stats.lowCount).toBe(2);
    expect(r.axes.target).toBe(11);
    expect(r.axes.quantity).toBe(9.3);
    expect(r.axes.time).toBe(5);
    expect(r.axes.conversion).toBe(10.5);
    expect(r.axes.waiver).toBe(12.7);
    expect(r.axes.extras).toBe(9.1);
    expect(r.axes.rounding).toBe(7.5);
    expect(r.axes.match).toBe(13.5);
  });

  it("합계와 차액", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.computedTotal).toBe(14700);
    expect(r.stats.claimedTotal).toBe(14600);
    expect(r.stats.diffTotal).toBe(-100);
    expect(r.stats.under).toBe(1);
    expect(r.stats.over).toBe(1);
    expect(r.stats.unbilled).toBe(4);
    expect(r.stats.waived).toBe(2);
    expect(r.stats.partial).toBe(2);
    expect(r.stats.postage).toBe(3000);
  });

  it("지적 코드", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("combo_invalid");
    expect(codes).toContain("qty_missing");
    expect(codes).toContain("size_missing");
    expect(codes).toContain("time_missing");
    expect(codes).toContain("partial_method");
    expect(codes).toContain("waiver_evidence");
    expect(codes).toContain("postage_missing");
    expect(codes).toContain("undercharge");
    expect(codes).toContain("overcharge");
    expect(codes).toContain("rounding_off");
  });

  it("맞는 대장은 100점", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.stats.findings).toBe(0);
    expect(r.stats.diffTotal).toBe(0);
    expect(r.stats.computedTotal).toBe(19500);
  });

  it("영문 대장도 같은 단가로 센다", () => {
    const r = analyze(SAMPLE_BAD_EN);
    expect(r.score).toBe(81.8);
    expect(r.stats.rows).toBe(12);
    expect(r.stats.computedTotal).toBe(14700);
  });

  it("행 판정", () => {
    const t = parseTable(SAMPLE_BAD_KO);
    expect(rowVerdict(t.rows[6])).toBe("target");
    expect(rowVerdict(t.rows[7])).toBe("quantity");
    expect(rowVerdict(t.rows[9])).toBe("time");
    expect(rowVerdict(t.rows[0])).toBe("clear");
  });

  it("빈 대장", () => {
    expect(analyze("").ok).toBe(false);
  });
});

describe("내보내기", () => {
  it("CSV 12행과 머리글", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0]).toContain("계산 수수료");
    expect(lines[4]).toContain("100");
  });

  it("JSON에 합계와 행이 들어간다", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    const j = JSON.parse(toJson(r));
    expect(j.tool).toBe("Feeview");
    expect(j.rows.length).toBe(12);
    expect(j.totals.computed).toBe(19500);
    expect(j.rows[0].computed).toBe(1000);
  });
});

describe("보조", () => {
  it("등급", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(78.6)).toBe("B");
    expect(gradeOf(50)).toBe("D");
  });

  it("천 단위 쉼표", () => {
    expect(money(14700)).toBe("14,700");
    expect(money(0)).toBe("0");
  });

  it("단가표는 시행규칙 별표", () => {
    expect(PRICES.paper.A3).toEqual([300, 100]);
    expect(PRICES.paper.B4).toEqual([250, 50]);
    expect(PRICES.microPaper.B4).toEqual([250, 150]);
  });
});
