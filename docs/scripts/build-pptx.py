#!/usr/bin/env python3
"""Build a 16:9 PowerPoint deck from the BriefingRoom HTML presentation."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "screenshots"
OUT = ROOT / "BriefingRoom-발표.pptx"

BG = RGBColor(0x09, 0x09, 0x0B)
PANEL = RGBColor(0x11, 0x11, 0x13)
CARD = RGBColor(0x18, 0x18, 0x1B)
LINE = RGBColor(0x27, 0x27, 0x2A)
TEXT = RGBColor(0xFA, 0xFA, 0xFA)
MUTED = RGBColor(0xA1, 0xA1, 0xAA)
DIM = RGBColor(0x71, 0x71, 0x7A)
EM = RGBColor(0x34, 0xD3, 0x99)
EM2 = RGBColor(0x10, 0xB9, 0x81)
AMBER = RGBColor(0xFB, 0xBF, 0x24)
FONT = "Apple SD Gothic Neo"

# Exact OOXML 16:9 widescreen (Keynote rejects mismatched type/size).
SLIDE_W = Emu(12192000)
SLIDE_H = Emu(6858000)

NSMAP = {
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/package/2006/relationships",
    "ct": "http://schemas.openxmlformats.org/package/2006/content-types",
}


def set_run(run, size, color, bold=False):
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    run.font.name = FONT


def add_textbox(slide, l, t, w, h, text, size, color, bold=False, align=PP_ALIGN.LEFT):
    box = slide.shapes.add_textbox(l, t, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    set_run(run, size, color, bold)
    return box


def add_para(tf, text, size, color, bold=False, space_before=0, space_after=6):
    p = tf.add_paragraph() if tf.paragraphs[0].text or tf.paragraphs[0].runs else tf.paragraphs[0]
    if tf.paragraphs[0].runs and p is tf.paragraphs[0] and tf.paragraphs[0].text:
        p = tf.add_paragraph()
    p.space_before = Pt(space_before)
    p.space_after = Pt(space_after)
    run = p.add_run()
    run.text = text
    set_run(run, size, color, bold)
    return p


def fill_shape(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()


def card(slide, l, t, w, h, fill=CARD, line=LINE):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
    fill_shape(shape, fill)
    shape.line.color.rgb = line
    shape.line.width = Pt(1)
    return shape


def footer(slide, num, total=11):
    add_textbox(slide, Inches(0.55), Inches(7.12), Inches(4), Inches(0.28), "BRIEFINGROOM", 10, DIM)
    add_textbox(
        slide,
        Inches(11.4),
        Inches(7.12),
        Inches(1.4),
        Inches(0.28),
        f"{num:02d} / {total:02d}",
        10,
        DIM,
        align=PP_ALIGN.RIGHT,
    )


def notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def new_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SLIDE_W, SLIDE_H)
    fill_shape(bg, BG)
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SLIDE_W, Inches(0.06))
    fill_shape(bar, EM2)
    return slide


def feature_slide(prs, num, label, title, blurb, why, help_text, image, speaker, reverse=False):
    slide = new_slide(prs)
    left = Inches(0.55) if not reverse else Inches(7.05)
    img_l = Inches(7.0) if not reverse else Inches(0.45)
    copy_w = Inches(6.15)

    add_textbox(slide, left, Inches(0.38), copy_w, Inches(0.32), label, 12, EM, True)
    title_box = add_textbox(slide, left, Inches(0.72), copy_w, Inches(0.7), title, 28, TEXT, True)
    blurb_box = slide.shapes.add_textbox(left, Inches(1.45), copy_w, Inches(0.85))
    tf = blurb_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    run = p.add_run()
    run.text = blurb
    set_run(run, 15, MUTED)

    why_card = card(slide, left, Inches(2.4), copy_w, Inches(1.55))
    why_box = slide.shapes.add_textbox(left + Inches(0.22), Inches(2.52), copy_w - Inches(0.4), Inches(1.35))
    tf = why_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = "왜 만들었나"
    set_run(r, 11, AMBER, True)
    p = tf.add_paragraph()
    p.space_before = Pt(6)
    r = p.add_run()
    r.text = why
    set_run(r, 14, TEXT)

    help_card = card(slide, left, Inches(4.12), copy_w, Inches(1.55))
    help_box = slide.shapes.add_textbox(left + Inches(0.22), Inches(4.24), copy_w - Inches(0.4), Inches(1.35))
    tf = help_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = "어떤 도움이 되나"
    set_run(r, 11, EM, True)
    p = tf.add_paragraph()
    p.space_before = Pt(6)
    r = p.add_run()
    r.text = help_text
    set_run(r, 14, TEXT)

    img_frame = card(slide, img_l, Inches(0.7), Inches(5.85), Inches(5.9), fill=RGBColor(0x0C, 0x0C, 0x0E))
    pic_path = SHOTS / image
    if pic_path.exists():
        slide.shapes.add_picture(str(pic_path), img_l + Inches(0.18), Inches(0.9), width=Inches(5.5))

    footer(slide, num)
    notes(slide, speaker)
    # keep linters quiet
    _ = (title_box, why_card, help_card, img_frame)


def build():
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H

    # 1 Cover
    s = new_slide(prs)
    add_textbox(s, Inches(0.7), Inches(2.05), Inches(11), Inches(0.35), "프로젝트 발표", 13, EM, True)
    add_textbox(s, Inches(0.7), Inches(2.45), Inches(12), Inches(1.1), "BriefingRoom", 48, TEXT, True)
    box = s.shapes.add_textbox(Inches(0.7), Inches(3.65), Inches(10), Inches(1.1))
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = "뉴스를 붙여 넣으면,"
    set_run(r, 20, MUTED)
    p = tf.add_paragraph()
    r = p.add_run()
    r.text = "종목 분석 브리핑이 한 화면에 나오는 웹 앱"
    set_run(r, 20, MUTED)
    add_textbox(s, Inches(0.7), Inches(5.1), Inches(10), Inches(0.4), "핵심 기능을 화면과 함께 살펴봅니다", 14, DIM)
    footer(s, 1)
    notes(s, "한 문장: 뉴스를 붙여 넣으면 종목 브리핑이 한 화면에 나옵니다.")

    # 2 Overview
    s = new_slide(prs)
    add_textbox(s, Inches(0.55), Inches(0.32), Inches(8), Inches(0.3), "전체 모습", 12, EM, True)
    add_textbox(s, Inches(0.55), Inches(0.62), Inches(12), Inches(0.5), "한 화면에서 보는 분석 데스크", 26, TEXT, True)
    add_textbox(
        s,
        Inches(0.55),
        Inches(1.12),
        Inches(12),
        Inches(0.35),
        "왼쪽은 분석 기록  ·  가운데는 브리핑  ·  오른쪽은 질문 봇",
        15,
        MUTED,
    )
    card(s, Inches(0.45), Inches(1.55), Inches(12.4), Inches(5.35), fill=RGBColor(0x0C, 0x0C, 0x0E))
    overview = SHOTS / "00-overview.png"
    if overview.exists():
        s.shapes.add_picture(str(overview), Inches(0.6), Inches(1.7), width=Inches(12.1))
    footer(s, 2)
    notes(s, "스크린샷을 가리키며: 왼쪽 기록, 가운데 브리핑, 오른쪽 질문 봇.")

    # 3 Menu
    s = new_slide(prs)
    add_textbox(s, Inches(0.55), Inches(0.38), Inches(8), Inches(0.3), "오늘 볼 것", 12, EM, True)
    add_textbox(s, Inches(0.55), Inches(0.72), Inches(12), Inches(0.55), "핵심 기능 다섯 가지", 28, TEXT, True)
    items = [
        ("01", "분석 브리핑", "살까 / 관망할까 / 팔까와 분위기·모멘텀을 한눈에"),
        ("02", "뉴스 근거 하이라이트", "판단의 근거가 된 문장을 원문에서 바로 표시"),
        ("03", "손익 시나리오", "“손절하면 얼마”를 숫자로 미리 보기"),
        ("04 · 05", "FactBot · 포트폴리오", "팩트 질문하기, 내 자산 비중 점검·리밸런싱"),
    ]
    positions = [
        (Inches(0.55), Inches(1.55)),
        (Inches(6.85), Inches(1.55)),
        (Inches(0.55), Inches(4.15)),
        (Inches(6.85), Inches(4.15)),
    ]
    for (n, title, desc), (l, t) in zip(items, positions):
        card(s, l, t, Inches(5.95), Inches(2.3))
        box = s.shapes.add_textbox(l + Inches(0.28), t + Inches(0.28), Inches(5.4), Inches(1.8))
        tf = box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = n
        set_run(r, 12, EM, True)
        p = tf.add_paragraph()
        p.space_before = Pt(8)
        r = p.add_run()
        r.text = title
        set_run(r, 18, TEXT, True)
        p = tf.add_paragraph()
        p.space_before = Pt(8)
        r = p.add_run()
        r.text = desc
        set_run(r, 14, MUTED)
    footer(s, 3)
    notes(s, "다섯 가지만 깊게 본다. 기술 설명은 줄이고, 왜·도움만.")

    feature_slide(
        prs,
        4,
        "핵심 기능 01",
        "분석 브리핑",
        "뉴스를 넣으면 시그널, 뉴스 분위기, 모멘텀을 한 줄로 정리해 줍니다.",
        "기사마다 말이 달라서, “그래서 지금 어떤 판단이지?”가 한눈에 안 보였기 때문입니다.",
        "제목만 보고 결정하지 않고, 점수·분위기·요약으로 먼저 감을 잡을 수 있습니다.",
        "01-briefing.png",
        "화면의 BUY / 감성 70% / 레이더를 손가락으로 짚으며 설명하세요.",
    )
    feature_slide(
        prs,
        5,
        "핵심 기능 02",
        "뉴스 근거 하이라이트",
        "원문에서 판단에 쓰인 문장을 초록(호재)·빨강(악재)으로 표시합니다.",
        "점수만 보면 “왜?”를 다시 뉴스를 뒤져야 했습니다. 근거와 판단을 붙여 두고 싶었습니다.",
        "헤드라인에 속지 않고, 본문의 조건·리스크 문장을 바로 확인할 수 있습니다.",
        "02-evidence.png",
        "초록=호재, 빨강=악재. ‘왜 BUY인지 문장으로 보여준다’가 포인트.",
        reverse=True,
    )
    feature_slide(
        prs,
        6,
        "핵심 기능 03",
        "손익 시나리오",
        "얼마를 넣고, 손절·익절을 정하면 상황에 따른 손익이 표로 나옵니다.",
        "“사도 된다”만 듣고 끝나면, 실제로 잃을 수 있는 금액이 감이 안 잡혔기 때문입니다.",
        "고점 −8%, 손절, 익절 같은 경우를 미리 숫자로 보면서 위험을 가늠할 수 있습니다.",
        "03-scenario.png",
        "손절 -$240, 익절 +$360 같은 숫자를 짚어 주세요. 투자 조언이 아니라 ‘감’을 숫자로.",
    )
    feature_slide(
        prs,
        7,
        "핵심 기능 04",
        "FactBot (T-Bot)",
        "브리핑을 보면서 “진짜야?”라고 바로 물어볼 수 있는 옆자리 봇입니다.",
        "호재 헤드라인과 본문 리스크가 다를 때, 따로 검색하지 않고 그 자리에서 확인하고 싶었습니다.",
        "공급망·고점 여부처럼 궁금한 점을 짧게 물어보며, 감정적으로 몰아가기 전에 팩트를 정리합니다.",
        "04-factbot.png",
        "언론 톤 vs 본문 리스크를 따져 묻는 UX. 지금은 예시 답변이지만 역할은 분명합니다.",
        reverse=True,
    )
    feature_slide(
        prs,
        8,
        "핵심 기능 05",
        "포트폴리오 리밸런싱",
        "내 자산 비중을 넣고, 너무 한쪽에 쏠려 있지 않은지 점검·추천을 받습니다.",
        "종목 하나를 잘 봐도, 전체 돈이 어디에 몰려 있는지는 따로 관리하기 어려웠기 때문입니다.",
        "현금·종목 비중을 한눈에 보고, 위험이 높으면 더 균형 잡힌 배분 방향을 제안받을 수 있습니다.",
        "05-portfolio.png",
        "성장주 편중 → 위험도 높음 → 리밸런싱 제안. ‘한 종목만 보는 것’을 넘는 화면.",
    )

    # 9 Built
    s = new_slide(prs)
    add_textbox(s, Inches(0.55), Inches(0.38), Inches(8), Inches(0.3), "진행한 개발", 12, EM, True)
    add_textbox(s, Inches(0.55), Inches(0.72), Inches(12), Inches(0.55), "그래서 무엇을 만들었나", 28, TEXT, True)
    built = [
        "뉴스를 넣고 브리핑을 보는 분석 데스크",
        "근거 하이라이트 · 손익 시나리오 · FactBot",
        "자산 비중을 보고 리밸런싱을 받는 포트폴리오",
        "로그인 없이도 기록이 남는 사용 흐름 (원하면 계정 연동)",
        "엔비디아·테슬라 등 바로 시연 가능한 샘플 데이터",
    ]
    y = Inches(1.5)
    for i, line in enumerate(built, 1):
        badge = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), y + Inches(0.08), Inches(0.38), Inches(0.38))
        fill_shape(badge, RGBColor(0x10, 0x3B, 0x2E))
        add_textbox(s, Inches(0.6), y + Inches(0.1), Inches(0.38), Inches(0.35), "✓", 12, EM, True, PP_ALIGN.CENTER)
        add_textbox(s, Inches(1.15), y + Inches(0.08), Inches(11), Inches(0.45), line, 18, TEXT)
        y += Inches(0.78)
    add_textbox(
        s,
        Inches(0.55),
        Inches(6.35),
        Inches(12),
        Inches(0.45),
        "지금은 화면과 흐름이 중심이고, AI가 뉴스를 “진짜로” 읽는 연결은 다음 단계입니다.",
        14,
        DIM,
    )
    footer(s, 9)
    notes(s, "짧게. ‘이런 화면들을 실제로 만들어 두었다’ 정도면 충분.")

    # 10 TODO
    s = new_slide(prs)
    add_textbox(s, Inches(0.55), Inches(0.38), Inches(8), Inches(0.3), "추후 계획", 12, EM, True)
    add_textbox(s, Inches(0.55), Inches(0.72), Inches(12), Inches(0.55), "TODO LIST", 28, TEXT, True)
    card(s, Inches(0.55), Inches(1.55), Inches(5.95), Inches(4.7))
    card(s, Inches(6.85), Inches(1.55), Inches(5.95), Inches(4.7))
    left_box = s.shapes.add_textbox(Inches(0.85), Inches(1.8), Inches(5.4), Inches(4.2))
    tf = left_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = "우선"
    set_run(r, 18, TEXT, True)
    for item in [
        "실제 AI로 뉴스 분석·FactBot 답변 연결",
        "포트폴리오 추천도 AI와 연결",
        "근거 표시를 더 다양한 뉴스에 맞게 개선",
    ]:
        p = tf.add_paragraph()
        p.space_before = Pt(16)
        r = p.add_run()
        r.text = "•  " + item
        set_run(r, 16, MUTED)
    right_box = s.shapes.add_textbox(Inches(7.15), Inches(1.8), Inches(5.4), Inches(4.2))
    tf = right_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = "그다음"
    set_run(r, 18, TEXT, True)
    for item in [
        "AI는 필요할 때만 켜서 비용 관리",
        "한국 종목·시세 범위 확대",
        "배포·계정 연동 정리 (안 쓰면 끄기)",
    ]:
        p = tf.add_paragraph()
        p.space_before = Pt(16)
        r = p.add_run()
        r.text = "•  " + item
        set_run(r, 16, MUTED)
    footer(s, 10)
    notes(s, "앞으로 할 일. 우선순위만 말해도 됩니다.")

    # 11 Close
    s = new_slide(prs)
    add_textbox(s, Inches(0.55), Inches(0.38), Inches(8), Inches(0.3), "정리", 12, EM, True)
    add_textbox(s, Inches(0.55), Inches(0.72), Inches(12), Inches(0.55), "기억해 주시면 되는 것", 28, TEXT, True)
    close = [
        ("1", "뉴스를 넣고 판단 + 이유 + 숫자를 한 화면에서 봅니다"),
        ("2", "브리핑 · 근거 · 시나리오 · FactBot · 포트폴리오가 핵심입니다"),
        ("3", "화면은 준비됐고, 더 똑똑한 AI 연결이 다음 TODO입니다"),
    ]
    y = Inches(1.7)
    for n, line in close:
        badge = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), y + Inches(0.06), Inches(0.42), Inches(0.42))
        fill_shape(badge, RGBColor(0x10, 0x3B, 0x2E))
        add_textbox(s, Inches(0.6), y + Inches(0.08), Inches(0.42), Inches(0.38), n, 14, EM, True, PP_ALIGN.CENTER)
        add_textbox(s, Inches(1.2), y + Inches(0.08), Inches(11), Inches(0.5), line, 20, TEXT)
        y += Inches(1.05)
    add_textbox(s, Inches(0.55), Inches(5.4), Inches(12), Inches(0.5), "질문 있으시면 말씀해 주세요.", 20, MUTED)
    footer(s, 11)
    notes(s, "세 줄 + 질문.")

    prs.save(OUT)
    make_keynote_safe(OUT)
    print(f"wrote {OUT}")


def _serialize_xml(root) -> bytes:
    raw = etree.tostring(
        root, xml_declaration=True, encoding="UTF-8", standalone=True
    )
    return raw.replace(
        b"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>",
        b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        1,
    )


def _ensure_group_transform(xml_bytes: bytes, cx: int, cy: int) -> bytes:
    root = etree.fromstring(xml_bytes)
    a = NSMAP["a"]
    for grp in root.xpath("//p:grpSpPr", namespaces=NSMAP):
        if grp.find(f"{{{a}}}xfrm") is None:
            xfrm = etree.SubElement(grp, f"{{{a}}}xfrm")
            etree.SubElement(xfrm, f"{{{a}}}off", x="0", y="0")
            etree.SubElement(xfrm, f"{{{a}}}ext", cx=str(cx), cy=str(cy))
            etree.SubElement(xfrm, f"{{{a}}}chOff", x="0", y="0")
            etree.SubElement(xfrm, f"{{{a}}}chExt", cx=str(cx), cy=str(cy))
    for cnv in root.xpath("//p:nvGrpSpPr/p:cNvPr", namespaces=NSMAP):
        if not cnv.get("name"):
            cnv.set("name", "Shape Tree")
    return _serialize_xml(root)


def make_keynote_safe(path: Path) -> None:
    """Keynote rejects python-pptx defaults: 4x3 type on 16:9 size, empty group xfrm, printer settings."""
    cx, cy = 12192000, 6858000
    skip = {
        "ppt/printerSettings/printerSettings1.bin",
        "docProps/thumbnail.jpeg",
    }
    rewritten: dict[str, bytes] = {}

    with ZipFile(path) as zin:
        for name in zin.namelist():
            if name in skip:
                continue
            data = zin.read(name)
            if name == "ppt/presentation.xml":
                root = etree.fromstring(data)
                sld_sz = root.find("p:sldSz", NSMAP)
                sld_sz.set("cx", str(cx))
                sld_sz.set("cy", str(cy))
                sld_sz.set("type", "widescreen")
                for attr in ("saveSubsetFonts", "autoCompressPictures"):
                    if attr in root.attrib:
                        del root.attrib[attr]
                rewritten[name] = _serialize_xml(root)
            elif name == "ppt/_rels/presentation.xml.rels":
                root = etree.fromstring(data)
                for rel in list(root):
                    target = rel.get("Target", "")
                    rtype = rel.get("Type", "")
                    if "printerSettings" in target or "printerSettings" in rtype:
                        root.remove(rel)
                rewritten[name] = _serialize_xml(root)
            elif name == "[Content_Types].xml":
                root = etree.fromstring(data)
                for node in list(root):
                    ext = node.get("Extension", "")
                    part = node.get("PartName", "")
                    if ext == "bin" or "printerSettings" in part or part.endswith("thumbnail.jpeg"):
                        root.remove(node)
                rewritten[name] = _serialize_xml(root)
            elif name.endswith(".xml") and (
                name.startswith("ppt/slides/")
                or name.startswith("ppt/notesSlides/")
                or name.startswith("ppt/slideMasters/")
                or name.startswith("ppt/slideLayouts/")
                or name.startswith("ppt/notesMasters/")
            ):
                rewritten[name] = _ensure_group_transform(data, cx, cy)
            elif name.endswith(".xml"):
                root = etree.fromstring(data)
                rewritten[name] = _serialize_xml(root)
            else:
                rewritten[name] = data

    tmp = path.with_suffix(".tmp.pptx")
    with ZipFile(tmp, "w", ZIP_DEFLATED) as zout:
        # OPC requires [Content_Types].xml first
        order = ["[Content_Types].xml"] + [
            n for n in rewritten if n != "[Content_Types].xml"
        ]
        for name in order:
            zout.writestr(name, rewritten[name])
    tmp.replace(path)


if __name__ == "__main__":
    build()
