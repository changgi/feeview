/*!
 * samples.js — Feeview 표본. 모두 가상의 기관(한빛기록관)과 가상의 청구다.
 * 실제 청구서·신청인과 무관하다. 값은 「정보공개법 시행규칙」 제7조 별표(2025. 9. 19.)의 단가로 계산했다.
 */

const HEAD_KO = "청구번호,신청인,접수일,대상유형,공개방법,수량,규격,열람시간,부분공개,감면,감면증빙,우송,우송료,매체비용,기재수수료,비고";

const BAD_KO = [
  "FV-2026-0101,김서연,2026-11-24,문서·도면·사진,열람,20,,90,아니오,없음,,아니오,0,0,1000,열람실 방문",
  "FV-2026-0102,박준호,2026-11-24,문서·도면·사진,사본,10,B4 이하,,아니오,없음,,아니오,0,0,700,우편 아님",
  "FV-2026-0103,이하늘,2026-11-25,문서·도면·사진,사본,12,A3 이상,,아니오,없음,,예,3000,0,4450,등기 발송",
  "FV-2026-0104,최민지,2026-11-25,전자파일,변환,10,B4 이하,,아니오,50%,비영리 학술단체 등록증,아니오,0,0,400,연구 목적",
  "FV-2026-0105,정우진,2026-11-26,전자파일,부분공개,18,A3 이상,,예,없음,,예,,0,1500,우송료 누락",
  "FV-2026-0106,한지수,2026-11-26,마이크로필름,열람,14,,,아니오,없음,,아니오,0,0,900,리더기 2대",
  "FV-2026-0107,오세훈,2026-11-27,문서·도면·사진,복제,5,A3 이상,,아니오,없음,,아니오,0,0,500,매체 제공 요청",
  "FV-2026-0108,서지안,2026-11-27,문서·도면·사진,사본,,B4 이하,,아니오,없음,,아니오,0,0,700,매수 미기재",
  "FV-2026-0109,강도윤,2026-11-28,전자파일,변환,6,,,아니오,없음,,아니오,0,0,500,규격 미기재",
  "FV-2026-0110,윤예린,2026-11-28,문서·도면·사진,열람,,,,아니오,없음,,아니오,0,0,0,열람 시간 미기재",
  "FV-2026-0111,임하람,2026-11-29,전자파일,사본,8,B4 이하,,예,없음,,아니오,0,0,650,부분공개 청구",
  "FV-2026-0112,백승우,2026-11-29,녹음테이프,복제,2,개,,아니오,50%,,아니오,0,0,5000,구술자료 복제",
].join("\n");

const CLEAN_KO = [
  "FV-2026-0101,김서연,2026-11-24,문서·도면·사진,열람,20,,90,아니오,없음,,아니오,0,0,1000,열람실 방문",
  "FV-2026-0102,박준호,2026-11-24,문서·도면·사진,사본,10,B4 이하,,아니오,없음,,아니오,0,0,700,직접 수령",
  "FV-2026-0103,이하늘,2026-11-25,문서·도면·사진,사본,12,A3 이상,,아니오,없음,,예,3000,0,4400,등기 발송",
  "FV-2026-0104,최민지,2026-11-25,전자파일,변환,10,B4 이하,,아니오,50%,비영리 학술단체 등록증,아니오,0,0,100,연구 목적",
  "FV-2026-0105,정우진,2026-11-26,전자파일,부분공개,18,A3 이상,,예,없음,,예,3500,0,5500,등기 발송",
  "FV-2026-0106,한지수,2026-11-26,마이크로필름,열람,14,,,아니오,없음,,아니오,0,0,900,리더기 2대",
  "FV-2026-0107,오세훈,2026-11-27,문서·도면·사진,사본,5,A3 이상,,아니오,없음,,아니오,0,0,700,직접 수령",
  "FV-2026-0108,서지안,2026-11-27,문서·도면·사진,사본,5,B4 이하,,아니오,없음,,아니오,0,0,400,직접 수령",
  "FV-2026-0109,강도윤,2026-11-28,전자파일,변환,6,B4 이하,,아니오,없음,,아니오,0,0,200,전자우편 송부",
  "FV-2026-0110,윤예린,2026-11-28,문서·도면·사진,열람,5,,45,아니오,없음,,아니오,0,0,0,1시간 이내",
  "FV-2026-0111,임하람,2026-11-29,전자파일,부분공개,8,B4 이하,,예,없음,,아니오,0,0,600,부분공개 처리",
  "FV-2026-0112,백승우,2026-11-29,녹음테이프,복제,2,개,,아니오,50%,비영리 공익단체 확인서,아니오,0,0,5000,구술자료 복제",
].join("\n");

