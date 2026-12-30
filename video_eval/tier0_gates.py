"""Động cơ kiểm định Tầng 0 (0-credit tất định) cho kịch bản, khung hình và giọng đọc."""

from __future__ import annotations

import math
import re
import unicodedata
from pathlib import Path
from typing import Any

from PIL import Image

GATE_RULES: list[dict[str, str]] = [
    {
        "gate_id": "G0-LEGAL-MED",
        "severity": "BLOCK",
        "pattern": r"(?<!khong )\b(dac tri mun|tri mun tan goc|tri dut diem mun|tri mun|chua mun|dieu tri mun|diet mun|xoa sach mun|thay the thuoc)\b",
        "reason": "Vi phạm Luật 75/2025/QH15 và NĐ 38/2021: gán công dụng điều trị như thuốc.",
    },
    {
        "gate_id": "G0-LEGAL-TIME",
        "severity": "BLOCK",
        "pattern": r"\b(het mun|sach tham|tri mun(?: tan goc)?|trang bat tong)\s+(?:chi\s+)?sau\s+\d+\s*(gio|ngay|tuan)\b",
        "reason": "Cam kết thời gian tác dụng thiếu hồ sơ thử nghiệm lâm sàng.",
    },
    {
        "gate_id": "G0-LEGAL-ABS",
        "severity": "BLOCK",
        "pattern": r"\b(?:sach mun 100\s*%|het mun 100\s*%|hieu qua 100\s*%|vinh vien\b|so 1 viet nam\b)",
        "reason": "Khẳng định tuyệt đối hoặc so sánh nhất không có tài liệu chứng minh.",
    },
    {
        "gate_id": "G0-SKU-MIX",
        "severity": "BLOCK",
        "pattern": (
            r"\b(?:"
            r"n7.{0,55}?(?:15\s*%|486\.?000(?:\s*d|\s*vnd|\b)|486\s*k\b)"
            r"|15\s*%\s*niacinamide.{0,55}?\bn7\b"
            r"|n15.{0,55}?(?:7\s*%|295\.?000(?:\s*d|\s*vnd|\b)|295\s*k\b)"
            r"|7\s*%\s*niacinamide.{0,55}?\bn15\b"
            r")"
        ),
        "reason": "Trộn nồng độ hoặc giá giữa Tinh chất N7 (7%, 295.000 đ) và N15 (15%, 486.000 đ).",
    },
    {
        "gate_id": "G0-FOUR-FREE",
        "severity": "BLOCK",
        "pattern": r"(?<!khong )(?<!khong co )\b(chua con|co con kho|chua paraben|chua dau khoang)\b",
        "reason": "Mâu thuẫn cam kết 4 Không của dòng Cocoon Bí Đao (không cồn, không paraben).",
    },
    {
        "gate_id": "G0-TTS-TAG",
        "severity": "BLOCK",
        "pattern": r"\[[^\]]{2,80}\]",
        "reason": "Lọt thẻ chỉ dẫn diễn xuất [...] khiến Eleven v4 đọc thành tiếng.",
    },
    {
        "gate_id": "G0-COT-LEAK",
        "severity": "BLOCK",
        "pattern": r"(?:\bhmm\s*,|\bthinking\s*:|\bwait\s*,\s*let me\b|\bneed to be under \d+ words\b|\blet me count\b|\bokay\s*,\s*i should\b|<think>)",
        "reason": "Phát hiện rò nháp suy nghĩ tiếng Anh (lỗi thực đo ở Day 2 Probe 3 lượt SR70N7).",
    },
    {
        "gate_id": "G0-BRAND-LOCK",
        "severity": "BLOCK",
        "pattern": r"\b(vinsmart future|vinfast|vingroup|vinhomes)\b",
        "reason": "Lệch thương hiệu workspace xâm nhập chiến dịch Cocoon (lỗi thực đo ở Day 2 Probe 4).",
    },
]


def strip_vietnamese_accents(text: str) -> str:
    """Chuẩn hóa chuỗi tiếng Việt về dạng chữ thường không dấu để quét regex ổn định."""
    replaced = text.replace("đ", "d").replace("Đ", "D")
    nfkd = unicodedata.normalize("NFKD", replaced)
    ascii_only = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", ascii_only).strip().lower()


