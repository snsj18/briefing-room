const path = require("path");
const PptxGenJS = require("pptxgenjs");

const ROOT = path.resolve(__dirname, "..");
const SHOTS = path.join(ROOT, "screenshots");
const OUT = path.join(ROOT, "BriefingRoom-발표.pptx");

const BG = "09090b";
const CARD = "18181b";
const LINE = "27272a";
const TEXT = "FAFAFA";
const MUTED = "A1A1AA";
const DIM = "71717A";
const EM = "34D399";
const EM2 = "10B981";
const AMBER = "FBBF24";
const FONT = "Apple SD Gothic Neo";

function footer(slide, num) {
  slide.addText("BRIEFINGROOM", {
    x: 0.55,
    y: 7.12,
    w: 4,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    color: DIM,
    margin: 0,
  });
  slide.addText(String(num).padStart(2, "0") + " / 11", {
    x: 11.4,
    y: 7.12,
    w: 1.4,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    color: DIM,
    align: "right",
    margin: 0,
  });
}

function addBar(slide) {
  slide.addShape(slide._pres ? undefined : "rect", {});
}

async function build() {
  const pres = new PptxGenJS();
  pres.defineLayout({ name: "WIDE16x9", width: 13.333, height: 7.5 });
  pres.layout = "WIDE16x9";
  pres.title = "BriefingRoom 발표";
  pres.author = "BriefingRoom";
  pres.subject = "프로젝트 발표 자료";

  const blank = {
    fill: { color: BG },
  };

  // 1 Cover
  {
    const s = pres.addSlide();
    s.addNotes("한 문장: 뉴스를 붙여 넣으면 종목 브리핑이 한 화면에 나옵니다.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("프로젝트 발표", { x: 0.7, y: 2.05, w: 11, h: 0.35, fontFace: FONT, fontSize: 13, color: EM, bold: true, margin: 0 });
    s.addText("BriefingRoom", { x: 0.7, y: 2.4, w: 12, h: 1.0, fontFace: FONT, fontSize: 48, color: TEXT, bold: true, margin: 0 });
    s.addText("뉴스를 붙여 넣으면,\n종목 분석 브리핑이 한 화면에 나오는 웹 앱", {
      x: 0.7, y: 3.55, w: 11, h: 1.0, fontFace: FONT, fontSize: 20, color: MUTED, margin: 0,
    });
    s.addText("핵심 기능을 화면과 함께 살펴봅니다", { x: 0.7, y: 5.1, w: 10, h: 0.4, fontFace: FONT, fontSize: 14, color: DIM, margin: 0 });
    footer(s, 1);
  }

  // 2 Overview
  {
    const s = pres.addSlide();
    s.addNotes("스크린샷을 가리키며: 왼쪽 기록, 가운데 브리핑, 오른쪽 질문 봇.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("전체 모습", { x: 0.55, y: 0.32, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText("한 화면에서 보는 분석 데스크", { x: 0.55, y: 0.62, w: 12, h: 0.45, fontFace: FONT, fontSize: 26, color: TEXT, bold: true, margin: 0 });
    s.addText("왼쪽은 분석 기록  ·  가운데는 브리핑  ·  오른쪽은 질문 봇", {
      x: 0.55, y: 1.1, w: 12, h: 0.32, fontFace: FONT, fontSize: 15, color: MUTED, margin: 0,
    });
    s.addShape(pres.ShapeType.roundRect, {
      x: 0.45, y: 1.5, w: 12.4, h: 5.35, fill: { color: "0C0C0E" }, line: { color: LINE, width: 1 },
    });
    s.addImage({ path: path.join(SHOTS, "00-overview.png"), x: 0.6, y: 1.65, w: 12.1, h: 5.05 });
    footer(s, 2);
  }

  // 3 Menu
  {
    const s = pres.addSlide();
    s.addNotes("다섯 가지만 깊게 본다. 기술 설명은 줄이고, 왜·도움만.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("오늘 볼 것", { x: 0.55, y: 0.38, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText("핵심 기능 다섯 가지", { x: 0.55, y: 0.72, w: 12, h: 0.5, fontFace: FONT, fontSize: 28, color: TEXT, bold: true, margin: 0 });
    const items = [
      ["01", "분석 브리핑", "살까 / 관망할까 / 팔까와 분위기·모멘텀을 한눈에", 0.55, 1.55],
      ["02", "뉴스 근거 하이라이트", "판단의 근거가 된 문장을 원문에서 바로 표시", 6.85, 1.55],
      ["03", "손익 시나리오", "“손절하면 얼마”를 숫자로 미리 보기", 0.55, 4.15],
      ["04 · 05", "FactBot · 포트폴리오", "팩트 질문하기, 내 자산 비중 점검·리밸런싱", 6.85, 4.15],
    ];
    for (const [n, title, desc, x, y] of items) {
      s.addShape(pres.ShapeType.roundRect, {
        x, y, w: 5.95, h: 2.3, fill: { color: CARD }, line: { color: LINE, width: 1 },
      });
      s.addText(n, { x: x + 0.28, y: y + 0.28, w: 5.4, h: 0.32, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
      s.addText(title, { x: x + 0.28, y: y + 0.7, w: 5.4, h: 0.4, fontFace: FONT, fontSize: 18, color: TEXT, bold: true, margin: 0 });
      s.addText(desc, { x: x + 0.28, y: y + 1.2, w: 5.4, h: 0.7, fontFace: FONT, fontSize: 14, color: MUTED, margin: 0 });
    }
    footer(s, 3);
  }

  const features = [
    {
      num: 4,
      reverse: false,
      label: "핵심 기능 01",
      title: "분석 브리핑",
      blurb: "뉴스를 넣으면 시그널, 뉴스 분위기, 모멘텀을 한 줄로 정리해 줍니다.",
      why: "기사마다 말이 달라서, “그래서 지금 어떤 판단이지?”가 한눈에 안 보였기 때문입니다.",
      help: "제목만 보고 결정하지 않고, 점수·분위기·요약으로 먼저 감을 잡을 수 있습니다.",
      image: "01-briefing.gif",
      notes: "화면의 BUY / 감성 70% / 레이더를 손가락으로 짚으며 설명하세요.",
    },
    {
      num: 5,
      reverse: true,
      label: "핵심 기능 02",
      title: "뉴스 근거 하이라이트",
      blurb: "원문에서 판단에 쓰인 문장을 초록(호재)·빨강(악재)으로 표시합니다.",
      why: "점수만 보면 “왜?”를 다시 뉴스를 뒤져야 했습니다. 근거와 판단을 붙여 두고 싶었습니다.",
      help: "헤드라인에 속지 않고, 본문의 조건·리스크 문장을 바로 확인할 수 있습니다.",
      image: "02-evidence.gif",
      notes: "초록=호재, 빨강=악재. ‘왜 BUY인지 문장으로 보여준다’가 포인트.",
    },
    {
      num: 6,
      reverse: false,
      label: "핵심 기능 03",
      title: "손익 시나리오",
      blurb: "얼마를 넣고, 손절·익절을 정하면 상황에 따른 손익이 표로 나옵니다.",
      why: "“사도 된다”만 듣고 끝나면, 실제로 잃을 수 있는 금액이 감이 안 잡혔기 때문입니다.",
      help: "고점 −8%, 손절, 익절 같은 경우를 미리 숫자로 보면서 위험을 가늠할 수 있습니다.",
      image: "03-scenario.gif",
      notes: "손절 -$240, 익절 +$360 같은 숫자를 짚어 주세요. 투자 조언이 아니라 ‘감’을 숫자로.",
    },
    {
      num: 7,
      reverse: true,
      label: "핵심 기능 04",
      title: "FactBot (T-Bot)",
      blurb: "브리핑을 보면서 “진짜야?”라고 바로 물어볼 수 있는 옆자리 봇입니다.",
      why: "호재 헤드라인과 본문 리스크가 다를 때, 따로 검색하지 않고 그 자리에서 확인하고 싶었습니다.",
      help: "공급망·고점 여부처럼 궁금한 점을 짧게 물어보며, 감정적으로 몰아가기 전에 팩트를 정리합니다.",
      image: "04-factbot.gif",
      notes: "언론 톤 vs 본문 리스크를 따져 묻는 UX. 지금은 예시 답변이지만 역할은 분명합니다.",
    },
    {
      num: 8,
      reverse: false,
      label: "핵심 기능 05",
      title: "포트폴리오 리밸런싱",
      blurb: "내 자산 비중을 넣고, 너무 한쪽에 쏠려 있지 않은지 점검·추천을 받습니다.",
      why: "종목 하나를 잘 봐도, 전체 돈이 어디에 몰려 있는지는 따로 관리하기 어려웠기 때문입니다.",
      help: "현금·종목 비중을 한눈에 보고, 위험이 높으면 더 균형 잡힌 배분 방향을 제안받을 수 있습니다.",
      image: "05-portfolio.gif",
      notes: "성장주 편중 → 위험도 높음 → 리밸런싱 제안. ‘한 종목만 보는 것’을 넘는 화면.",
    },
  ];

  for (const f of features) {
    const s = pres.addSlide();
    s.addNotes(f.notes);
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    const left = f.reverse ? 7.05 : 0.55;
    const imgX = f.reverse ? 0.45 : 7.0;
    s.addText(f.label, { x: left, y: 0.38, w: 6.15, h: 0.28, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText(f.title, { x: left, y: 0.7, w: 6.15, h: 0.55, fontFace: FONT, fontSize: 26, color: TEXT, bold: true, margin: 0 });
    s.addText(f.blurb, { x: left, y: 1.35, w: 6.15, h: 0.85, fontFace: FONT, fontSize: 15, color: MUTED, margin: 0 });
    s.addShape(pres.ShapeType.roundRect, {
      x: left, y: 2.35, w: 6.15, h: 1.55, fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addText("왜 만들었나", { x: left + 0.22, y: 2.45, w: 5.7, h: 0.28, fontFace: FONT, fontSize: 11, color: AMBER, bold: true, margin: 0 });
    s.addText(f.why, { x: left + 0.22, y: 2.75, w: 5.7, h: 0.95, fontFace: FONT, fontSize: 14, color: TEXT, margin: 0 });
    s.addShape(pres.ShapeType.roundRect, {
      x: left, y: 4.08, w: 6.15, h: 1.55, fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addText("어떤 도움이 되나", { x: left + 0.22, y: 4.18, w: 5.7, h: 0.28, fontFace: FONT, fontSize: 11, color: EM, bold: true, margin: 0 });
    s.addText(f.help, { x: left + 0.22, y: 4.48, w: 5.7, h: 0.95, fontFace: FONT, fontSize: 14, color: TEXT, margin: 0 });
    s.addShape(pres.ShapeType.roundRect, {
      x: imgX, y: 0.7, w: 5.85, h: 5.9, fill: { color: "0C0C0E" }, line: { color: LINE, width: 1 },
    });
    s.addImage({ path: path.join(SHOTS, f.image), x: imgX + 0.2, y: 1.0, w: 5.45, h: 5.3 });
    footer(s, f.num);
  }

  // 9 Built
  {
    const s = pres.addSlide();
    s.addNotes("짧게. ‘이런 화면들을 실제로 만들어 두었다’ 정도면 충분.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("진행한 개발", { x: 0.55, y: 0.38, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText("그래서 무엇을 만들었나", { x: 0.55, y: 0.72, w: 12, h: 0.5, fontFace: FONT, fontSize: 28, color: TEXT, bold: true, margin: 0 });
    const lines = [
      "뉴스를 넣고 브리핑을 보는 분석 데스크",
      "근거 하이라이트 · 손익 시나리오 · FactBot",
      "자산 비중을 보고 리밸런싱을 받는 포트폴리오",
      "로그인 없이도 기록이 남는 사용 흐름 (원하면 계정 연동)",
      "엔비디아·테슬라 등 바로 시연 가능한 샘플 데이터",
    ];
    lines.forEach((line, i) => {
      const y = 1.5 + i * 0.78;
      s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y + 0.08, w: 0.38, h: 0.38, fill: { color: "103B2E" } });
      s.addText("✓", { x: 0.6, y: y + 0.1, w: 0.38, h: 0.34, fontFace: FONT, fontSize: 12, color: EM, bold: true, align: "center", margin: 0 });
      s.addText(line, { x: 1.15, y: y + 0.08, w: 11, h: 0.42, fontFace: FONT, fontSize: 18, color: TEXT, margin: 0 });
    });
    s.addText("지금은 화면과 흐름이 중심이고, AI가 뉴스를 “진짜로” 읽는 연결은 다음 단계입니다.", {
      x: 0.55, y: 6.35, w: 12, h: 0.4, fontFace: FONT, fontSize: 14, color: DIM, margin: 0,
    });
    footer(s, 9);
  }

  // 10 TODO
  {
    const s = pres.addSlide();
    s.addNotes("앞으로 할 일. 우선순위만 말해도 됩니다.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("추후 계획", { x: 0.55, y: 0.38, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText("TODO LIST", { x: 0.55, y: 0.72, w: 12, h: 0.5, fontFace: FONT, fontSize: 28, color: TEXT, bold: true, margin: 0 });
    s.addShape(pres.ShapeType.roundRect, {
      x: 0.55, y: 1.55, w: 5.95, h: 4.7, fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addShape(pres.ShapeType.roundRect, {
      x: 6.85, y: 1.55, w: 5.95, h: 4.7, fill: { color: CARD }, line: { color: LINE, width: 1 },
    });
    s.addText("우선", { x: 0.85, y: 1.8, w: 5.4, h: 0.4, fontFace: FONT, fontSize: 18, color: TEXT, bold: true, margin: 0 });
    s.addText(
      [
        { text: "실제 AI로 뉴스 분석·FactBot 답변 연결", options: { breakLine: true } },
        { text: "포트폴리오 추천도 AI와 연결", options: { breakLine: true } },
        { text: "근거 표시를 더 다양한 뉴스에 맞게 개선" },
      ],
      { x: 0.85, y: 2.4, w: 5.35, h: 3.4, fontFace: FONT, fontSize: 16, color: MUTED, paraSpaceAfter: 14, bullet: true }
    );
    s.addText("그다음", { x: 7.15, y: 1.8, w: 5.4, h: 0.4, fontFace: FONT, fontSize: 18, color: TEXT, bold: true, margin: 0 });
    s.addText(
      [
        { text: "AI는 필요할 때만 켜서 비용 관리", options: { breakLine: true } },
        { text: "한국 종목·시세 범위 확대", options: { breakLine: true } },
        { text: "배포·계정 연동 정리 (안 쓰면 끄기)" },
      ],
      { x: 7.15, y: 2.4, w: 5.35, h: 3.4, fontFace: FONT, fontSize: 16, color: MUTED, paraSpaceAfter: 14, bullet: true }
    );
    footer(s, 10);
  }

  // 11 Close
  {
    const s = pres.addSlide();
    s.addNotes("세 줄 + 질문.");
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: BG } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.06, fill: { color: EM2 } });
    s.addText("정리", { x: 0.55, y: 0.38, w: 8, h: 0.3, fontFace: FONT, fontSize: 12, color: EM, bold: true, margin: 0 });
    s.addText("기억해 주시면 되는 것", { x: 0.55, y: 0.72, w: 12, h: 0.5, fontFace: FONT, fontSize: 28, color: TEXT, bold: true, margin: 0 });
    const close = [
      ["1", "뉴스를 넣고 판단 + 이유 + 숫자를 한 화면에서 봅니다"],
      ["2", "브리핑 · 근거 · 시나리오 · FactBot · 포트폴리오가 핵심입니다"],
      ["3", "화면은 준비됐고, 더 똑똑한 AI 연결이 다음 TODO입니다"],
    ];
    close.forEach(([n, line], i) => {
      const y = 1.7 + i * 1.05;
      s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y + 0.06, w: 0.42, h: 0.42, fill: { color: "103B2E" } });
      s.addText(n, { x: 0.6, y: y + 0.08, w: 0.42, h: 0.38, fontFace: FONT, fontSize: 14, color: EM, bold: true, align: "center", margin: 0 });
      s.addText(line, { x: 1.2, y: y + 0.08, w: 11, h: 0.5, fontFace: FONT, fontSize: 20, color: TEXT, margin: 0 });
    });
    s.addText("질문 있으시면 말씀해 주세요.", { x: 0.55, y: 5.4, w: 12, h: 0.45, fontFace: FONT, fontSize: 20, color: MUTED, margin: 0 });
    footer(s, 11);
  }

  await pres.writeFile({ fileName: OUT });
  console.log("wrote", OUT);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
