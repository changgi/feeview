#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Feeview 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (242, 239, 230)
CARD = (253, 252, 248)
INK = (23, 21, 15)
INK2 = (34, 31, 23)
MUT = (77, 72, 60)
FAINT = (93, 87, 73)
RULE = (211, 204, 187)
GREEN = (31, 71, 57)
GREEN_2 = (47, 99, 80)
RUST = (154, 63, 34)
TRACK = (229, 223, 209)
CREAM = (240, 245, 250)
GRID = (233, 228, 216)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Feeview">\n'
    '<rect width="64" height="64" rx="13" fill="#1f4739"/>\n'
    '<rect x="14" y="9" width="36" height="46" rx="4" fill="#f2efe6"/>\n'
    '<path d="M14 47l5-4 5 4 5-4 5 4 5-4 5 4v8H14z" fill="#f2efe6"/>\n'
    '<path d="M21 19h22M21 26h22M21 33h13" stroke="#1f4739" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<circle cx="45" cy="45" r="11" fill="#9a3f22"/>\n'
    '<path d="M45 39v12M41.5 42.5h5.6a2.6 2.6 0 010 5.2h-5.6M41.5 47.7h6.4" stroke="#f2efe6" stroke-width="2" fill="none" stroke-linecap="round"/>\n'
    '</svg>\n'
)


def receipt(d, s, cx, cy, paper, ink):
    """영수증 한 장 — s 배율, (cx, cy) 중심."""
    w, h = 34 * s, 44 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(4 * s)), fill=paper)
    for i, ln in enumerate((20, 20, 13)):
        y = cy - 12 * s + i * 7 * s
        d.line([cx - 12 * s, y, cx - 12 * s + ln * s, y], fill=ink, width=max(1, int(2.2 * s)))


def won_seal(d, s, cx, cy, fill, paper):
    """원 표식 — 붉은 원과 ₩."""
    r = 11 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.line([cx, cy - 6 * s, cx, cy + 6 * s], fill=paper, width=max(1, int(2 * s)))
    d.line([cx - 3.5 * s, cy - 3 * s, cx + 3.5 * s, cy - 3 * s], fill=paper, width=max(1, int(2 * s)))
    d.line([cx - 3.5 * s, cy + 3 * s, cx + 3.5 * s, cy + 3 * s], fill=paper, width=max(1, int(2 * s)))
    d.line([cx - 4.5 * s, cy - 6 * s, cx, cy + 1.5 * s], fill=paper, width=max(1, int(1.8 * s)), joint="curve")
    d.line([cx + 4.5 * s, cy - 6 * s, cx, cy + 1.5 * s], fill=paper, width=max(1, int(1.8 * s)), joint="curve")


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=GREEN)
        receipt(d, s * 0.92, 31 * s, 31 * s, PAPER, GREEN)
        won_seal(d, s * 0.95, 45 * s, 45 * s, RUST, PAPER)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=GRID, width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=GRID, width=1)
    d.rectangle([0, 0, W, 10], fill=GREEN)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=GREEN)
    receipt(d, 1.3, 90, 82, PAPER, GREEN)
    won_seal(d, 1.2, 108, 100, RUST, PAPER)
    d.text((136, 50), "Feeview", font=serif_b(40), fill=INK)
    d.text((138, 106), "공개 청구 수수료 검산 · disclosure fee", font=sans(17), fill=MUT)

    d.text((64, 172), "이 청구서,", font=serif_b(52), fill=INK)
    d.text((64, 238), "수수료가 맞나", font=serif_b(52), fill=INK)
    d.text((64, 334), "별표 단가로 계산하고 감면·변환·", font=sans(21), fill=INK2)
    d.text((64, 370), "부분공개·우송·절사를 여덟 항목으로.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛기록관 2026년 11월 수수료 대장", font=sans_b(15), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(246, 229, 222), outline=RUST, width=2)
    d.text((800, 198), "B", font=serif_b(40), fill=RUST)
    d.text((866, 190), "78.6", font=serif_b(50), fill=GREEN)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("대상·방법", 0.92), ("수량·규격", 0.77), ("열람 시간", 0.50), ("변환·부분공개", 0.75),
            ("감면·증빙", 0.91), ("매체·우송", 0.91), ("100원 절사", 0.75), ("기재 일치", 0.75)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 866, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = RUST if ratio < 0.7 else (GREEN if ratio >= 0.9 else (120, 110, 92))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "청구 12건 · 지적 10건 · 계산 14,700원", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/feeview · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