def evaluate_script_gates(script_text: str, duration_sec: float = 15.0) -> dict[str, Any]:
    """Chạy toàn bộ 8 cổng tất định 0-credit trên lời thoại và kịch bản video."""
    normalized = strip_vietnamese_accents(script_text)
    violations: list[dict[str, str]] = []
    for rule in GATE_RULES:
        match = re.search(rule["pattern"], normalized, flags=re.IGNORECASE)
        if match:
            violations.append(
                {
                    "gate_id": rule["gate_id"],
                    "severity": rule["severity"],
                    "matched": match.group(0),
                    "reason": rule["reason"],
                }
            )
    word_count = len([w for w in script_text.strip().split() if w])
    wps = round(word_count / max(duration_sec, 1.0), 2)
    pace_ok = wps <= 3.5
    if not pace_ok:
        violations.append(
            {
                "gate_id": "G0-AUDIO-PACE",
                "severity": "WARN",
                "matched": f"{wps} từ/giây",
                "reason": "Tốc độ đọc vượt 3,5 từ/giây gây dồn hơi trên Eleven v4.",
            }
        )
    has_block = any(v["severity"] == "BLOCK" for v in violations)
    return {
        "passed": not has_block,
        "verdict": "BLOCK" if has_block else ("WARN" if violations else "PASS"),
        "word_count": word_count,
        "words_per_sec": wps,
        "violations": violations,
    }


def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Chuyển mã màu HEX (#RRGGBB) sang bộ ba RGB 0..255."""
    clean = hex_color.lstrip("#")
    return (int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16))


def rgb_to_lab(rgb: tuple[int, int, int]) -> tuple[float, float, float]:
    """Chuyển đổi không gian màu sRGB (D65) sang CIE Lab chuẩn hóa."""
    def _lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = (_lin(v / 255.0) for v in rgb)
    x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
    y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000
    z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883

    def _f(t: float) -> float:
        return t ** (1.0 / 3.0) if t > 0.008856 else (7.787 * t) + (16.0 / 116.0)

    fx, fy, fz = _f(x), _f(y), _f(z)
    return (116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz))


def ciede2000(lab1: tuple[float, float, float], lab2: tuple[float, float, float]) -> float:
    """Tính khoảng cách màu CIEDE2000 (ΔE00) theo công thức Sharma et al. (2005)."""
    l1, a1, b1 = lab1
    l2, a2, b2 = lab2
    c1 = math.hypot(a1, b1)
    c2 = math.hypot(a2, b2)
    c_bar = 0.5 * (c1 + c2)
    g = 0.5 * (1.0 - math.sqrt((c_bar**7) / ((c_bar**7) + (25.0**7))))
    a1p, a2p = (1.0 + g) * a1, (1.0 + g) * a2
    c1p, c2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = 0.0 if c1p == 0 else math.degrees(math.atan2(b1, a1p)) % 360.0
    h2p = 0.0 if c2p == 0 else math.degrees(math.atan2(b2, a2p)) % 360.0
    dlp, dcp = l2 - l1, c2p - c1p
    if c1p * c2p == 0:
        dhp = 0.0
    else:
        diff = h2p - h1p
        dhp = diff - 360.0 if diff > 180.0 else (diff + 360.0 if diff < -180.0 else diff)
    d_hp = 2.0 * math.sqrt(c1p * c2p) * math.sin(math.radians(dhp / 2.0))
    lp_bar, cp_bar = 0.5 * (l1 + l2), 0.5 * (c1p + c2p)
    if c1p * c2p == 0:
        hp_bar = h1p + h2p
    elif abs(h1p - h2p) <= 180.0:
        hp_bar = 0.5 * (h1p + h2p)
    else:
        hp_bar = 0.5 * (h1p + h2p + (360.0 if (h1p + h2p) < 360.0 else -360.0))
    t = (
        1.0
        - 0.17 * math.cos(math.radians(hp_bar - 30.0))
        + 0.24 * math.cos(math.radians(2.0 * hp_bar))
        + 0.32 * math.cos(math.radians(3.0 * hp_bar + 6.0))
        - 0.20 * math.cos(math.radians(4.0 * hp_bar - 63.0))
    )
    d_theta = 30.0 * math.exp(-(((hp_bar - 275.0) / 25.0) ** 2))
    rc = 2.0 * math.sqrt((cp_bar**7) / ((cp_bar**7) + (25.0**7)))
    sl = 1.0 + (0.015 * ((lp_bar - 50.0) ** 2)) / math.sqrt(20.0 + ((lp_bar - 50.0) ** 2))
    sc = 1.0 + 0.045 * cp_bar
    sh = 1.0 + 0.015 * cp_bar * t
    rt = -math.sin(math.radians(2.0 * d_theta)) * rc
    return math.sqrt((dlp / sl) ** 2 + (dcp / sc) ** 2 + (d_hp / sh) ** 2 + rt * (dcp / sc) * (d_hp / sh))