const HEAD_EN = "Claim ID,Applicant,Filed,Target,Method,Quantity,Size,Viewing minutes,Partial,Waiver,Evidence,Post,Postage,Media cost,Fee claimed,Note";

const BAD_EN = [
  "FV-2026-0101,Seoyeon Kim,2026-11-24,Documents,Viewing,20,,90,No,None,,No,0,0,1000,Reading room visit",
  "FV-2026-0102,Junho Park,2026-11-24,Documents,Copy,10,B4,,No,None,,No,0,0,700,Collected in person",
  "FV-2026-0103,Haneul Lee,2026-11-25,Documents,Copy,12,A3,,No,None,,Yes,3000,0,4450,Registered post",
  "FV-2026-0104,Minji Choi,2026-11-25,Electronic file,Conversion,10,B4,,No,50%,Non-profit academic body registration,No,0,0,400,Research purpose",
  "FV-2026-0105,Woojin Jung,2026-11-26,Electronic file,Partial,18,A3,,Yes,None,,Yes,,0,1500,Postage left out",
  "FV-2026-0106,Jisu Han,2026-11-26,Microfilm,Viewing,14,,,No,None,,No,0,0,900,Two readers",
  "FV-2026-0107,Sehun Oh,2026-11-27,Documents,Duplicate,5,A3,,No,None,,No,0,0,500,Media copy requested",
  "FV-2026-0108,Jian Seo,2026-11-27,Documents,Copy,,B4,,No,None,,No,0,0,700,Quantity omitted",
  "FV-2026-0109,Doyun Kang,2026-11-28,Electronic file,Conversion,6,,,No,None,,No,0,0,500,Size omitted",
  "FV-2026-0110,Yerin Yoon,2026-11-28,Documents,Viewing,,,,No,None,,No,0,0,0,Viewing time omitted",
  "FV-2026-0111,Hararm Lim,2026-11-29,Electronic file,Copy,8,B4,,Yes,None,,No,0,0,650,Partial disclosure requested",
  "FV-2026-0112,Seungwoo Baek,2026-11-29,Audio tape,Duplicate,2,Ea,,No,50%,,No,0,0,5000,Oral history copy",
].join("\n");

const CLEAN_EN = [
  "FV-2026-0101,Seoyeon Kim,2026-11-24,Documents,Viewing,20,,90,No,None,,No,0,0,1000,Reading room visit",
  "FV-2026-0102,Junho Park,2026-11-24,Documents,Copy,10,B4,,No,None,,No,0,0,700,Collected in person",
  "FV-2026-0103,Haneul Lee,2026-11-25,Documents,Copy,12,A3,,No,None,,Yes,3000,0,4400,Registered post",
  "FV-2026-0104,Minji Choi,2026-11-25,Electronic file,Conversion,10,B4,,No,50%,Non-profit academic body registration,No,0,0,100,Research purpose",
  "FV-2026-0105,Woojin Jung,2026-11-26,Electronic file,Partial,18,A3,,Yes,None,,Yes,3500,0,5500,Registered post",
  "FV-2026-0106,Jisu Han,2026-11-26,Microfilm,Viewing,14,,,No,None,,No,0,0,900,Two readers",
  "FV-2026-0107,Sehun Oh,2026-11-27,Documents,Copy,5,A3,,No,None,,No,0,0,700,Collected in person",
  "FV-2026-0108,Jian Seo,2026-11-27,Documents,Copy,5,B4,,No,None,,No,0,0,400,Collected in person",
  "FV-2026-0109,Doyun Kang,2026-11-28,Electronic file,Conversion,6,B4,,No,None,,No,0,0,200,Sent by email",
  "FV-2026-0110,Yerin Yoon,2026-11-28,Documents,Viewing,5,,45,No,None,,No,0,0,0,Within one hour",
  "FV-2026-0111,Hararm Lim,2026-11-29,Electronic file,Partial,8,B4,,Yes,None,,No,0,0,600,Partial disclosure",
  "FV-2026-0112,Seungwoo Baek,2026-11-29,Audio tape,Duplicate,2,Ea,,No,50%,Non-profit public-interest body certificate,No,0,0,5000,Oral history copy",
].join("\n");

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return (en ? HEAD_EN + "\n" + CLEAN_EN : HEAD_KO + "\n" + CLEAN_KO);
  return en ? HEAD_EN + "\n" + BAD_EN : HEAD_KO + "\n" + BAD_KO;
}

export const SAMPLE_BAD_KO = HEAD_KO + "\n" + BAD_KO;
export const SAMPLE_CLEAN_KO = HEAD_KO + "\n" + CLEAN_KO;
export const SAMPLE_BAD_EN = HEAD_EN + "\n" + BAD_EN;
export const SAMPLE_CLEAN_EN = HEAD_EN + "\n" + CLEAN_EN;