def audit_image_frame(image_path: Path, ref_hex: str = "#5C3A21") -> dict[str, Any]:
    """Đo định lượng trực tiếp khung hình 9:16: kích thước, dải đáy 26% và độ lệch màu ΔE00."""
    if not image_path.exists():
        return {"available": False, "verdict": "MISSING", "path": str(image_path)}
    file_kb = round(image_path.stat().st_size / 1024.0, 2)
    with Image.open(image_path) as img:
        rgb_img = img.convert("RGB")
        width, height = rgb_img.size
        ratio = round(width / max(height, 1), 4)
        is_9x16 = abs(ratio - (9.0 / 16.0)) <= 0.02
        # Đo sắc độ trung bình vùng trung tâm thân chai (30%-65% ngang, 35%-70% dọc)
        crop = rgb_img.crop((int(width * 0.32), int(height * 0.35), int(width * 0.68), int(height * 0.70)))
        small = crop.resize((32, 32))
        pixels = list(small.get_flattened_data() if hasattr(small, "get_flattened_data") else small.getdata())
        avg_rgb = (
            int(sum(p[0] for p in pixels) / len(pixels)),
            int(sum(p[1] for p in pixels) / len(pixels)),
            int(sum(p[2] for p in pixels) / len(pixels)),
        )
        delta_e = round(ciede2000(rgb_to_lab(avg_rgb), rgb_to_lab(_hex_to_rgb(ref_hex))), 3)
        # Đo mật độ biên sáng/tối ở dải đáy 26% (nơi chứa chú thích AI hoặc CTA TikTok)
        bottom_strip = rgb_img.crop((0, int(height * 0.74), width, height)).convert("L").resize((90, 32))
        b_vals = list(
            bottom_strip.get_flattened_data() if hasattr(bottom_strip, "get_flattened_data") else bottom_strip.getdata()
        )
        mean_luma = sum(b_vals) / len(b_vals)
        variance = sum((v - mean_luma) ** 2 for v in b_vals) / len(b_vals)
        bottom_contrast_std = round(math.sqrt(variance), 2)
    return {
        "available": True,
        "width": width,
        "height": height,
        "aspect_ratio": ratio,
        "is_9x16": is_9x16,
        "file_size_kb": file_kb,
        "measured_avg_hex": "#{:02X}{:02X}{:02X}".format(*avg_rgb),
        "reference_hex": ref_hex,
        "delta_e00_center": delta_e,
        "bottom_26pct_luma_std": bottom_contrast_std,
        "verdict": "PASS" if (is_9x16 and delta_e <= 6.0 and file_kb <= 10240) else "FAIL",
    }


def audit_audio_file(audio_path: Path) -> dict[str, Any]:
    """Kiểm định nhị phân tệp giọng đọc MP3 từ Eleven v4 (header ID3/MPEG và dung lượng)."""
    if not audio_path.exists():
        return {"available": False, "verdict": "MISSING", "path": str(audio_path)}
    raw = audio_path.read_bytes()
    size_bytes = len(raw)
    has_id3 = raw[:3] == b"ID3"
    has_mpeg_sync = len(raw) >= 2 and raw[0] == 0xFF and (raw[1] & 0xE0) == 0xE0
    valid_mp3 = has_id3 or has_mpeg_sync
    return {
        "available": True,
        "size_bytes": size_bytes,
        "file_size_kb": round(size_bytes / 1024.0, 2),
        "has_id3_header": has_id3,
        "valid_mp3_container": valid_mp3,
        "verdict": "PASS" if (valid_mp3 and size_bytes >= 8192) else "FAIL",
    }
